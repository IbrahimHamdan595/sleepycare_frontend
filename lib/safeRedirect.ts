// Any origin we own works as a base; only "does it stay on it" matters.
const SITE = 'https://sleepycare.invalid';

/**
 * A ?redirect= value is only followed when it is a path on this site
 * ("/checkout"), never another site ("//evil.test", "https://...").
 * The value is parsed the way the browser will parse it, so tricks such as
 * "/\t/evil.test" (browsers drop the tab and see "//evil.test") are refused.
 */
export function safeRedirect(value: string | null | undefined, fallback = '/shop'): string {
  if (!value || !value.startsWith('/')) return fallback;
  let url: URL;
  try {
    url = new URL(value, SITE);
  } catch {
    return fallback;
  }
  if (url.origin !== SITE) return fallback;
  return url.pathname + url.search + url.hash;
}
