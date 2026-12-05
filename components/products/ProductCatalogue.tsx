'use client';

/**
 * Catalogue toolbar + product grid + empty state.
 * Changing a filter / sort / view fades the grid out, re-orders the cards (hidden ones stay
 * in the DOM), then rises the visible cards back in with a stagger (Web Animations API).
 */
import { useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react';
import { useSite } from '@/components/providers/SiteProvider';
import { Button } from '@/components/ui/Button';
import { PRODUCTS, type Product } from '@/lib/products';
import { cx, prefersReducedMotion } from '@/lib/utils';
import { CatalogueFilters } from './CatalogueFilters';
import { INITIAL_STATE, catalogueReducer, visibleSlugs } from './catalogue';
import { ProductCard } from './ProductCard';

const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
const OUT_MS = 220;

export function ProductCatalogue() {
  const { lenis } = useSite();
  const [state, dispatch] = useReducer(catalogueReducer, INITIAL_STATE);
  // what the grid currently shows — lags behind `state` by the fade-out
  const [shown, setShown] = useState(() => ({ slugs: visibleSlugs(PRODUCTS, INITIAL_STATE), run: 0 }));
  const gridRef = useRef<HTMLElement>(null);
  const cards = useRef(new Map<string, HTMLAnchorElement>());
  const firstRun = useRef(true);

  // state changed → fade the current set out, then commit the new order
  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return; }
    const reduce = prefersReducedMotion();
    cards.current.forEach((c) => {
      c.classList.add('is-in');
      c.style.setProperty('--d', '0s');
      c.getAnimations().forEach((a) => a.cancel());
    });
    if (!reduce) {
      gridRef.current?.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(12px)' }], { duration: OUT_MS, easing: 'ease-in', fill: 'forwards' });
    }
    const timer = window.setTimeout(() => {
      setShown((s) => ({ slugs: visibleSlugs(PRODUCTS, state), run: s.run + 1 }));
    }, reduce ? 0 : OUT_MS);
    return () => clearTimeout(timer);
  }, [state]);

  // new order committed → rise the visible cards in, re-measure the page
  useLayoutEffect(() => {
    if (!shown.run) return;
    gridRef.current?.getAnimations().forEach((a) => a.cancel());
    if (!prefersReducedMotion()) {
      shown.slugs.forEach((slug, i) => cards.current.get(slug)?.animate(
        [{ opacity: 0, transform: 'translateY(48px) scale(.98)' }, { opacity: 1, transform: 'none' }],
        { duration: 800, delay: Math.min(i, 8) * 70, easing: EASE_OUT, fill: 'backwards' },
      ));
    }
    lenis?.resize();
  }, [shown, lenis]);

  // visible cards first (in order), hidden ones after — keyed, so React moves the existing nodes
  const ordered = useMemo(() => {
    const visible = shown.slugs.map((s) => PRODUCTS.find((p) => p.slug === s)).filter((p): p is Product => Boolean(p));
    const hidden = PRODUCTS.filter((p) => !shown.slugs.includes(p.slug));
    return [...visible.map((p) => ({ p, hidden: false })), ...hidden.map((p) => ({ p, hidden: true }))];
  }, [shown.slugs]);

  const n = shown.slugs.length;
  const cardRef = (slug: string) => (el: HTMLAnchorElement | null) => {
    if (el) cards.current.set(slug, el);
    else cards.current.delete(slug);
  };

  return (
    <>
      <CatalogueFilters state={state} dispatch={dispatch} countLabel={`${n} product${n === 1 ? '' : 's'}`} />

      {/* ================= PRODUCT GRID ================= */}
      <section ref={gridRef} className={cx('cat-grid', state.view === 'list' && 'is-list')} aria-label="Products" data-grid>
        {ordered.map(({ p, hidden }) => (
          <ProductCard key={p.slug} ref={cardRef(p.slug)} product={p} index={p.order} hidden={hidden} />
        ))}
      </section>
      <div className={cx('cat-empty', n === 0 && 'is-on')}>
        <p className="t-strong">No floors match those filters.</p>
        <Button className="btn--outline btn--sm" icon={null} onClick={() => dispatch({ type: 'all' })}>Clear filters</Button>
      </div>
    </>
  );
}
