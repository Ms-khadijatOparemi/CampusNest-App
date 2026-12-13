export async function sendEmailVerificationCode(payload: {
  email: string;
  fullName: string;
  role: 'student' | 'provider';
}): Promise<{ message: string }> {
  const res = await fetch('/api/auth/send-code', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Could not send verification code to your email.');
  }
  return {
    message: data.message || `We sent a 6-digit code to ${payload.email}. Check your inbox.`,
  };
}

export async function verifyEmailVerificationCode(payload: {
  email: string;
  code: string;
}): Promise<void> {
  const res = await fetch('/api/auth/verify-code', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string; verified?: boolean };
  if (!res.ok || !data.verified) {
    throw new Error(data.error || 'That code does not match. Check your email and try again.');
  }
}
