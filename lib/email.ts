import { timingSafeEqual } from 'node:crypto';
import { Resend } from 'resend';

// Shared by the three email routes (server only).

/** Makes any value safe to place inside email HTML. */
export function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!
  );
}

/**
 * True only when the request carries INTERNAL_API_SECRET in X-Internal-Secret.
 * The backend sends it; nobody else knows it. Unset secret = nobody gets in.
 */
export function hasInternalSecret(request: Request): boolean {
  const expected = process.env.INTERNAL_API_SECRET;
  const given = request.headers.get('x-internal-secret');
  if (!expected || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export interface Mail {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}
type Sender = (mail: Mail) => Promise<{ ok: boolean }>;

const resendSender: Sender = async (mail) => {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!key || !from) {
    console.error('Email not sent: RESEND_API_KEY or RESEND_FROM_EMAIL is not set');
    return { ok: false };
  }
  // Resend reports failures in `error` instead of throwing.
  const { error } = await new Resend(key).emails.send({ from, ...mail });
  if (error) {
    console.error(`Email not sent: ${error.message}`);
    return { ok: false };
  }
  return { ok: true };
};

let sender: Sender = resendSender;

export function sendEmail(mail: Mail): Promise<{ ok: boolean }> {
  return sender(mail);
}

/** Tests swap in a fake sender so nothing is really sent; null restores Resend. */
export function setEmailSenderForTests(fake: Sender | null): void {
  sender = fake ?? resendSender;
}

export const SHOP = {
  name: 'SleepyCare',
  email: 'sleepycare.lb@gmail.com',
  phone: '+961 78 749 190',
  phoneHref: 'tel:+96178749190',
  instagram: 'https://www.instagram.com/sleepycare.lb',
  address: 'Tariq el Jdideh, Beirut',
};

export const formatUsd = (value: number) => `$${Number(value).toFixed(2)}`;

/** The SleepyCare email frame: teal header, the content, and how to reach the shop. */
export function emailLayout(title: string, content: string): string {
  return `<!DOCTYPE html>
<html>
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
  <body style="margin:0;padding:0;background:#f4f7f6;font-family:Arial,Helvetica,sans-serif;color:#1f2937;">
    <div style="max-width:600px;margin:0 auto;padding:24px 16px;">
      <div style="background:#0f766e;color:#ffffff;padding:24px;border-radius:12px 12px 0 0;">
        <div style="font-size:14px;letter-spacing:0.04em;opacity:0.9;">SleepyCare</div>
        <h1 style="margin:6px 0 0;font-size:22px;line-height:1.3;">${escapeHtml(title)}</h1>
      </div>
      <div style="background:#ffffff;padding:24px;border-radius:0 0 12px 12px;line-height:1.6;font-size:15px;">
        ${content}
      </div>
      <p style="font-size:13px;color:#4b5563;line-height:1.6;margin:16px 4px;">
        Questions? Write to <a href="mailto:${SHOP.email}" style="color:#0f766e;">${SHOP.email}</a>
        or call <a href="${SHOP.phoneHref}" style="color:#0f766e;">${SHOP.phone}</a>.<br>
        SleepyCare · ${SHOP.address}
      </p>
    </div>
  </body>
</html>`;
}
