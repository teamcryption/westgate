'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { useNearRef } from '@/components/motion/hooks';
import { useFrame } from '@/components/providers/SiteProvider';
import { clamp, lerp, prefersReducedMotion } from '@/lib/utils';

/**
 * Scroll-tied photo wipe: `mask` opens left→right (clip-path) while `img` settles from 1.12x.
 * Desktop: tied to the whole pass of `box` through the viewport. Mobile (<768px): done by the time
 * the photo's top reaches ~30% of the (short) viewport, so it never sits half-wiped.
 * Only measured while `box` is on (or near) the screen.
 */
export function useWipe(
  box: RefObject<HTMLElement | null>,
  mask: RefObject<HTMLElement | null>,
  img: RefObject<HTMLElement | null>,
) {
  // read before the shared frame loop starts (child effects run before the provider's)
  const reduce = useRef(true);
  useEffect(() => { reduce.current = prefersReducedMotion(); }, []);
  const near = useNearRef(box);
  const cur = useRef(0);
  const init = useRef(false);

  useFrame((_y, vh) => {
    const el = box.current, m = mask.current, i = img.current;
    // the first frame sets every photo's starting state; after that only rows near the screen
    if (reduce.current || (init.current && !near.current) || !el || !m || !i) return;
    const r = el.getBoundingClientRect();
    const target = window.innerWidth < 768
      ? clamp((vh - r.top) / (vh * 0.7))
      : clamp(clamp((vh - r.top) / (vh + r.height)) / 0.72);
    cur.current = init.current ? lerp(cur.current, target, 0.12) : target;
    init.current = true;
    const easing = Math.abs(cur.current - target) > 0.0005;
    if (!easing) cur.current = target;
    m.style.clipPath = `inset(0 ${((1 - cur.current) * 100).toFixed(2)}% 0 0)`;
    i.style.transform = `scale(${(1 + 0.12 * (1 - cur.current)).toFixed(4)})`;
    return easing;
  });
}
