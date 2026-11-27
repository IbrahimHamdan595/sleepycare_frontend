import { formatPrice } from './utils';

/** Order statuses in the order an order moves through them; the backend accepts exactly these. */
export const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Received',
  processing: 'Being prepared',
  shipped: 'On its way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

/** Badge colours with readable contrast (text on a light tint). */
export const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-900',
  processing: 'bg-blue-100 text-blue-900',
  shipped: 'bg-indigo-100 text-indigo-900',
  delivered: 'bg-green-100 text-green-900',
  cancelled: 'bg-gray-200 text-gray-800',
};

/** The four steps a shopper sees on the delivery tracker. */
export const TRACKER_STEPS: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered'];

/** Index on the tracker (0 to 3); -1 for a cancelled order; 0 for anything unknown. */
export function statusStep(status: string): number {
  if (status === 'cancelled') return -1;
  return Math.max(0, TRACKER_STEPS.indexOf(status as OrderStatus));
}

export const isOrderStatus = (status: string): status is OrderStatus =>
  (ORDER_STATUSES as readonly string[]).includes(status);

export const statusLabel = (status: string) => (isOrderStatus(status) ? STATUS_LABELS[status] : status);
export const statusStyle = (status: string) => (isOrderStatus(status) ? STATUS_STYLES[status] : STATUS_STYLES.pending);

/** A short order number people can read out on the phone: #1A2B3C4D. */
export const orderNumber = (id: string) => `#${id.slice(-8).toUpperCase()}`;

/** The delivery line of an order. Old orders (saved before checkout recorded the address) never stored their delivery charge. */
export const deliveryLabel = (order: { shipping: unknown; delivery_fee: number }) =>
  order.shipping == null ? 'Not recorded' : order.delivery_fee ? formatPrice(order.delivery_fee) : 'Free';
