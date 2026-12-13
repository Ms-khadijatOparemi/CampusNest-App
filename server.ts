import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 30 * 1000;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_SENDS_PER_WINDOW = 6;
const MAX_VERIFY_ATTEMPTS = 5;

const OTP_SECRET =
  process.env.OTP_SIGNING_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

interface PendingOtpRecord {
  codeHash: string;
  expiresAt: number;
  attempts: number;
  lastSentAt: number;
}

interface RateLimitRecord {
  count: number;
  windowStart: number;
}

const pendingOtps = new Map<string, PendingOtpRecord>();
const rateLimits = new Map<string, RateLimitRecord>();

function cleanupExpiredState(): void {
  const now = Date.now();
  for (const [key, record] of pendingOtps.entries()) {
    if (record.expiresAt <= now) {
      pendingOtps.delete(key);
    }
  }
  for (const [key, record] of rateLimits.entries()) {
    if (now - record.windowStart >= RATE_WINDOW_MS) {
      rateLimits.delete(key);
    }
  }
}

setInterval(cleanupExpiredState, 5 * 60 * 1000).unref();

function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed || trimmed.length > 120) return null;
  if (/[\r\n\0]/.test(trimmed)) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return null;
  return trimmed;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function hashOtp(email: string, code: string): string {
  return crypto.createHmac('sha256', OTP_SECRET).update(`${email}:${code}`).digest('hex');
}

function timingSafeHexMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'hex');
  const bufB = Buffer.from(b, 'hex');
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const current = rateLimits.get(key);
  if (!current || now - current.windowStart >= RATE_WINDOW_MS) {
    rateLimits.set(key, { count: 1, windowStart: now });
    return true;
  }
  if (current.count >= MAX_SENDS_PER_WINDOW) {
    return false;
  }
  current.count += 1;
  return true;
}

