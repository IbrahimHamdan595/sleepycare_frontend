import { describe, expect, it } from 'vitest';
import { safeRedirect } from '@/lib/safeRedirect';

describe('safeRedirect', () => {
  it('keeps paths on this site', () => {
    expect(safeRedirect('/checkout')).toBe('/checkout');
    expect(safeRedirect('/shop?category=abc')).toBe('/shop?category=abc');
  });

  it('refuses anything that could leave the site', () => {
    for (const value of ['https://evil.test', '//evil.test', '/\\evil.test', 'javascript:alert(1)', 'checkout', '']) {
      expect(safeRedirect(value)).toBe('/shop');
    }
  });

  it('refuses tab and newline tricks that browsers turn into another site', () => {
    // Browsers drop tabs and newlines from URLs, so "/\t/evil.test" becomes "//evil.test".
    for (const value of ['/\t/evil.test', '/\n/evil.test', '/\r\n/evil.test', '/\t\\evil.test']) {
      expect(safeRedirect(value)).toBe('/shop');
    }
  });

  it('uses the fallback when nothing is given', () => {
    expect(safeRedirect(null)).toBe('/shop');
    expect(safeRedirect(null, '/admin')).toBe('/admin');
  });
});
