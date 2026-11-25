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

  it('uses the fallback when nothing is given', () => {
    expect(safeRedirect(null)).toBe('/shop');
    expect(safeRedirect(null, '/admin')).toBe('/admin');
  });
});
