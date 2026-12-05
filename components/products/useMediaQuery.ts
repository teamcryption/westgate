'use client';

import { useCallback, useSyncExternalStore } from 'react';

/** Live media-query match (false during SSR / hydration). */
export function useMediaQuery(query: string) {
  const subscribe = useCallback((cb: () => void) => {
    const mql = window.matchMedia(query);
    mql.addEventListener('change', cb);
    return () => mql.removeEventListener('change', cb);
  }, [query]);
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

export const MOBILE_QUERY = '(max-width: 767px)';
