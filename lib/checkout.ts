import type { ShippingInfo } from './api/types';
import { ApiRequestError } from './api/client';

/** Lebanon's governorates; the backend accepts exactly these. */
export const GOVERNORATES = [
  'Akkar',
  'Baalbek-Hermel',
  'Beirut',
  'Beqaa',
  'Mount Lebanon',
  'Nabatieh',
  'North Lebanon',
  'South Lebanon',
] as const;

/** What the checkout form holds while the shopper types. */
export interface ShippingForm {
  full_name: string;
  phone: string;
  address: string;
  /** Building, floor, nearby landmark. */
  notes: string;
  city: string;
  governorate: string;
}

export type ShippingErrors = Partial<Record<keyof ShippingForm, string>>;

const PHONE = /^\+?[\d\s-]{6,30}$/;

/** The same rules the backend applies, with messages a shopper can act on. */
export function validateShipping(form: ShippingForm): ShippingErrors {
  const errors: ShippingErrors = {};
  if (!form.full_name.trim()) errors.full_name = 'Please enter your full name.';
  if (!PHONE.test(form.phone.trim())) errors.phone = 'Use digits only, for example 70 123 456.';
  if (!form.address.trim()) errors.address = 'Please enter your street and building.';
  if (!form.city.trim()) errors.city = 'Please enter your city or town.';
  if (!(GOVERNORATES as readonly string[]).includes(form.governorate)) {
    errors.governorate = 'Please choose your governorate.';
  }
  if (form.notes.length > 300) errors.notes = 'Please keep this under 300 characters.';
  return errors;
}

export function toShippingInfo(form: ShippingForm): ShippingInfo {
  return {
    full_name: form.full_name.trim(),
    phone: form.phone.trim(),
    address: form.address.trim(),
    city: form.city.trim(),
    governorate: form.governorate,
    notes: form.notes.trim() || null,
  };
}

/**
 * What to tell the shopper when placing the order fails. A product deleted
 * since it went into the cart is named from the cart (the server only knows
 * its id); other problems use the server's own message.
 */
export function orderErrorMessage(error: unknown, cart: { id: string; name: string }[]): string {
  const missingId = error instanceof ApiRequestError ? error.body.product_id : undefined;
  if (typeof missingId === 'string') {
    const name = cart.find((item) => item.id === missingId)?.name;
    return `${name ?? 'An item in your cart'} is no longer sold. Remove it from your cart and try again.`;
  }
  return error instanceof ApiRequestError && error.message ? error.message : "We couldn't place your order. Please try again.";
}
