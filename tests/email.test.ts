import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { escapeHtml, setEmailSenderForTests } from '@/lib/email';
import { resetRateLimitsForTests } from '@/lib/rateLimit';
import { POST as forgotPassword } from '@/app/api/auth/forgot-password/route';
import { POST as orderConfirmation } from '@/app/api/orders/confirmation/route';
import { POST as contact } from '@/app/api/contact/route';

// Nothing leaves the machine: a fake sender records every email.
type Mail = { to: string; subject: string; html: string; replyTo?: string };
let sent: Mail[] = [];
let sendWorks = true;

beforeEach(() => {
  resetRateLimitsForTests();
  sent = [];
  sendWorks = true;
  process.env.INTERNAL_API_SECRET = 'shared-secret';
  process.env.CONTACT_TO_EMAIL = 'shop@test.dev';
  setEmailSenderForTests(async (mail) => {
    sent.push(mail);
    return { ok: sendWorks };
  });
});
afterEach(() => setEmailSenderForTests(null));

const post = (url: string, body: unknown, secret?: string) =>
  new Request(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(secret ? { 'X-Internal-Secret': secret } : {}) },
    body: JSON.stringify(body),
  });

const ORDER = {
  id: 'cmorder1234abcd',
  status: 'pending',
  subtotal: 9,
  delivery_fee: 9.99,
  tax: 0.72,
  total_amount: 19.71,
  payment_method: 'cash_on_delivery',
  shipping: { full_name: 'Rana', phone: '+961 70 123 456', address: 'Hamra 12', city: 'Beirut', governorate: 'Beirut', notes: null },
  created_at: '2026-11-25T10:00:00.000Z',
  items: [{ product_id: 'p1', product_name: '<b>Wipes</b>', quantity: 2, unit_price: 4.5 }],
};

describe('escapeHtml', () => {
  it('neutralises markup', () => {
    expect(escapeHtml(`<b>&"'`)).toBe('&lt;b&gt;&amp;&quot;&#39;');
  });
});

describe('reset email route', () => {
  const body = { email: 'rana@test.dev', name: 'Rana <img>', token: 'tok_123' };

  it('refuses callers without the shared secret', async () => {
    expect((await forgotPassword(post('https://shop.test/api/auth/forgot-password', body))).status).toBe(401);
    expect((await forgotPassword(post('https://shop.test/api/auth/forgot-password', body, 'wrong'))).status).toBe(401);
    expect(sent).toEqual([]);
  });

  it('refuses everyone when the secret is not configured', async () => {
    delete process.env.INTERNAL_API_SECRET;
    expect((await forgotPassword(post('https://shop.test/api/auth/forgot-password', body, 'shared-secret'))).status).toBe(401);
    expect(sent).toEqual([]);
  });

  it('sends the reset link for this site, built from the token', async () => {
    const res = await forgotPassword(post('https://shop.test/api/auth/forgot-password', body, 'shared-secret'));
    expect(res.status).toBe(200);
    expect(sent).toHaveLength(1);
    expect(sent[0].to).toBe('rana@test.dev');
    expect(sent[0].html).toContain('https://shop.test/auth/reset-password?token=tok_123');
    expect(sent[0].html).toContain('Rana &lt;img&gt;');
    expect(sent[0].html).not.toContain('<img>');
  });
});

describe('order confirmation route', () => {
  it('refuses callers without the shared secret', async () => {
    const res = await orderConfirmation(post('https://shop.test/api/orders/confirmation', { email: 'x@test.dev', name: 'X', order: ORDER }));
    expect(res.status).toBe(401);
    expect(sent).toEqual([]);
  });

  it('builds the email from the saved order, escaped', async () => {
    const res = await orderConfirmation(
      post('https://shop.test/api/orders/confirmation', { email: 'rana@test.dev', name: 'Rana', order: ORDER }, 'shared-secret')
    );
    expect(res.status).toBe(200);
    expect(sent[0].to).toBe('rana@test.dev');
    expect(sent[0].html).toContain('&lt;b&gt;Wipes&lt;/b&gt;');
    expect(sent[0].html).toContain('$19.71');
    expect(sent[0].html).toContain('Hamra 12');
    expect(sent[0].html).toContain('Cash on delivery');
  });
});

describe('contact route', () => {
  const message = {
    firstName: 'Rana',
    lastName: 'Test',
    email: 'rana@test.dev',
    phone: '',
    subject: 'order-status',
    message: 'Where is <script>alert(1)</script> my order?',
  };

  it('sends one email to the shop, with the visitor as reply-to and their text escaped', async () => {
    const res = await contact(post('https://shop.test/api/contact', message));
    expect(res.status).toBe(200);
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ to: 'shop@test.dev', replyTo: 'rana@test.dev' });
    expect(sent[0].html).toContain('&lt;script&gt;');
    expect(sent[0].html).not.toContain('<script>');
  });

  it('quietly drops bots that fill the hidden field', async () => {
    const res = await contact(post('https://shop.test/api/contact', { ...message, website: 'http://spam.test' }));
    expect(res.status).toBe(200);
    expect(sent).toEqual([]);
  });

  it('refuses oversized or incomplete messages', async () => {
    expect((await contact(post('https://shop.test/api/contact', { ...message, message: 'x'.repeat(5001) }))).status).toBe(400);
    expect((await contact(post('https://shop.test/api/contact', { ...message, email: 'not-an-email' }))).status).toBe(400);
    expect(sent).toEqual([]);
  });

  it('lets one address send 5 messages an hour, then asks it to wait', async () => {
    const from = (ip: string) =>
      new Request('https://shop.test/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': `${ip}, 10.0.0.1` },
        body: JSON.stringify(message),
      });
    for (let i = 0; i < 5; i++) expect((await contact(from('198.51.100.4'))).status).toBe(200);

    const blocked = await contact(from('198.51.100.4'));
    expect(blocked.status).toBe(429);
    expect((await blocked.json()).error).toMatch(/try again in an hour, or call us/);

    expect((await contact(from('198.51.100.5'))).status).toBe(200);
    expect(sent).toHaveLength(6);
  });

  it('reports a failed send instead of claiming success', async () => {
    sendWorks = false;
    expect((await contact(post('https://shop.test/api/contact', message))).status).toBe(502);
  });
});
