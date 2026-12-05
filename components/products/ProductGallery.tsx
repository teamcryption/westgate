'use client';

/**
 * Product photo gallery: crossfading slides, thumbnails, dots, counter, prev/next,
 * ArrowLeft/Right on the stage and touch swipe. Slides load on demand — the current photo
 * and both neighbours get a src; slides 2 and n are warmed ~1.2s after the page has loaded.
 */
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import type { ProductPhoto } from '@/lib/products';
import { cx, vars } from '@/lib/utils';

type ProductGalleryProps = {
  name: string;
  photos: ProductPhoto[];
  /** overlay on the stage (thickness badge) */
  badge?: ReactNode;
};

const SWIPE_PX = 40;

export function ProductGallery({ name, photos, badge }: ProductGalleryProps) {
  const n = photos.length;
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState<ReadonlySet<number>>(() => new Set([0]));
  const swipeX = useRef<number | null>(null);

  const ensure = useCallback((ks: number[]) => {
    setLoaded((prev) => {
      const wrapped = ks.map((k) => (k + n) % n);
      if (wrapped.every((k) => prev.has(k))) return prev;
      const next = new Set(prev);
      wrapped.forEach((k) => next.add(k));
      return next;
    });
  }, [n]);

  const go = useCallback((i: number) => {
    const k = (i + n) % n;
    ensure([k, k + 1, k - 1]);
    setIndex(k);
  }, [n, ensure]);

  // warm the neighbours of the first photo once the page has loaded
  useEffect(() => {
    let timer = 0;
    const warm = () => { timer = window.setTimeout(() => ensure([1, -1]), 1200); };
    if (document.readyState === 'complete') warm();
    else window.addEventListener('load', warm, { once: true });
    return () => { window.removeEventListener('load', warm); clearTimeout(timer); };
  }, [ensure]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') go(index - 1);
    if (e.key === 'ArrowRight') go(index + 1);
  };
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => { if (e.pointerType !== 'mouse') swipeX.current = e.clientX; };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (swipeX.current === null) return;
    const dx = e.clientX - swipeX.current;
    swipeX.current = null;
    if (Math.abs(dx) > SWIPE_PX) go(index + (dx < 0 ? 1 : -1));
  };

  return (
    <div className="pdp-gallery" data-gallery data-reveal data-hero-reveal style={vars({ '--d': '.1s' })}>
      <div
        className="pdp-stage"
        aria-roledescription="carousel"
        aria-label={`${name} photos`}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { swipeX.current = null; }}
      >
        {photos.map((photo, k) => (
          <figure key={photo.src} className={cx('pdp-slide', k === index && 'is-active')}>
            {k === 0
              ? <img src={photo.src} alt={photo.alt} fetchPriority="high" />
              : <img src={loaded.has(k) ? photo.src : undefined} alt={photo.alt} decoding="async" />}
          </figure>
        ))}
        {badge}
        <span className="pdp-counter" aria-live="polite">{index + 1} / {n}</span>
        <div className="pdp-arrows">
          <button className="pdp-arrow" type="button" aria-label="Previous photo" onClick={() => go(index - 1)}><Icon name="arrow-left" /></button>
          <button className="pdp-arrow" type="button" aria-label="Next photo" onClick={() => go(index + 1)}><Icon name="arrow" /></button>
        </div>
        <div className="pdp-dots" aria-hidden="true">
          {photos.map((photo, k) => <span key={photo.src} className={k === index ? 'is-active' : undefined} />)}
        </div>
      </div>
      <div className="pdp-thumbs" role="tablist" aria-label="Choose photo">
        {photos.map((photo, k) => (
          <button
            key={photo.src}
            className={cx('pdp-thumb', k === index && 'is-active')}
            type="button"
            role="tab"
            aria-selected={k === index}
            aria-label={`Photo ${k + 1}`}
            onClick={() => go(k)}
          >
            <img src={photo.thumb} alt="" loading="lazy" decoding="async" />
          </button>
        ))}
      </div>
    </div>
  );
}
