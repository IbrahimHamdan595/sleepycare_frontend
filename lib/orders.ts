/** A short order number people can read out on the phone: #1A2B3C4D. */
export const orderNumber = (id: string) => `#${id.slice(-8).toUpperCase()}`;
