interface PagesEnv {
  RESEND_API_KEY?: string;
  OTP_SIGNING_SECRET?: string;
}

interface PagesContext {
  request: Request;
  env: PagesEnv;
}

function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed || trimmed.length > 120) return null;
  if (/[\r\n\0]/.test(trimmed)) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return null;
  return trimmed;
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

function constantTimeMatch(a: string, b: string): boolean {
  if (a.length !== b.length || a.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  let body: { email?: unknown; code?: unknown; verificationToken?: unknown } = {};
  try {
    body = (await context.request.json()) as typeof body;
  } catch {
    return Response.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const email = normalizeEmail(body.email);
  const code = typeof body.code === 'string' ? body.code.trim() : '';
  const token =
    typeof body.verificationToken === 'string' ? body.verificationToken.trim() : '';

  if (!email) {
    return Response.json({ error: 'Enter a valid email address.' }, { status: 400 });
  }
  if (!/^\d{6}$/.test(code)) {
    return Response.json({ error: 'Enter the 6-digit code sent to your email.' }, { status: 400 });
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    return Response.json(
      { error: 'Verification session missing or expired. Please request a new code.' },
      { status: 400 },
    );
  }

  const [expRaw, nonce, sig] = parts;
  const expiresAt = Number(expRaw);
  if (!Number.isFinite(expiresAt) || !nonce || !sig) {
    return Response.json(
      { error: 'Verification session is invalid. Please request a new code.' },
      { status: 400 },
    );
  }
  if (Date.now() > expiresAt) {
    return Response.json(
      { error: 'That verification code has expired. Please request a new code.' },
      { status: 400 },
    );
  }

  const resendKey = context.env.RESEND_API_KEY?.trim() || '';
  const signingSecret =
    context.env.OTP_SIGNING_SECRET?.trim() || (resendKey ? `otp:${resendKey}` : '');
  if (!signingSecret) {
    return Response.json(
      { error: 'Email verification is not configured on this server.' },
      { status: 503 },
    );
  }

  const expectedSig = await hmacSha256(
    signingSecret,
    `${email}:${code}:${expiresAt}:${nonce}`,
  );
  if (!constantTimeMatch(expectedSig, sig)) {
    return Response.json(
      { error: 'That code does not match. Check your email inbox and try again.' },
      { status: 400 },
    );
  }

  return Response.json({ ok: true, verified: true });
}
