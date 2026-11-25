import { useEffect, useState } from 'react';

/**
 * False during the server render and the browser's first render, true after.
 * Anything read from the browser's storage (cart, login) waits for this, so
 * the browser's first render matches the server's HTML (no hydration errors).
 */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}
