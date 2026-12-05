'use client';

/**
 * Site-wide client state:
 *  - Lenis smooth scrolling (skipped for prefers-reduced-motion)
 *  - one shared requestAnimationFrame loop that scroll-linked effects subscribe to (useFrame)
 *  - UI state for the mobile menu and the products mega menu
 *  - scroll locking for overlays (mobile menu, product area-calculator sheet)
 */
import Lenis from 'lenis';
import { usePathname } from 'next/navigation';
import {
  createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState,
  type ReactNode,
} from 'react';

/** A frame subscriber gets the scroll position + viewport height; return true while still easing. */
export type FrameFn = (y: number, vh: number) => boolean | void;

type UiState = { menuOpen: boolean; megaOpen: boolean };
type UiAction =
  | { type: 'menu'; open: boolean }
  | { type: 'mega'; open: boolean }
  | { type: 'closeAll' };

function uiReducer(state: UiState, action: UiAction): UiState {
  switch (action.type) {
    case 'menu': return state.menuOpen === action.open ? state : { ...state, menuOpen: action.open, megaOpen: false };
    case 'mega': return state.megaOpen === action.open ? state : { ...state, megaOpen: action.open };
    case 'closeAll': return state.menuOpen || state.megaOpen ? { menuOpen: false, megaOpen: false } : state;
  }
}

type SiteContextValue = {
  lenis: Lenis | null;
  reduceMotion: boolean;
  ui: UiState;
  setMenu: (open: boolean) => void;
  setMega: (open: boolean) => void;
  closeAll: () => void;
  /** Lock page scroll while an overlay is open; returns an unlock function. */
  lockScroll: () => () => void;
  scrollTo: (target: HTMLElement | number, opts?: { offset?: number; immediate?: boolean }) => void;
  subscribe: (fn: FrameFn) => () => void;
  /** Ask the frame loop to run subscribers on the next frame even if the page did not scroll. */
  invalidate: () => void;
  getScroll: () => number;
};

const SiteContext = createContext<SiteContextValue | null>(null);

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside <SiteProvider>');
  return ctx;
}

export function SiteProvider({ children }: { children: ReactNode }) {
  const [ui, dispatch] = useReducer(uiReducer, { menuOpen: false, megaOpen: false });
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const [reduceMotion, setReduceMotion] = useState(false);
  const subscribers = useRef(new Set<FrameFn>());
  const dirty = useRef(true);
  const lenisRef = useRef<Lenis | null>(null);
  const locks = useRef(0);
  const pathname = usePathname();

  // smooth scroll + the shared frame loop
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReduceMotion(reduce);
    let instance: Lenis | null = null;
    if (!reduce) {
      instance = new Lenis({
        lerp: 0.1,
        smoothWheel: true,
        wheelMultiplier: 1,
        // overlays that scroll on their own are never driven by Lenis
        prevent: (node) => node.id === 'mobileMenu' || node.classList?.contains('pdp-modal__panel'),
      });
      lenisRef.current = instance;
      setLenis(instance);
    }

    // The loop only does work when the page scrolled or an effect is still easing,
    // so an idle page costs (almost) nothing on low-end phones.
    let lastY = -1;
    let raf = 0;
    const loop = (t: number) => {
      instance?.raf(t);
      const y = instance ? instance.scroll : window.scrollY;
      if (dirty.current || y !== lastY) {
        lastY = y;
        dirty.current = false;
        const vh = window.innerHeight;
        subscribers.current.forEach((fn) => { if (fn(y, vh)) dirty.current = true; });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const onResize = () => { dirty.current = true; };
    window.addEventListener('resize', onResize);
    window.addEventListener('load', onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('load', onResize);
      instance?.destroy();
      lenisRef.current = null;
    };
  }, []);

  const lockScroll = useCallback(() => {
    locks.current += 1;
    if (locks.current === 1) {
      if (lenisRef.current) lenisRef.current.stop();
      else document.body.style.overflow = 'hidden';
    }
    let released = false;
    return () => {
      if (released) return;
      released = true;
      locks.current = Math.max(0, locks.current - 1);
      if (locks.current === 0) {
        if (lenisRef.current) lenisRef.current.start();
        else document.body.style.overflow = '';
      }
    };
  }, []);

  // mobile menu locks the page underneath
  useEffect(() => (ui.menuOpen ? lockScroll() : undefined), [ui.menuOpen, lockScroll]);

  // route change: close menus, start at the top (or at the #hash), re-measure
  const firstRoute = useRef(true);
  useEffect(() => {
    dispatch({ type: 'closeAll' });
    if (firstRoute.current) { firstRoute.current = false; return; }
    const l = lenisRef.current;
    const hash = window.location.hash.slice(1);
    const target = hash ? document.getElementById(hash) : null;
    requestAnimationFrame(() => {
      l?.resize();
      if (target) {
        if (l) l.scrollTo(target, { offset: -100, immediate: true, force: true });
        else target.scrollIntoView();
      } else if (l) {
        l.scrollTo(0, { immediate: true, force: true });
      }
      dirty.current = true;
    });
  }, [pathname]);

  // Escape closes menus; leaving the mobile layout closes the mobile menu
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') dispatch({ type: 'closeAll' }); };
    let vw = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth !== vw) { vw = window.innerWidth; if (vw > 1023) dispatch({ type: 'menu', open: false }); }
    };
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => { document.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); };
  }, []);

  // stable callbacks: components can depend on them without re-subscribing when menus open/close
  const setMenu = useCallback((open: boolean) => dispatch({ type: 'menu', open }), []);
  const setMega = useCallback((open: boolean) => dispatch({ type: 'mega', open }), []);
  const closeAll = useCallback(() => dispatch({ type: 'closeAll' }), []);
  const scrollTo = useCallback<SiteContextValue['scrollTo']>((target, opts = {}) => {
    const l = lenisRef.current;
    if (l) { l.scrollTo(target, { offset: opts.offset ?? 0, immediate: opts.immediate, duration: 1.4 }); return; }
    const top = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY + (opts.offset ?? 0);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top, behavior: opts.immediate || reduce ? 'auto' : 'smooth' });
  }, []);
  const subscribe = useCallback((fn: FrameFn) => {
    subscribers.current.add(fn);
    dirty.current = true;
    return () => { subscribers.current.delete(fn); };
  }, []);
  const invalidate = useCallback(() => { dirty.current = true; }, []);
  const getScroll = useCallback(() => (lenisRef.current ? lenisRef.current.scroll : window.scrollY), []);

  const value = useMemo<SiteContextValue>(() => ({
    lenis, reduceMotion, ui, setMenu, setMega, closeAll, lockScroll, scrollTo, subscribe, invalidate, getScroll,
  }), [lenis, reduceMotion, ui, setMenu, setMega, closeAll, lockScroll, scrollTo, subscribe, invalidate, getScroll]);

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

/** Run `fn` from the shared frame loop. The latest `fn` is always used (no stale closures). */
export function useFrame(fn: FrameFn, enabled = true) {
  const { subscribe } = useSite();
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    if (!enabled) return;
    return subscribe((y, vh) => ref.current(y, vh));
  }, [subscribe, enabled]);
}
