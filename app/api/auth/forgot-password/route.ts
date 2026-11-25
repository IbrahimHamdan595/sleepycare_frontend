import { NextResponse } from 'next/server';
import { emailLayout, escapeHtml, hasInternalSecret, sendEmail } from '@/lib/email';

// Called only by the SleepyCare backend (shared secret) after a reset request.
// The link is built here from the token, so a caller can't point it elsewhere.

interface ResetEmailRequest {
  email?: unknown;
  name?: unknown;
  token?: unknown;
}

export async function POST(request: Request) {
  if (!hasInternalSecret(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as ResetEmailRequest | null;
  const email = typeof body?.email === 'string' ? body.email : '';
  const token = typeof body?.token === 'string' ? body.token : '';
  const name = typeof body?.name === 'string' && body.name.trim() ? body.name.trim() : 'there';
  if (!email || !token) {
    return NextResponse.json({ error: 'email and token are required' }, { status: 400 });
  }

  const link = `${new URL(request.url).origin}/auth/reset-password?token=${encodeURIComponent(token)}`;
  const html = emailLayout(
    'Reset your password',
    `<p>Hi ${escapeHtml(name)},</p>
     <p>We received a request to reset the password for your SleepyCare account.
        Choose a new password with the button below. The link works for one hour.</p>
     <p style="margin:24px 0;">
       <a href="${escapeHtml(link)}" style="background:#0f766e;color:#ffffff;padding:12px 20px;border-radius:999px;text-decoration:none;display:inline-block;font-weight:bold;">Choose a new password</a>
     </p>
     <p style="font-size:13px;color:#4b5563;">If the button doesn't work, copy this link into your browser:<br>
        <span style="word-break:break-all;">${escapeHtml(link)}</span></p>
     <p>If you didn't ask for this, you can ignore this email: your password stays the same.</p>`
  );

  const { ok } = await sendEmail({ to: email, subject: 'Reset your SleepyCare password', html });
  return ok
    ? NextResponse.json({ success: true })
    : NextResponse.json({ error: 'The email could not be sent' }, { status: 502 });
}
