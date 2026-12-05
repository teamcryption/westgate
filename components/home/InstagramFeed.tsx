'use client';

/**
 * "Selected work" Instagram carousel (endless loop).
 *  - The posts are rendered three times (clone · real · clone); the newest real post starts centred
 *    and highlighted. After each move the carousel silently jumps back to the same post in the middle
 *    copy (`settle`, with .is-jump switching transitions off for that one frame).
 *  - prev/next, dots, drag/swipe (a drag never counts as a click), clicking a side post centres it.
 *  - autoplay every 4.5s while on screen and not hovered/dragged (off for reduced motion).
 *  - photos load and /api/instagram is asked for live posts only once the section is within 800px
 *    of the viewport; >= 3 live posts replace the built-in ones.
 * The active index and the post list are React state; the track offset is written straight to the
 * DOM (it changes on every pointer move). All mutable carousel state lives in `st`, so timers and
 * window listeners never read stale values.
 */
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { flushSync } from 'react-dom';
import { useSite } from '@/components/providers/SiteProvider';
import { Icon } from '@/components/ui/Icon';
import { clamp, cx } from '@/lib/utils';
import { FeedPost } from './FeedPost';
import { BUILTIN_POSTS, parseLivePosts, type FeedPostData } from './feedPosts';

type Metrics = { w: number; wa: number; gap: number; fw: number };

const AUTOPLAY_MS = 4500;
const SETTLE_MS = 850;

