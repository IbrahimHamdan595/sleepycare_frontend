// Delivery fee and tax, as set by the admin in the dashboard.
// The backend charges these numbers; this copy only shows an estimate in the
// cart and at checkout before the order is placed. Keep the rule identical to
// quoteOrder() in the backend (src/services/pricing.service.ts).

export interface StoreSettings {
  delivery_fee: number;
  free_delivery_threshold: number;
  tax_rate_percent: number;
}

export interface Totals {
  subtotal: number;
  delivery_fee: number;
  tax: number;
  total: number;
}

/** Used until the settings have loaded (the backend's own defaults). */
export const DEFAULT_SETTINGS: StoreSettings = {
  delivery_fee: 9.99,
  free_delivery_threshold: 35,
  tax_rate_percent: 8,
};

export const roundMoney = (value: number) => Math.round(value * 100) / 100;

export function estimateTotals(subtotal: number, settings: StoreSettings): Totals {
  const items = roundMoney(subtotal);
  const delivery_fee = items >= settings.free_delivery_threshold ? 0 : roundMoney(settings.delivery_fee);
  const tax = roundMoney((items * settings.tax_rate_percent) / 100);
  return { subtotal: items, delivery_fee, tax, total: roundMoney(items + delivery_fee + tax) };
}
