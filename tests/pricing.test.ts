import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, estimateTotals } from '@/lib/pricing';

// The same numbers as the backend's quoteOrder tests: the cart's estimate must
// match what the server will charge.
describe('estimateTotals', () => {
  it('adds delivery and tax below the free-delivery threshold', () => {
    expect(estimateTotals(30, DEFAULT_SETTINGS)).toEqual({ subtotal: 30, delivery_fee: 9.99, tax: 2.4, total: 42.39 });
  });

  it('makes delivery free once the items reach the threshold', () => {
    expect(estimateTotals(35, DEFAULT_SETTINGS)).toEqual({ subtotal: 35, delivery_fee: 0, tax: 2.8, total: 37.8 });
  });

  it('follows the store settings', () => {
    expect(estimateTotals(20, { delivery_fee: 3, free_delivery_threshold: 40, tax_rate_percent: 0 })).toEqual({
      subtotal: 20,
      delivery_fee: 3,
      tax: 0,
      total: 23,
    });
  });
});
