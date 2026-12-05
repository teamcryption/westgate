'use client';

/**
 * Runs the page-level motion after every route change:
 *  - intro: the home hero card opens (html.is-loaded → .is-ready); other pages replay their
 *    headline letter rise ([data-hero-split] / [data-hero-reveal]) and open [data-page-hero]
 *  - reveal on enter: [data-reveal] and [data-split] elements get .is-in when they scroll into view
 *  - counters: [data-count] numbers count up when their block is revealed
 *  - in-page anchors (/#quote while on /) scroll smoothly instead of jumping
 *
 * Rule for components: don't put data-reveal on an element whose className changes with
 * React state — React would overwrite the .is-in class this manager adds.
 */
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { useSite } from '@/components/providers/SiteProvider';
import { clamp } from '@/lib/utils';

function runCounter(el: HTMLElement) {
  if (el.dataset.counted) return;
  el.dataset.counted = '1';
  const to = parseFloat(el.dataset.count || '0');
  const dec = parseInt(el.dataset.decimals || '0', 10);
  const t0 = performance.now();
  const step = (t: number) => {
    const p = clamp((t - t0) / 1600);
    el.textContent = (to * (1 - Math.pow(1 - p, 4))).toFixed(dec);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function MotionManager() {
  const pathname = usePathname();
  const { reduceMotion, scrollTo, closeAll } = useSite();

  // intro + reveal observer, re-run for each page
  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));
    const heroItems = () => document.querySelectorAll<HTMLElement>('[data-hero-split], [data-hero-reveal]');

    const heroCard = document.querySelector('.hero__card');
    if (heroCard) {
      // home: the hero card opens once its photo is ready
      root.classList.remove('is-loaded', 'is-ready');
      heroItems().forEach((el) => el.classList.remove('is-in'));
      const intro = () => {
        root.classList.add('is-loaded');
        later(() => heroItems().forEach((el) => el.classList.add('is-in')), reduce ? 0 : 550);
        later(() => root.classList.add('is-ready'), reduce ? 0 : 2300);
      };
      const img = document.querySelector<HTMLImageElement>('.hero__media img');
      let started = false;
      const go = () => { if (started) return; started = true; requestAnimationFrame(() => requestAnimationFrame(intro)); };
      if (img && !img.complete) {
        img.addEventListener('load', go, { once: true });
        img.addEventListener('error', go, { once: true });
        later(go, 1800);
      } else go();
    } else {
      root.classList.add('is-loaded', 'is-ready');
      const items = heroItems();
      const pageHero = document.querySelector('[data-page-hero]');
      if (reduce) {
        items.forEach((el) => el.classList.add('is-in'));
        pageHero?.classList.add('is-shown');
      } else {
        items.forEach((el) => el.classList.remove('is-in'));
        requestAnimationFrame(() => requestAnimationFrame(() => {
          items.forEach((el) => el.classList.add('is-in'));
          pageHero?.classList.add('is-shown');
        }));
      }
    }

    const targets = Array.from(document.querySelectorAll<HTMLElement>(
      '[data-reveal]:not([data-hero-reveal]), [data-split]:not([data-hero-split])',
    ));
    let io: IntersectionObserver | null = null;
    if (!reduce && 'IntersectionObserver' in window) {
      io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          el.classList.add('is-in');
          if (el.matches('[data-count]') || el.querySelector('[data-count]')) {
            el.parentElement?.querySelectorAll<HTMLElement>('[data-count]').forEach(runCounter);
          }
          io?.unobserve(el);
        });
      }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
      targets.forEach((el) => io!.observe(el));
    } else {
      targets.forEach((el) => el.classList.add('is-in'));
      document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => { el.textContent = Number(el.dataset.count).toFixed(parseInt(el.dataset.decimals || '0', 10)); });
    }

    return () => {
      timers.forEach(clearTimeout);
      io?.disconnect();
    };
  }, [pathname]);

  // same-page anchors scroll smoothly (Lenis) and close the menus
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element).closest?.('a[href*="#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const url = new URL(a.href, window.location.href);
      if (url.pathname !== window.location.pathname || !url.hash) return;
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;
      e.preventDefault();
      closeAll();
      scrollTo(target, { offset: -100 });
      history.replaceState(history.state, '', url.hash);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [scrollTo, closeAll, reduceMotion]);

  return null;
}
