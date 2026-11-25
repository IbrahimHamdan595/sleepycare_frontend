/**
 * A ?redirect= value is only followed when it is a path on this site
 * ("/checkout"), never another site ("//evil.test", "https://...").
 */
export function safeRedirect(value: string | null | undefined, fallback = '/shop'): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
    return fallback;
  }
  return value;
}