export function InstagramFeed() {
  const { reduceMotion } = useSite();
  const feedRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [posts, setPosts] = useState<FeedPostData[]>(BUILTIN_POSTS);
  const [index, setIndex] = useState(BUILTIN_POSTS.length);
  const [near, setNear] = useState(false);
  const st = useRef({
    n: BUILTIN_POSTS.length,
    index: BUILTIN_POSTS.length,
    animate: false,
    m: null as Metrics | null,
    dragX: null as number | null,
    dragDelta: 0,
    moved: false,
    visible: false,
    reduce: false,
    autoTimer: 0,
    settleTimer: 0,
  });
  st.current.reduce = reduceMotion;

  const N = posts.length;
  const real = N ? (((index - N) % N) + N) % N : 0;

  // read the CSS widths once (not the animating ones) via a hidden probe post; refreshed on resize
  const measure = () => {
    const track = trackRef.current, feed = feedRef.current;
    if (!track || !feed) return;
    const cs = getComputedStyle(track);
    const gap = parseFloat(cs.columnGap || cs.gap) || 24;
    const probe = document.createElement('div');
    probe.className = 'post';
    probe.style.cssText = 'position:absolute;visibility:hidden;transition:none';
    track.appendChild(probe);
    const w = probe.getBoundingClientRect().width;
    probe.classList.add('is-active');
    const wa = probe.getBoundingClientRect().width;
    probe.remove();
    st.current.m = { w, wa, gap, fw: feed.clientWidth };
  };

  const position = (animate: boolean, extra = 0) => {
    const track = trackRef.current, m = st.current.m;
    if (!track || !m) return;
    track.classList.toggle('is-anim', animate);
    const x = m.fw / 2 - (st.current.index * (m.w + m.gap) + m.wa / 2) + extra;
    track.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
  };

  const goTo = (i: number, animate: boolean) => {
    st.current.animate = animate;
    if (i === st.current.index) { position(animate); return; }
    st.current.index = i;
    setIndex(i);
  };

  // jump (without animation) to the same post in the middle copy
  const settle = () => {
    const s = st.current, track = trackRef.current;
    clearTimeout(s.settleTimer);
    if (!track || !s.n || (s.index >= s.n && s.index < 2 * s.n)) return;
    track.classList.add('is-jump');
    flushSync(() => goTo((((s.index - s.n) % s.n) + s.n) % s.n + s.n, false));
    void track.offsetWidth;
    track.classList.remove('is-jump');
  };

  const restartAuto = () => {
    const s = st.current;
    clearInterval(s.autoTimer);
    if (s.reduce) return;
    s.autoTimer = window.setInterval(() => {
      if (!s.visible || document.hidden || feedRef.current?.matches(':hover') || s.dragX !== null) return;
      step(1);
    }, AUTOPLAY_MS);
  };

  const step = (d: number) => {
    const s = st.current;
    if (!s.n || !d) return;
    settle();
    goTo(s.index + clamp(d, -(s.n - 1), s.n - 1), true);
    s.settleTimer = window.setTimeout(settle, SETTLE_MS);
    restartAuto();
  };

  const jumpTo = (i: number) => { settle(); step(i + st.current.n - st.current.index); };

  // (re)build: new post list → measure and centre the newest post without animation
  useLayoutEffect(() => {
    measure();
    position(false);
  }, [posts]);

  // index changed → move the track
  useLayoutEffect(() => {
    position(st.current.animate);
  }, [index]);

  // autoplay (restarted when reduced-motion is known)
  useEffect(() => {
    restartAuto();
    const s = st.current;
    return () => { clearInterval(s.autoTimer); clearTimeout(s.settleTimer); };
  }, [reduceMotion]);

  // visibility (autoplay) + nearness (images, live posts)
  useEffect(() => {
    const feed = feedRef.current;
    if (!feed) return;
    let cancelled = false;
    const fetchLive = () => {
      fetch('/api/instagram', { headers: { Accept: 'application/json' } })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: unknown) => {
          const live = parseLivePosts(data);
          if (!live || cancelled) return;
          const s = st.current;
          clearTimeout(s.settleTimer);
          s.n = live.length;
          s.index = live.length;
          s.animate = false;
          setPosts(live);
          setIndex(live.length);
        })
        .catch(() => {});
    };
    if (!('IntersectionObserver' in window)) {
      st.current.visible = true;
      setNear(true);
      fetchLive();
      return () => { cancelled = true; };
    }
    const visIO = new IntersectionObserver(([e]) => { st.current.visible = e.isIntersecting; });
    visIO.observe(feed);
    const nearIO = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      nearIO.disconnect();
      setNear(true);
      fetchLive();
    }, { rootMargin: '800px 0px' });
    nearIO.observe(feed);
    return () => { cancelled = true; visIO.disconnect(); nearIO.disconnect(); };
  }, []);

  // drag (window-level move/up so a drag can leave the feed) + resize
  useEffect(() => {
    const s = st.current;
    const onMove = (e: globalThis.PointerEvent) => {
      if (s.dragX === null) return;
      s.dragDelta = e.clientX - s.dragX;
      if (Math.abs(s.dragDelta) > 6) s.moved = true;
      position(false, s.dragDelta);
    };
    const onEnd = () => {
      if (s.dragX === null) return;
      feedRef.current?.classList.remove('is-dragging');
      s.dragX = null;
      const m = s.m;
      if (Math.abs(s.dragDelta) > 40 && m) {
        step(-Math.sign(s.dragDelta) * Math.max(1, Math.round(Math.abs(s.dragDelta) / (m.w + m.gap))));
      } else {
        position(true);
        restartAuto();
      }
    };
    const onResize = () => { if (!s.n) return; measure(); position(false); };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const s = st.current;
    if (e.button !== 0 || !s.n) return;
    settle();
    s.dragX = e.clientX;
    s.dragDelta = 0;
    s.moved = false;
    trackRef.current?.classList.remove('is-anim');
    e.currentTarget.classList.add('is-dragging');
  };

  // capture phase: a drag never clicks; clicking a side post centres it instead of following links
  const onClickCapture = (e: MouseEvent<HTMLDivElement>) => {
    const s = st.current;
    if (s.moved) { e.preventDefault(); e.stopPropagation(); s.moved = false; return; }
    const target = e.target as Element;
    const post = target.closest<HTMLElement>('.post');
    if (post && !post.classList.contains('is-active') && !target.closest('.chip')) {
      e.preventDefault();
      step(Number(post.dataset.i) - s.index);
    }
  };

  const items = [...posts, ...posts, ...posts];

  return (
    <>
      {/* className stays static: .is-in (reveal) and .is-dragging are set on the element directly */}
      <div
        ref={feedRef}
        className="feed"
        data-feed=""
        data-reveal="up-lg"
        onPointerDown={onPointerDown}
        onClickCapture={onClickCapture}
        onDragStart={(e) => e.preventDefault()}
      >
        <div ref={trackRef} className="feed__track" data-feed-track="">
          {items.map((post, i) => (
            <FeedPost
              key={`${Math.floor(i / N)}-${post.id}`}
              post={post}
              index={i}
              active={i === index}
              clone={i < N || i >= 2 * N}
              load={near}
            />
          ))}
        </div>
      </div>

      <div className="feed-controls">
        <div className="live t-caption"><img src="/assets/live-dot.svg" alt="" loading="lazy" decoding="async" />Live from Instagram · new posts appear automatically</div>
        <div className="dots" data-feed-dots="" role="tablist" aria-label="Choose post">
          {posts.map((post, i) => (
            <button
              key={post.id}
              type="button"
              className={cx(i === real && 'is-active') || undefined}
              aria-label={`Show post ${i + 1}`}
              aria-current={i === real ? 'true' : 'false'}
              onClick={() => jumpTo(i)}
            />
          ))}
        </div>
        <div className="feed-arrows">
          <button className="round-btn" type="button" aria-label="Previous post" onClick={() => step(-1)}><Icon name="arrow-left" size={20} /></button>
          <button className="round-btn round-btn--dark" type="button" aria-label="Next post" onClick={() => step(1)}><Icon name="arrow" size={20} /></button>
        </div>
      </div>
    </>
  );
}
