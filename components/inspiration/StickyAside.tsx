'use client';

/** The story's sticky sidebar: sits below the header, or bottom-aligns when taller than the viewport. */
import { useEffect, useRef, type ReactNode } from 'react';

export function StickyAside({ children }: { children: ReactNode }) {
  const aside = useRef<HTMLElement>(null);

  useEffect(() => {
    const set = () => {
      const a = aside.current;
      if (!a) return;
      a.style.setProperty('--ins-sticky', `${Math.min(112, window.innerHeight - a.offsetHeight - 24)}px`);
    };
    set();
    window.addEventListener('resize', set);
    window.addEventListener('load', set);
    return () => { window.removeEventListener('resize', set); window.removeEventListener('load', set); };
  }, []);

  return <aside className="ins-aside" data-ins-aside="" ref={aside}>{children}</aside>;
}
