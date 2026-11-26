import { describe, expect, it } from 'vitest';
import nextConfig from '../next.config.mjs';

// What a ZAP baseline scan checks on every page.
describe('security headers', () => {
  it('does not announce Next.js', () => {
    expect(nextConfig.poweredByHeader).toBe(false);
  });

  it('sends anti-framing, nosniff and referrer headers on every route', async () => {
    const rules = await nextConfig.headers!();
    const all = rules.find((r) => r.source === '/(.*)');
    const headers = Object.fromEntries((all?.headers ?? []).map((h) => [h.key, h.value]));
    expect(headers['X-Frame-Options']).toBe('DENY');
    expect(headers['Content-Security-Policy']).toContain("frame-ancestors 'none'");
    expect(headers['X-Content-Type-Options']).toBe('nosniff');
    expect(headers['Referrer-Policy']).toBe('strict-origin-when-cross-origin');
  });
});
