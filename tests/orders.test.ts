import { describe, expect, it } from 'vitest';
import { ORDER_STATUSES, STATUS_LABELS, orderNumber, statusStep } from '@/lib/orders';

describe('order statuses', () => {
  it('are the same list the backend accepts, each with a label', () => {
    expect(ORDER_STATUSES).toEqual(['pending', 'processing', 'shipped', 'delivered', 'cancelled']);
    for (const status of ORDER_STATUSES) expect(STATUS_LABELS[status]).toBeTruthy();
  });

  it('map to a step on the delivery tracker', () => {
    expect(ORDER_STATUSES.map(statusStep)).toEqual([0, 1, 2, 3, -1]);
    expect(statusStep('something-old')).toBe(0);
  });

  it('give short order numbers', () => {
    expect(orderNumber('cmww1zwr0000abcd1234efgh')).toBe('#1234EFGH');
  });
});
