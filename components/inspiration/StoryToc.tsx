'use client';

/**
 * "In this story" table of contents with scroll-spy: the last section whose top is above 40% of
 * the viewport is current. The nav carries data-reveal, so is-current is toggled on the links via
 * classList (never through React className). Plain #hash links — MotionManager scrolls them smoothly.
 */
import { useEffect, useRef } from 'react';
import { useFrame } from '@/components/providers/SiteProvider';
import { vars } from '@/lib/utils';
import { TOC } from './data';

export function StoryToc() {
  const links = useRef<Array<HTMLAnchorElement | null>>([]);
  const targets = useRef<Array<HTMLElement | null>>([]);
  const last = useRef(-2);

  useEffect(() => {
    targets.current = TOC.map((t) => document.getElementById(t.id));
  }, []);

  useFrame((_y, vh) => {
    let i = -1;
    targets.current.forEach((t, k) => { if (t && t.getBoundingClientRect().top < vh * 0.4) i = k; });
    i = Math.max(0, i);
    if (i === last.current) return;
    last.current = i;
    links.current.forEach((a, k) => a?.classList.toggle('is-current', k === i));
  });

  return (
    <nav className="ins-toc" aria-label="In this story" data-reveal="up-md" style={vars({ '--d': '.1s' })}>
      <span className="eyebrow">(In this story)</span>
      {TOC.map((t, k) => (
        <a key={t.id} href={`#${t.id}`} data-ins-toc="" ref={(a) => { links.current[k] = a; }}>
          <span>{t.num}</span>{t.label}
        </a>
      ))}
    </nav>
  );
}
