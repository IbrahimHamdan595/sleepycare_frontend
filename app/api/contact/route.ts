import { NextResponse } from 'next/server';
import { SHOP, emailLayout, escapeHtml, sendEmail } from '@/lib/email';
import { clientAddress, isRateLimited } from '@/lib/rateLimit';

// The public contact form. It can only ever email the shop itself
// (CONTACT_TO_EMAIL), with the visitor as the reply-to address, so it can't
// be used to send mail to anyone else.

const SUBJECTS: Record<string, string> = {
  'product-inquiry': 'Product question',
  'order-status': 'Order status',
  returns: 'Returns and refunds',
  partnership: 'Partnership',
  feedback: 'Feedback',
  other: 'Other',
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const text = (value: unknown, max: number) =>
  typeof value === 'string' && value.trim().length > 0 && value.length <= max ? value.trim() : null;

export async function POST(request: Request) {
  // A few messages an hour per address: spam would otherwise use up the email
  // quota that order confirmations and password resets also need.
  if (isRateLimited(`contact:${clientAddress(request)}`, 5, 60 * 60 * 1000)) {
    return NextResponse.json(
      { error: "You've sent several messages in a short time. Please try again in an hour, or call us on +961 78 749 190." },
      { status: 429 }
    );
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  // A hidden field people never see; bots fill it in. Pretend it worked.
  if (typeof body.website === 'string' && body.website.trim()) {
    return NextResponse.json({ success: true });
  }

  const firstName = text(body.firstName, 100);
  const lastName = text(body.lastName, 100);
  const email = text(body.email, 200);
  const phone = typeof body.phone === 'string' ? body.phone.slice(0, 30) : '';
  const subject = SUBJECTS[String(body.subject)] ?? null;
  const message = text(body.message, 5000);
  if (!firstName || !lastName || !email || !EMAIL.test(email) || !subject || !message) {
    return NextResponse.json({ error: 'Please fill in every required field correctly.' }, { status: 400 });
  }

  const html = emailLayout(
    `New message: ${subject}`,
    `<p><strong>From:</strong> ${escapeHtml(firstName)} ${escapeHtml(lastName)}<br>
        <strong>Email:</strong> ${escapeHtml(email)}<br>
        <strong>Phone:</strong> ${escapeHtml(phone || 'Not given')}</p>
     <p style="white-space:pre-wrap;">${escapeHtml(message)}</p>
     <p style="font-size:13px;color:#4b5563;">Reply to this email to answer ${escapeHtml(firstName)} directly.</p>`
  );

  const { ok } = await sendEmail({
    to: process.env.CONTACT_TO_EMAIL || SHOP.email,
    replyTo: email,
    subject: `Contact form: ${subject}`,
    html,
  });
  return ok
    ? NextResponse.json({ success: true, message: 'Your message has been sent.' })
    : NextResponse.json({ error: "We couldn't send your message. Please try again or call us." }, { status: 502 });
}
