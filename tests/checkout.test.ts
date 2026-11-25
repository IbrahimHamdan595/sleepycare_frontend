import { describe, expect, it } from 'vitest';
import { toShippingInfo, validateShipping, type ShippingForm } from '@/lib/checkout';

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