async function sendVerificationEmail(params: {
  to: string;
  fullName: string;
  role: 'student' | 'provider';
  code: string;
}): Promise<void> {
  const safeName = params.fullName.trim().slice(0, 80) || 'there';
  const roleLabel = params.role === 'provider' ? 'provider' : 'student';
  const subject = 'Your CampusNest verification code';
  const text = [
    `Hi ${safeName},`,
    '',
    `Your CampusNest ${roleLabel} verification code is: ${params.code}`,
    '',
    'This code expires in 10 minutes. If you did not request it, you can ignore this email.',
  ].join('\n');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 2px solid #1e1e1e; border-radius: 16px; background: #fffdf7; color: #1e1e1e;">
      <p style="margin: 0 0 8px; font-size: 14px; font-weight: 600;">CampusNest Verification</p>
      <h2 style="margin: 0 0 12px; font-size: 20px;">Hi ${escapeHtml(safeName)},</h2>
      <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.5;">
        Enter this 6-digit code in the app to verify your ${escapeHtml(roleLabel)} account:
      </p>
      <div style="margin: 16px 0; padding: 14px 18px; border: 2px solid #1e1e1e; border-radius: 12px; background: #ffd166; text-align: center; font-size: 28px; font-weight: 700; letter-spacing: 6px;">
        ${escapeHtml(params.code)}
      </div>
      <p style="margin: 0; font-size: 13px; color: #555;">
        This code expires in 10 minutes. If you did not request this email, you can ignore it safely.
      </p>
    </div>
  `;

  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const smtpHost =
    process.env.SMTP_HOST?.trim() ||
    (smtpUser?.toLowerCase().endsWith('@gmail.com') ? 'smtp.gmail.com' : '');
  const hasSmtp = Boolean(smtpHost && smtpUser && smtpPass);

  const sendViaSmtp = async (): Promise<void> => {
    const smtpPort = Number(process.env.SMTP_PORT) || 465;
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });
    const fromAddress = process.env.EMAIL_FROM?.trim() || `CampusNest <${smtpUser}>`;
    await transporter.sendMail({
      from: fromAddress,
      to: params.to,
      subject,
      text,
      html,
    });
  };

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    const fromAddress = process.env.EMAIL_FROM?.trim() || 'CampusNest <onboarding@resend.dev>';
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [params.to],
        subject,
        text,
        html,
      }),
    });
    if (response.ok) {
      return;
    }

    const detail = await response.text().catch(() => '');
    let parsedMessage = '';
    try {
      const parsed = JSON.parse(detail) as { message?: string };
      parsedMessage = parsed.message || '';
    } catch {
      parsedMessage = detail;
    }

    const isDomainTestingRestriction =
      response.status === 403 ||
      parsedMessage.toLowerCase().includes('only send testing emails') ||
      parsedMessage.toLowerCase().includes('verify a domain');

    if (hasSmtp) {
      await sendViaSmtp();
      return;
    }

    if (isDomainTestingRestriction) {
      const domainErr = new Error(
        'Resend is in testing mode and can only email your own Resend address. Verify a domain at resend.com/domains and set EMAIL_FROM, add Gmail SMTP_USER & SMTP_PASS in Secrets, or use Continue with Google.',
      ) as Error & { code?: string };
      domainErr.code = 'EMAIL_DOMAIN_RESTRICTED';
      throw domainErr;
    }

    const providerErr = new Error(
      parsedMessage || 'Email provider rejected send.',
    ) as Error & { code?: string };
    providerErr.code = 'EMAIL_PROVIDER_ERROR';
    throw providerErr;
  }

  if (hasSmtp) {
    await sendViaSmtp();
    return;
  }

  const configErr = new Error(
    'Email delivery is not configured yet. Add SMTP_USER and SMTP_PASS (or RESEND_API_KEY) in Secrets so codes can be emailed.',
  ) as Error & { code?: string };
  configErr.code = 'EMAIL_NOT_CONFIGURED';
  throw configErr;
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/auth/send-code', async (req: Request, res: Response) => {
    const email = normalizeEmail(req.body?.email);
    if (!email) {
      res.status(400).json({ error: 'Enter a valid email address.' });
      return;
    }

    const fullName =
      typeof req.body?.fullName === 'string' ? req.body.fullName.trim().slice(0, 100) : '';
    const role: 'student' | 'provider' =
      req.body?.role === 'provider' ? 'provider' : 'student';

    const existing = pendingOtps.get(email);
    const now = Date.now();
    if (existing && now - existing.lastSentAt < RESEND_COOLDOWN_MS) {
      const waitSec = Math.ceil((RESEND_COOLDOWN_MS - (now - existing.lastSentAt)) / 1000);
      res.status(429).json({
        error: `Please wait ${waitSec}s before requesting another verification code.`,
      });
      return;
    }

    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`email:${email}`) || !checkRateLimit(`ip:${clientIp}`)) {
      res.status(429).json({
        error: 'Too many verification code requests. Please wait a few minutes and try again.',
      });
      return;
    }

    const code = String(crypto.randomInt(100000, 1000000));

    try {
      await sendVerificationEmail({ to: email, fullName, role, code });
    } catch (err) {
      const codeName = (err as { code?: string } | null)?.code;
      if (codeName === 'EMAIL_NOT_CONFIGURED') {
        res.status(503).json({
          error:
            'Email delivery is not configured on the server yet. Add SMTP_USER & SMTP_PASS (or RESEND_API_KEY) in app Secrets.',
        });
        return;
      }
      if (codeName === 'EMAIL_DOMAIN_RESTRICTED') {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Email sender domain is not verified yet.',
        });
        return;
      }
      console.warn('Verification email delivery failed:', err instanceof Error ? err.message : err);
      res.status(502).json({
        error: 'We could not send the verification email right now. Please try again shortly.',
      });
      return;
    }

    pendingOtps.set(email, {
      codeHash: hashOtp(email, code),
      expiresAt: now + OTP_TTL_MS,
      attempts: 0,
      lastSentAt: now,
    });

    res.json({
      ok: true,
      message: `We sent a 6-digit verification code to ${email}.`,
    });
  });

  app.post('/api/auth/verify-code', (req: Request, res: Response) => {
    const email = normalizeEmail(req.body?.email);
    const rawCode = typeof req.body?.code === 'string' ? req.body.code.trim() : '';

    if (!email) {
      res.status(400).json({ error: 'Enter a valid email address.' });
      return;
    }
    if (!/^\d{6}$/.test(rawCode)) {
      res.status(400).json({ error: 'Enter the 6-digit code sent to your email.' });
      return;
    }

    const record = pendingOtps.get(email);
    if (!record) {
      res.status(400).json({
        error: 'No active verification code found. Please request a new code.',
      });
      return;
    }

    if (Date.now() > record.expiresAt) {
      pendingOtps.delete(email);
      res.status(400).json({
        error: 'That verification code has expired. Please request a new code.',
      });
      return;
    }

    if (record.attempts >= MAX_VERIFY_ATTEMPTS) {
      pendingOtps.delete(email);
      res.status(429).json({
        error: 'Too many incorrect attempts. Please request a new verification code.',
      });
      return;
    }

    const incomingHash = hashOtp(email, rawCode);
    if (!timingSafeHexMatch(incomingHash, record.codeHash)) {
      record.attempts += 1;
      res.status(400).json({
        error: 'That code does not match. Check your email inbox and try again.',
      });
      return;
    }

    pendingOtps.delete(email);
    res.json({ ok: true, verified: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtml = path.join(distDir, 'index.html');
    app.use(express.static(distDir));
    app.get(/^(?!\/api\/).*/, (_req: Request, res: Response) => {
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CampusNest server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
