import { NextResponse } from 'next/server';
import { emailLayout, escapeHtml, formatUsd, hasInternalSecret, sendEmail } from '@/lib/email';
import type { OrderRead } from '@/lib/api/types';

// Called only by the SleepyCare backend (shared secret) right after an order
// is saved. Everything in the email comes from that saved order.

interface ConfirmationRequest {
  email?: unknown;
  name?: unknown;
  order?: OrderRead;
}

const orderNumber = (id: string) => `#${id.slice(-8).toUpperCase()}`;

function row(label: string, value: string, strong = false) {
  const weight = strong ? 'font-weight:bold;' : '';
  return `<tr><td style="padding:4px 0;${weight}">${label}</td><td style="padding:4px 0;text-align:right;${weight}">${value}</td></tr>`;
}

export async function POST(request: Request) {
  if (!hasInternalSecret(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as ConfirmationRequest | null;
  const order = body?.order;
  const email = typeof body?.email === 'string' ? body.email : '';
  if (!email || !order?.id || !Array.isArray(order.items)) {
    return NextResponse.json({ error: 'email and order are required' }, { status: 400 });
  }
  const name = typeof body?.name === 'string' && body.name.trim() ? body.name.trim() : 'there';

  const lines = order.items
    .map((item) =>
      row(
        `${escapeHtml(item.product_name ?? 'Item')} × ${escapeHtml(item.quantity)}`,
        formatUsd(item.unit_price * item.quantity)
      )
    )
    .join('');
  const shipping = order.shipping
    ? `<p style="margin:0;">${escapeHtml(order.shipping.full_name)}<br>
         ${escapeHtml(order.shipping.address)}${order.shipping.notes ? `<br>${escapeHtml(order.shipping.notes)}` : ''}<br>
         ${escapeHtml(order.shipping.city)}, ${escapeHtml(order.shipping.governorate)}<br>
         ${escapeHtml(order.shipping.phone)}</p>`
    : '';

  const html = emailLayout(
    `Thank you, your order ${orderNumber(order.id)} is in`,
    `<p>Hi ${escapeHtml(name)},</p>
     <p>We've received your order and are getting it ready. You pay in cash when it arrives.</p>
     <table style="width:100%;border-collapse:collapse;font-size:15px;margin:16px 0;">
       ${lines}
       <tr><td colspan="2" style="border-top:1px solid #e5e7eb;padding-top:4px;"></td></tr>
       ${row('Items', formatUsd(order.subtotal))}
       ${row('Delivery', order.delivery_fee ? formatUsd(order.delivery_fee) : 'Free')}
       ${order.tax ? row('Tax', formatUsd(order.tax)) : ''}
       ${row('Cash to pay on delivery', formatUsd(order.total_amount), true)}
     </table>
     <p style="margin-bottom:4px;"><strong>Delivering to</strong></p>
     ${shipping}
     <p style="margin-top:16px;"><strong>Payment:</strong> Cash on delivery</p>`
  );

  const { ok } = await sendEmail({ to: email, subject: `Your SleepyCare order ${orderNumber(order.id)}`, html });
  return ok
    ? NextResponse.json({ success: true })
    : NextResponse.json({ error: 'The email could not be sent' }, { status: 502 });
}
