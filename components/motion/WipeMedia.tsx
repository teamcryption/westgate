'use client';

/**
 * Photo that wipes open left → right and settles from 1.12x as it scrolls through the viewport
 * (legacy [data-wipe]). Used by the home service rows, About "why", Services offers and the
 * Inspiration hero.
 *
 *   <WipeMedia className="ab-why__media" src="/assets/about-why.webp" alt="…" />
 *   <WipeMedia className="ins-hero__media" src={…} alt="…" priority>{overlay}</WipeMedia>
 */
import { useRef, type ReactNode } from 'react';
import { useWipe } from './useWipe';

type Props = {
  src: string;
  alt: string;
  className?: string;
  /** above-the-fold photo: load eagerly with high priority */
  priority?: boolean;
  /** extra content after the mask (e.g. a tag link) */
  children?: ReactNode;
};

export function WipeMedia({ src, alt, className = 'service-row__media', priority, children }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const mask = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  useWipe(box, mask, img);
  return (
    <div ref={box} className={className} data-wipe="">
      <div ref={mask} className="service-row__mask">
        {priority
          ? <img ref={img} src={src} alt={alt} fetchPriority="high" />
          : <img ref={img} src={src} alt={alt} loading="lazy" decoding="async" />}
      </div>
      {children}
    </div>
  );
}
