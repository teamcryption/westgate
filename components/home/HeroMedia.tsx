'use client';

import { useEffect, useRef } from 'react';
import { useFrame } from '@/components/providers/SiteProvider';
import { HERO } from '@/lib/hero';
import { clamp, prefersReducedMotion } from '@/lib/utils';

/**
 * Home hero photo. The opening zoom is CSS (html.is-loaded, driven by MotionManager); once the intro
 * is done (html.is-ready) the photo drifts down and grows slightly while the hero scrolls away.
 * Plain <picture>/<img> (not next/image) so the markup matches the CSS; loads eagerly at high priority.
 */
export function HeroMedia() {
  const reduce = useRef(true);
  useEffect(() => { reduce.current = prefersReducedMotion(); }, []);
  const img = useRef<HTMLImageElement>(null);

  useFrame((y, vh) => {
    const el = img.current;
    if (reduce.current || !el || !document.documentElement.classList.contains('is-ready') || y >= vh * 1.4) return;
    const p = clamp(y / vh, 0, 1.2);
    el.style.transform = `translate3d(0, ${p * 14}%, 0) scale(${1 + p * 0.06})`;
  });

  return (
    <div className="hero__media" data-hero-media="">
      <picture>
        <source media={HERO.mobile.media} srcSet={HERO.mobile.srcSet} sizes={HERO.mobile.sizes} />
        <img
          ref={img}
          srcSet={HERO.desktop.srcSet}
          sizes={HERO.desktop.sizes}
          src={HERO.fallback}
          alt="Light hybrid timber floor in a warm living space with a blush lounge chair"
          fetchPriority="high"
        />
      </picture>
    </div>
  );
}
