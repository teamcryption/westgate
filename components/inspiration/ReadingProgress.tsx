'use client';

/** Fixed reading-progress bar: fills as the article (.ins-article) scrolls past 35% of the viewport. */
import { useEffect, useRef } from 'react';
import { useFrame } from '@/components/providers/SiteProvider';
import { clamp } from '@/lib/utils';

export function ReadingProgress() {
  const bar = useRef<HTMLSpanElement>(null);
  const article = useRef<HTMLElement | null>(null);
  const last = useRef(-1);

  useEffect(() => {
    article.current = document.querySelector<HTMLElement>('.ins-article');
  }, []);

  useFrame((_y, vh) => {
    const a = article.current, b = bar.current;
    if (!a || !b) return;
    const r = a.getBoundingClientRect();
    const p = clamp((vh * 0.35 - r.top) / (r.height - vh * 0.35));
    if (Math.abs(p - last.current) > 0.0005) {
      b.style.transform = `scaleX(${p.toFixed(4)})`;
      last.current = p;
    }
  });

  return <div className="ins-progress" aria-hidden="true"><span ref={bar} data-ins-progress="" /></div>;
}
