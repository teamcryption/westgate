/* =========================================================
   Westgate Floors — interactions & motion
   Motion language follows the Astra Tiles reference:
   - smooth (Lenis) scrolling
   - hero card expands from the centre, headline rises letter-by-letter
   - section labels slide in, headings rise word-by-word out of a blur
   - cards/rows rise in with a stagger; reviews slide in from the right
   - pinned statement whose words fill in as you scroll
   - service photos wipe open + settle from 1.12x scale, tied to scroll
   - footer content drifts up out of the page; big wordmark rises from a mask
   ========================================================= */
(function () {
  'use strict';

  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  let vh = window.innerHeight;
  let vw = window.innerWidth;

  /* ---------------- smooth scroll ---------------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
  }
  const getScroll = () => (lenis ? lenis.scroll : window.scrollY);

  // in-page anchors
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="#"]');
    if (!a) return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash) return;
    const target = document.getElementById(url.hash.slice(1));
    if (!target) return;
    e.preventDefault();
    closeMobileMenu();
    closeMega();
    if (lenis) lenis.scrollTo(target, { offset: -100, duration: 1.4 });
    else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    history.replaceState(null, '', url.hash);
  });

  /* ---------------- text splitting ---------------- */
  function splitNode(el, mode) {
    let ci = 0, wi = 0;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'split-word';
            w.style.setProperty('--wi', wi++);
            if (mode === 'chars') {
              for (const ch of part) {
                const c = document.createElement('span');
                c.className = 'split-char';
                c.style.setProperty('--ci', ci++);
                c.textContent = ch;
                w.appendChild(c);
              }
            } else {
              w.textContent = part;
            }
            frag.appendChild(w);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    };
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    walk(el);
    $$('.split-word', el).forEach((w) => w.setAttribute('aria-hidden', 'true'));
  }
  $$('[data-split]').forEach((el) => splitNode(el, el.dataset.split));
  const statement = $('[data-statement]');
  if (statement) splitNode(statement, 'words');
  const statementWords = statement ? $$('.split-word', statement) : [];

  /* ---------------- reveal on enter ---------------- */
  const revealTargets = $$('[data-reveal]:not([data-hero-reveal]), [data-split]:not([data-hero-split])');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        if (entry.target.matches('[data-count]') || entry.target.querySelector('[data-count]')) {
          $$('[data-count]', entry.target.parentNode).forEach(runCounter);
        }
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
    revealTargets.forEach((el) => io.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------------- counters ---------------- */
  function runCounter(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = '1';
    const to = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.decimals || '0', 10);
    const t0 = performance.now();
    const dur = 1600;
    const step = (t) => {
      const p = clamp((t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 4);
      el.textContent = (to * e).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------------- intro ---------------- */
  function intro() {
    root.classList.add('is-loaded');
    setTimeout(() => {
      $$('[data-hero-split], [data-hero-reveal]').forEach((el) => el.classList.add('is-in'));
    }, reduce ? 0 : 550);
    setTimeout(() => root.classList.add('is-ready'), reduce ? 0 : 2300);
  }
  const heroImg = $('.hero__media img');
  const startIntro = () => requestAnimationFrame(() => requestAnimationFrame(intro));
  if (!$('.hero__card')) {
    root.classList.add('is-loaded', 'is-ready');
    $$('[data-hero-split], [data-hero-reveal]').forEach((el) => el.classList.add('is-in'));
  } else if (heroImg && !heroImg.complete) {
    let done = false;
    const go = () => { if (!done) { done = true; startIntro(); } };
    heroImg.addEventListener('load', go, { once: true });
    heroImg.addEventListener('error', go, { once: true });
    setTimeout(go, 1800);
  } else {
    startIntro();
  }

  /* ---------------- header: hide on scroll down, show on scroll up ---------------- */
  const header = $('#siteHeader');
  let lastY = 0;
  function updateHeader(y) {
    if (!header) return;
    header.classList.toggle('is-scrolled', y > 20);
    const megaOpen = mega && mega.classList.contains('is-open');
    if (!megaOpen && !menuOpen) {
      if (y > 240 && y > lastY + 2) header.classList.add('is-hidden');
      else if (y < lastY - 2 || y <= 240) header.classList.remove('is-hidden');
    }
    lastY = y;
  }

  /* ---------------- mega menu ---------------- */
  const mega = $('[data-mega]');
  const megaToggle = $('[data-mega-toggle]');
  const scrim = $('[data-scrim]');
  let megaTimer;
  function openMega() {
    if (!mega) return;
    clearTimeout(megaTimer);
    mega.classList.add('is-open');
    scrim && scrim.classList.add('is-on');
    megaToggle.setAttribute('aria-expanded', 'true');
  }
  function closeMega() {
    if (!mega) return;
    mega.classList.remove('is-open');
    scrim && scrim.classList.remove('is-on');
    megaToggle && megaToggle.setAttribute('aria-expanded', 'false');
  }
  if (mega && megaToggle) {
    const canHover = window.matchMedia('(hover: hover)').matches;
    // "Hybrid Flooring" is a link to the catalogue: with a mouse, hover shows the dropdown and a click
    // goes to products.html; on touch the first tap opens the dropdown and a second tap follows the link
    megaToggle.addEventListener('click', (e) => {
      if (canHover && megaToggle.tagName === 'A') { closeMega(); return; }
      if (megaToggle.tagName === 'A' && mega.classList.contains('is-open')) return;
      e.preventDefault();
      mega.classList.contains('is-open') ? closeMega() : openMega();
    });
    if (canHover) {
      megaToggle.addEventListener('mouseenter', openMega);
      [megaToggle, mega].forEach((el) => {
        el.addEventListener('mouseleave', () => { megaTimer = setTimeout(closeMega, 220); });
        el.addEventListener('mouseenter', () => clearTimeout(megaTimer));
      });
    }
    scrim && scrim.addEventListener('click', closeMega);
  }

  /* ---------------- mobile menu ---------------- */
  const mobileMenu = $('#mobileMenu');
  let menuOpen = false;
  function openMobileMenu() {
    if (!mobileMenu) return;
    menuOpen = true;
    mobileMenu.classList.add('is-open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    $$('[data-menu-open]').forEach((b) => b.setAttribute('aria-expanded', 'true'));
    lenis ? lenis.stop() : (document.body.style.overflow = 'hidden');
  }
  function closeMobileMenu() {
    if (!mobileMenu || !menuOpen) return;
    menuOpen = false;
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    $$('[data-menu-open]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
    lenis ? lenis.start() : (document.body.style.overflow = '');
  }
  $$('[data-menu-open]').forEach((b) => b.addEventListener('click', openMobileMenu));
  $$('[data-menu-close]').forEach((b) => b.addEventListener('click', closeMobileMenu));
  $$('[data-acc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.mobile-nav__item--acc');
      const open = !item.classList.contains('is-expanded');
      item.classList.toggle('is-expanded', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeMega(); closeMobileMenu(); }
  });

  /* ---------------- Instagram feed carousel ---------------- */
  const feed = $('[data-feed]');
  if (feed) {
    const track = $('[data-feed-track]', feed);
    const posts = $$('.post', track);
    const dotsWrap = $('[data-feed-dots]');
    const prev = $('[data-feed-prev]');
    const next = $('[data-feed-next]');
    let index = Math.max(0, posts.findIndex((p) => p.classList.contains('is-active')));
    let dragX = null, dragDelta = 0, moved = false, autoTimer;

    const dots = posts.map((_, i) => {
      const d = document.createElement('button');
      d.type = 'button';
      d.setAttribute('aria-label', `Show post ${i + 1}`);
      d.addEventListener('click', () => go(i));
      dotsWrap && dotsWrap.appendChild(d);
      return d;
    });

    function metrics() {
      const inactive = posts.find((p, i) => i !== index) || posts[0];
      const cs = getComputedStyle(track);
      const gap = parseFloat(cs.columnGap || cs.gap) || 24;
      // read the CSS widths, not the animating ones
      const probe = document.createElement('div');
      probe.className = 'post';
      probe.style.cssText = 'position:absolute;visibility:hidden;transition:none';
      track.appendChild(probe);
      const w = probe.getBoundingClientRect().width;
      probe.classList.add('is-active');
      const wa = probe.getBoundingClientRect().width;
      probe.remove();
      return { w, wa, gap, inactive };
    }
    function offsetFor(i, extra = 0) {
      const { w, wa, gap } = metrics();
      const center = i * (w + gap) + wa / 2;
      return feed.clientWidth / 2 - center + extra;
    }
    function render(animate = true) {
      posts.forEach((p, i) => p.classList.toggle('is-active', i === index));
      dots.forEach((d, i) => { d.classList.toggle('is-active', i === index); d.setAttribute('aria-current', i === index ? 'true' : 'false'); });
      track.classList.toggle('is-anim', animate);
      track.style.transform = `translate3d(${offsetFor(index)}px,0,0)`;
      if (prev) prev.disabled = index === 0;
      if (next) next.disabled = index === posts.length - 1;
    }
    function go(i) { index = clamp(i, 0, posts.length - 1); render(); restartAuto(); }
    prev && prev.addEventListener('click', () => go(index - 1));
    next && next.addEventListener('click', () => go(index + 1));

    // drag / swipe
    feed.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      dragX = e.clientX; dragDelta = 0; moved = false;
      track.classList.remove('is-anim');
      feed.classList.add('is-dragging');
    });
    window.addEventListener('pointermove', (e) => {
      if (dragX === null) return;
      dragDelta = e.clientX - dragX;
      if (Math.abs(dragDelta) > 6) moved = true;
      track.style.transform = `translate3d(${offsetFor(index, dragDelta)}px,0,0)`;
    });
    window.addEventListener('pointerup', () => {
      if (dragX === null) return;
      feed.classList.remove('is-dragging');
      const { w, gap } = metrics();
      if (Math.abs(dragDelta) > 40) {
        const steps = Math.max(1, Math.round(Math.abs(dragDelta) / (w + gap)));
        index = clamp(index - Math.sign(dragDelta) * steps, 0, posts.length - 1);
      }
      dragX = null;
      render();
      restartAuto();
    });
    feed.addEventListener('click', (e) => {
      if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; return; }
      const post = e.target.closest('.post');
      if (post && !post.classList.contains('is-active') && !e.target.closest('.chip')) {
        e.preventDefault();
        go(posts.indexOf(post));
      }
    }, true);
    feed.addEventListener('dragstart', (e) => e.preventDefault());

    // gentle autoplay while visible
    let visible = false;
    function restartAuto() {
      clearInterval(autoTimer);
      if (reduce) return;
      autoTimer = setInterval(() => {
        if (!visible || feed.matches(':hover') || dragX !== null) return;
        index = index >= posts.length - 1 ? 0 : index + 1;
        render();
      }, 4500);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(feed);
    }
    render(false);
    restartAuto();
    window.addEventListener('resize', () => render(false));
  }

  /* ---------------- reviews swipe dots (mobile) ---------------- */
  const reviewGrid = $('[data-reviews]');
  const reviewDots = $$('[data-review-dots] span');
  if (reviewGrid && reviewDots.length) {
    reviewGrid.addEventListener('scroll', () => {
      const cards = $$('.review', reviewGrid);
      const max = reviewGrid.scrollWidth - reviewGrid.clientWidth;
      const i = max > 0 ? Math.round((reviewGrid.scrollLeft / max) * (cards.length - 1)) : 0;
      reviewDots.forEach((d, k) => d.classList.toggle('is-active', k === i));
    }, { passive: true });
  }

  /* ---------------- quote form ---------------- */
  $$('[data-quote-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      $$('[required]', form).forEach((input) => {
        const bad = !input.value.trim();
        input.closest('.field').classList.toggle('is-invalid', bad);
        if (bad && ok) { input.focus(); ok = false; }
      });
      if (!ok) return;
      form.classList.add('is-sent');
      form.reset();
    });
    form.addEventListener('input', (e) => {
      const f = e.target.closest('.field');
      if (f && e.target.value.trim()) f.classList.remove('is-invalid');
    });
  });

  /* ---------------- scroll-linked effects ---------------- */
  const heroMedia = $('[data-hero-media] img');
  const about = $('[data-about]');
  const wipes = $$('[data-wipe]').map((el) => ({ el, mask: $('.service-row__mask', el), img: $('img', el), cur: 0, init: false }));
  const footer = $('[data-footer]');
  const footerInner = $('[data-footer-inner]');
  const footerWord = $('[data-footer-word]');
  let footerCur = 0, wordCur = 0;

  // How it works: the dark card pins to the viewport while the four steps light up one by one,
  // then the page scrolls on. If the card is taller than the screen (small phones) it isn't pinned;
  // the step nearest the middle of the screen lights up instead.
  const how = $('.how');
  const howCard = how && $('.how__card', how);
  const howSteps = how ? $$('.step', how) : [];
  let howProg = null, howPinned = false, howIdx = -1;
  if (how && howSteps.length && !reduce) {
    howProg = document.createElement('div');
    howProg.className = 'how__progress';
    howProg.setAttribute('aria-hidden', 'true');
    howProg.innerHTML = '<span></span>';
    howSteps[0].parentNode.after(howProg);
    how.classList.add('is-stepping');
  }
  function layoutHow() {
    if (!howProg) return;
    how.style.height = '';
    how.classList.remove('is-pinned');
    const natural = howCard.offsetHeight;
    howPinned = natural <= vh - 32;
    if (howPinned) {
      how.classList.add('is-pinned');
      // one viewport for the card itself + ~60vh of scroll per step
      how.style.height = `${Math.round(vh + howSteps.length * vh * 0.6)}px`;
      howSteps.forEach((s) => s.classList.add('is-in'));
    }
  }
  function setHowStep(i, p) {
    howProg.style.setProperty('--how-p', p.toFixed(4));
    if (i === howIdx) return;
    howIdx = i;
    howSteps.forEach((s, k) => { s.classList.toggle('is-active', k === i); s.classList.toggle('is-done', k < i); });
  }
  function tickHow() {
    if (!howProg) return;
    const r = how.getBoundingClientRect();
    if (howPinned) {
      const span = r.height - vh;
      const p = clamp(-r.top / span);
      const n = howSteps.length;
      setHowStep(Math.min(n - 1, Math.floor(p * n * 0.999)), p);
    } else {
      let best = 0, bd = Infinity;
      howSteps.forEach((s, k) => { const b = s.getBoundingClientRect(); const d = Math.abs(b.top + b.height / 2 - vh * 0.5); if (d < bd) { bd = d; best = k; } });
      setHowStep(best, (best + 1) / howSteps.length);
    }
  }
  layoutHow();
  window.addEventListener('load', layoutHow);

  function tick() {
    const y = getScroll();
    updateHeader(y);
    if (reduce) return;

    // hero: slow parallax + settle once the intro is done
    if (heroMedia && root.classList.contains('is-ready')) {
      const p = clamp(y / vh, 0, 1.2);
      heroMedia.style.transform = `translate3d(0, ${p * 14}%, 0) scale(${1 + p * 0.06})`;
    }

    // pinned statement — words fill in as the section scrolls past
    if (about && statementWords.length) {
      const r = about.getBoundingClientRect();
      const p = clamp((vh * 0.55 - r.top) / (r.height - vh * 0.7));
      const n = statementWords.length;
      const lit = p * (n + 2);
      statementWords.forEach((w, i) => {
        const o = clamp(lit - i, 0.15, 1);
        if (w._o !== o) { w.style.opacity = o; w._o = o; }
      });
    }

    // service photos: wipe open left→right and settle from 1.12x
    wipes.forEach((w) => {
      const r = w.el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) { if (!w.init) return; }
      // desktop: tied to the whole pass through the viewport; mobile: finish by the time
      // the photo's top reaches ~30% of the (short) viewport so it never sits half-wiped
      const target = window.innerWidth < 768
        ? clamp((vh - r.top) / (vh * 0.7))
        : clamp(clamp((vh - r.top) / (vh + r.height)) / 0.72);
      w.cur = w.init ? lerp(w.cur, target, 0.12) : target;
      w.init = true;
      const hide = (1 - w.cur) * 100;
      w.mask.style.clipPath = `inset(0 ${hide.toFixed(2)}% 0 0)`;
      w.img.style.transform = `scale(${(1 + 0.12 * (1 - w.cur)).toFixed(4)})`;
    });

    tickHow();

    // footer: content drifts up from behind the page, wordmark rises out of its mask
    if (footer && footerInner) {
      const r = footer.getBoundingClientRect();
      const p = clamp((vh - r.top) / Math.min(r.height, vh));
      footerCur = lerp(footerCur, p, 0.14);
      footerInner.style.transform = `translate3d(0, ${(-(1 - footerCur) * 100).toFixed(2)}px, 0)`;
      if (footerWord) {
        const mr = footerWord.parentNode.getBoundingClientRect();
        const q = clamp((vh - mr.top) / (mr.height + vh * 0.25));
        wordCur = lerp(wordCur, q, 0.14);
        footerWord.style.transform = `translate3d(0, ${((1 - wordCur) * 85).toFixed(2)}%, 0)`;
      }
    }
  }

  function raf(t) {
    if (lenis) lenis.raf(t);
    tick();
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  window.addEventListener('resize', () => {
    const vhChanged = Math.abs(window.innerHeight - vh) > 120;
    vh = window.innerHeight;
    if (window.innerWidth !== vw) { vw = window.innerWidth; if (vw > 1023) closeMobileMenu(); layoutHow(); }
    else if (vhChanged) layoutHow();
  });

  // expose for page-specific scripts
  window.Westgate = { lenis, $, $$, clamp, lerp, splitNode, closeMobileMenu, closeMega };
})();
