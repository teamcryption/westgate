'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { useFrame, useSite } from '@/components/providers/SiteProvider';
import { clamp, lerp } from '@/lib/utils';

/** True while `ref` is on (or within `margin` of) the screen. Read it inside useFrame callbacks. */
export function useNearRef(ref: RefObject<Element | null>, margin = '200px 0px') {
  const near = useRef(false);
  const { invalidate } = useSite();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) { near.current = true; invalidate(); return; }
    // wake the frame loop when the element comes near, so its effect gets a first update even without scrolling
    const io = new IntersectionObserver(([e]) => { near.current = e.isIntersecting; if (e.isIntersecting) invalidate(); }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin, invalidate]);
  return near;
}

/**
 * Page-hero parallax (About / Services): the photo drifts down while the hero scrolls away.
 *   const media = useRef<HTMLDivElement>(null); usePageHeroParallax(heroRef, media);
 */
export function usePageHeroParallax(hero: RefObject<HTMLElement | null>, media: RefObject<HTMLElement | null>, amount = 10) {
  const cur = useRef(0);
  const reduce = useRef(true);
  useEffect(() => { reduce.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches; }, []);
  useFrame((y) => {
    const h = hero.current, m = media.current;
    if (reduce.current || !h || !m) return;
    const height = h.offsetHeight || 1;
    if (y >= height * 1.2) return;
    const target = clamp(y / height, 0, 1.2);
    cur.current = lerp(cur.current, target, 0.2);
    m.style.transform = `translate3d(0, ${(cur.current * amount).toFixed(3)}%, 0)`;
    return Math.abs(cur.current - target) > 0.0005;
  });
}
