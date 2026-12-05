'use client';

/** Testimonial cards; on mobile they scroll sideways and the dots follow the scroll position. */
import { useState, type UIEvent } from 'react';
import { cx, vars } from '@/lib/utils';
import type { Review } from './data';
import { Stars } from './Stars';

export function ReviewCarousel({ reviews }: { reviews: Review[] }) {
  const [active, setActive] = useState(0);

  const onScroll = (e: UIEvent<HTMLDivElement>) => {
    const grid = e.currentTarget;
    const max = grid.scrollWidth - grid.clientWidth;
    setActive(max > 0 ? Math.round((grid.scrollLeft / max) * (reviews.length - 1)) : 0);
  };

  return (
    <>
      <div className="review-grid" data-reviews="" onScroll={onScroll}>
        {reviews.map((r, i) => (
          <figure key={r.name} className="review" data-reveal="right" style={{ ...vars({ '--d': `${(i * 0.12).toFixed(2)}s` }), margin: 0 }}>
            <Stars value={r.stars} />
            <blockquote className="review__quote t-body-m" style={{ margin: 0 }}>{r.quote}</blockquote>
            <hr />
            <figcaption className="review__author">
              <span className="avatar">{r.initials}</span>
              <span><span className="t-strong" style={{ display: 'block' }}>{r.name}</span><span className="t-body-s">{r.role}</span></span>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="review-dots" data-review-dots="">
        {reviews.map((r, i) => <span key={r.name} className={cx(i === active && 'is-active') || undefined} />)}
      </div>
    </>
  );
}
