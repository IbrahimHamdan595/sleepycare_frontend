import { describe, expect, it } from 'vitest';
import { ApiRequestError } from '@/lib/api/client';
import { orderErrorMessage, toShippingInfo, validateShipping, type ShippingForm } from '@/lib/checkout';

const valid: ShippingForm = {
  full_name: 'Rana Haddad',
  phone: '70 123 456',
  address: 'Hamra Street 12',
  notes: 'Building B, 3rd floor',
  city: 'Beirut',
  governorate: 'Beirut',
};

describe('validateShipping', () => {
  it('accepts a complete Lebanese address', () => {
    expect(validateShipping(valid)).toEqual({});
  });

  it('names each missing or wrong field', () => {
    expect(validateShipping({ ...valid, full_name: ' ', phone: 'call me', governorate: '' })).toEqual({
      full_name: 'Please enter your full name.',
      phone: 'Use digits only, for example 70 123 456.',
      governorate: 'Please choose your governorate.',
    });
  });

  it('allows an international format phone', () => {
    expect(validateShipping({ ...valid, phone: '+961 70-123-456' })).toEqual({});
  });
});

describe('toShippingInfo', () => {
  it('trims the fields and drops empty notes', () => {
    expect(toShippingInfo({ ...valid, full_name: '  Rana Haddad ', notes: '  ' })).toEqual({
      full_name: 'Rana Haddad',
      phone: '70 123 456',
      address: 'Hamra Street 12',
      city: 'Beirut',
      governorate: 'Beirut',
      notes: null,
    });
  });
});

describe('orderErrorMessage', () => {
  const cart = [{ id: 'p1', name: 'Travel Pack 10' }];

  it('names a cart item that is no longer sold, never its id', () => {
    const error = new ApiRequestError(404, { detail: 'An item in your cart is no longer sold.', product_id: 'p1' });
    expect(orderErrorMessage(error, cart)).toBe('Travel Pack 10 is no longer sold. Remove it from your cart and try again.');
  });

  it('still makes sense if that item is not in the cart any more', () => {
    const error = new ApiRequestError(404, { detail: 'An item in your cart is no longer sold.', product_id: 'gone' });
    expect(orderErrorMessage(error, cart)).toBe('An item in your cart is no longer sold. Remove it from your cart and try again.');
  });

  it("shows the server's own message otherwise, such as running out of stock", () => {
    const error = new ApiRequestError(400, { detail: 'Insufficient stock for Travel Pack 10' });
    expect(orderErrorMessage(error, cart)).toBe('Insufficient stock for Travel Pack 10');
  });

  it('has a plain fallback for network failures', () => {
    expect(orderErrorMessage(new TypeError('Failed to fetch'), cart)).toBe("We couldn't place your order. Please try again.");
  });
});
