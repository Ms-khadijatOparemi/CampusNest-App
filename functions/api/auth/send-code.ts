interface PagesEnv {
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
  OTP_SIGNING_SECRET?: string;
}

interface PagesContext {
  request: Request;
  env: PagesEnv;
}

const OTP_TTL_MS = 10 * 60 * 1000;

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

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function hmacSha256(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return toBase64Url(new Uint8Array(sig));
}

function generateSixDigitCode(): string {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return String(100000 + (buf[0] % 900000));
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  let body: { email?: unknown; fullName?: unknown; role?: unknown } = {};
  try {
    body = (await context.request.json()) as typeof body;
  } catch {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const email = normalizeEmail(body.email);
  if (!email) {
    return Response.json({ error: 'Enter a valid email address.' }, { status: 400 });
  }

  const resendKey = context.env.RESEND_API_KEY?.trim();
  if (!resendKey) {
    return Response.json(
      {
        error:
          'Email delivery is not configured yet. Add RESEND_API_KEY in Cloudflare Pages Environment Variables.',
      },
      { status: 503 },
    );
  }

  const fullName =
    typeof body.fullName === 'string' ? body.fullName.trim().slice(0, 80) : '';
  const roleLabel = body.role === 'provider' ? 'provider' : 'student';
  const safeName = fullName || 'there';
  const code = generateSixDigitCode();

  const subject = 'Your CampusNest verification code';
  const text = [
    `Hi ${safeName},`,
    '',
    `Your CampusNest ${roleLabel} verification code is: ${code}`,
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
        ${escapeHtml(code)}
      </div>
      <p style="margin: 0; font-size: 13px; color: #555;">
        This code expires in 10 minutes. If you did not request this email, you can ignore it safely.
      </p>
    </div>
  `;

  const fromAddress =
    context.env.EMAIL_FROM?.trim() || 'CampusNest <onboarding@resend.dev>';

  const mailRes = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromAddress,
      to: [email],
      subject,
      text,
      html,
    }),
  });

  if (!mailRes.ok) {
    const detail = await mailRes.text().catch(() => '');
    let parsedMessage = '';
    try {
      const parsed = JSON.parse(detail) as { message?: string };
      parsedMessage = parsed.message || '';
    } catch {
      parsedMessage = detail;
    }
    if (
      mailRes.status === 403 ||
      parsedMessage.toLowerCase().includes('only send testing emails') ||
      parsedMessage.toLowerCase().includes('verify a domain')
    ) {
      return Response.json(
        {
          error:
            'Resend is in testing mode and can only email your own Resend address. Verify a domain at resend.com/domains and set EMAIL_FROM, or use Continue with Google.',
        },
        { status: 400 },
      );
    }
    return Response.json(
      { error: 'We could not send the verification email right now. Please try again shortly.' },
      { status: 502 },
    );
  }

  const signingSecret =
    context.env.OTP_SIGNING_SECRET?.trim() || `otp:${resendKey}`;
  const expiresAt = Date.now() + OTP_TTL_MS;
  const nonceBytes = new Uint8Array(12);
  crypto.getRandomValues(nonceBytes);
  const nonce = toBase64Url(nonceBytes);
  const digest = await hmacSha256(
    signingSecret,
    `${email}:${code}:${expiresAt}:${nonce}`,
  );
  const verificationToken = `${expiresAt}.${nonce}.${digest}`;

  return Response.json({
    ok: true,
    message: `We sent a 6-digit verification code to ${email}.`,
    verificationToken,
  });
}
