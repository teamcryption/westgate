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
    // overlays that scroll on their own (mobile menu, product modal) are never driven by Lenis
    lenis = new window.Lenis({
      lerp: 0.1, smoothWheel: true, wheelMultiplier: 1,
      prevent: (node) => node.id === 'mobileMenu' || (node.classList && node.classList.contains('pdp-modal__panel')),
    });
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
    loadImages(mega);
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
    loadImages(mobileMenu);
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

  /* ---------------- deferred images ----------------
     Images that start hidden (mega menu, mobile menu, Instagram feed) carry data-src instead of src,
     so they cost nothing on first load and are fetched only when they are about to be seen. */
  function loadImages(scope) {
    if (!scope) return;
    $$('img[data-src]', scope).forEach((img) => { img.src = img.dataset.src; img.removeAttribute('data-src'); });
  }
  const whenIdle = (fn) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 4000 }) : setTimeout(fn, 2500));
  // desktop: warm the mega-menu thumbnails once the page has finished loading, so hover feels instant
  if (mega && window.matchMedia('(hover: hover) and (min-width: 1024px)').matches) {
    const warm = () => whenIdle(() => loadImages(mega));
    document.readyState === 'complete' ? warm() : window.addEventListener('load', warm, { once: true });
  }

  /* ---------------- Instagram feed carousel (endless loop) ----------------
     The newest post starts in the centre, highlighted. Posts are cloned on both sides so the
     carousel never reaches an end: after each move it silently jumps back to the middle copy.
     If /api/instagram returns live posts (Vercel function, needs INSTAGRAM_ACCESS_TOKEN),
     they replace the built-in posts. */
  const feed = $('[data-feed]');
  if (feed) initFeed(feed);

  function initFeed(feed) {
    const track = $('[data-feed-track]', feed);
    const dotsWrap = $('[data-feed-dots]');
    const prev = $('[data-feed-prev]');
    const next = $('[data-feed-next]');
    let items = [], dots = [], N = 0, index = 0, m = null;
    let dragX = null, dragDelta = 0, moved = false, autoTimer, settleTimer, visible = false, near = false;

    const PRODUCTS = [
      // [name, page slug, code] — longest names first so 'Light Natural Oak' wins over 'Oak' matches
      ['Light Natural Oak', 'light-natural-oak', '8020S-2'], ['Light Ash Oak', 'light-ash-oak', 'YC004'], ['Light Oak', 'light-oak', '8066-1'],
      ['Brown Oak', 'brown-oak', '8001-36'], ['Honey Oak', 'honey-oak', '8006-8'], ['Classic Oak', 'classic-oak', '8021S-1'],
      ['Silver Oak', 'silver-oak', '8063-1'], ['Summer Gum', 'summer-gum', '8067-1'], ['Spotted Gum', 'spotted-gum', '8020-10'], ['Maple', 'maple', '8409'],
    ];

    function cloneOf(p) {
      const c = p.cloneNode(true);
      c.dataset.clone = '1';
      c.setAttribute('aria-hidden', 'true');
      $$('a, button', c).forEach((el) => { el.tabIndex = -1; });
      return c;
    }

    function build() {
      $$('.post[data-clone]', track).forEach((p) => p.remove());
      const originals = $$('.post', track);
      originals.forEach((p) => p.classList.remove('is-active'));
      N = originals.length;
      if (!N) return;
      track.prepend(...originals.map(cloneOf));
      track.append(...originals.map(cloneOf));
      items = $$('.post', track);
      if (dotsWrap) {
        dotsWrap.innerHTML = '';
        dots = originals.map((_, i) => {
          const d = document.createElement('button');
          d.type = 'button';
          d.setAttribute('aria-label', `Show post ${i + 1}`);
          d.addEventListener('click', () => jumpTo(i));
          dotsWrap.appendChild(d);
          return d;
        });
      }
      index = N; // the first real post = the newest
      measure();
      render(false);
      if (near) loadImages(track);
    }

    // read the CSS widths once (not the animating ones); refreshed on resize
    function measure() {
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
      m = { w, wa, gap, fw: feed.clientWidth };
    }
    const offsetFor = (i, extra = 0) => m.fw / 2 - (i * (m.w + m.gap) + m.wa / 2) + extra;

    function render(animate = true) {
      const real = ((index - N) % N + N) % N;
      items.forEach((p, i) => p.classList.toggle('is-active', i === index));
      dots.forEach((d, i) => { d.classList.toggle('is-active', i === real); d.setAttribute('aria-current', i === real ? 'true' : 'false'); });
      track.classList.toggle('is-anim', animate);
      track.style.transform = `translate3d(${offsetFor(index).toFixed(1)}px,0,0)`;
    }
    // jump (without animation) to the same post in the middle copy
    function settle() {
      clearTimeout(settleTimer);
      if (index >= N && index < 2 * N) return;
      index = ((index - N) % N + N) % N + N;
      track.classList.add('is-jump');
      render(false);
      void track.offsetWidth;
      track.classList.remove('is-jump');
    }
    function step(d) {
      if (!N || !d) return;
      settle();
      index += clamp(d, -(N - 1), N - 1);
      render(true);
      settleTimer = setTimeout(settle, 850);
      restartAuto();
    }
    function jumpTo(real) { settle(); step(real + N - index); }

    prev && prev.addEventListener('click', () => step(-1));
    next && next.addEventListener('click', () => step(1));

    // drag / swipe
    feed.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || !N) return;
      settle();
      dragX = e.clientX; dragDelta = 0; moved = false;
      track.classList.remove('is-anim');
      feed.classList.add('is-dragging');
    });
    window.addEventListener('pointermove', (e) => {
      if (dragX === null) return;
      dragDelta = e.clientX - dragX;
      if (Math.abs(dragDelta) > 6) moved = true;
      track.style.transform = `translate3d(${offsetFor(index, dragDelta).toFixed(1)}px,0,0)`;
    }, { passive: true });
    const endDrag = () => {
      if (dragX === null) return;
      feed.classList.remove('is-dragging');
      dragX = null;
      if (Math.abs(dragDelta) > 40) step(-Math.sign(dragDelta) * Math.max(1, Math.round(Math.abs(dragDelta) / (m.w + m.gap))));
      else { render(true); restartAuto(); }
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    feed.addEventListener('click', (e) => {
      if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; return; }
      const post = e.target.closest('.post');
      if (post && !post.classList.contains('is-active') && !e.target.closest('.chip')) {
        e.preventDefault();
        step(items.indexOf(post) - index);
      }
    }, true);
    feed.addEventListener('dragstart', (e) => e.preventDefault());

    // autoplay while visible: one post after another, forever
    function restartAuto() {
      clearInterval(autoTimer);
      if (reduce) return;
      autoTimer = setInterval(() => {
        if (!visible || document.hidden || feed.matches(':hover') || dragX !== null) return;
        step(1);
      }, 4500);
    }

    // live Instagram posts (only when the section is close, so it never slows the first load)
    let fetched = false;
    function fetchLive() {
      if (fetched || !window.fetch) return;
      fetched = true;
      fetch('/api/instagram', { headers: { Accept: 'application/json' } })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          const posts = data && Array.isArray(data.posts) ? data.posts.filter((p) => p.image) : [];
          if (posts.length < 3) return;
          track.replaceChildren(...posts.slice(0, 12).map(livePost));
          build();
        })
        .catch(() => {});
    }
    function el(tag, cls, attrs) {
      const n = document.createElement(tag);
      if (cls) n.className = cls;
      if (attrs) Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
      return n;
    }
    function livePost(p) {
      const caption = (p.caption || '').replace(/\s+/g, ' ').trim();
      const short = caption.length > 70 ? `${caption.slice(0, 67).replace(/\s+\S*$/, '')}…` : caption;
      const product = PRODUCTS.find(([name]) => caption.toLowerCase().includes(name.toLowerCase()));
      const art = el('article', 'post');
      const media = el('a', 'post__media', { href: p.permalink, target: '_blank', rel: 'noopener', 'aria-label': 'Open this post on Instagram' });
      media.appendChild(el('img', '', { 'data-src': p.image, alt: short || 'Instagram post by @westgatefloors', decoding: 'async' }));
      const handle = el('span', 'post__handle');
      handle.append(el('img', '', { src: '/assets/icon-instagram-sm.svg', alt: '' }), 'westgatefloors');
      const type = el('span', 'post__type');
      const isVideo = p.type === 'VIDEO';
      const isAlbum = p.type === 'CAROUSEL_ALBUM';
      type.appendChild(el('img', isAlbum ? 'is-16' : '', { src: isVideo ? '/assets/icon-play.svg' : '/assets/icon-layers-white.svg', alt: isVideo ? 'Video post' : isAlbum ? 'Carousel post' : 'Photo post' }));
      const cap = el('p', 'post__caption');
      cap.textContent = short;
      media.append(handle, type, cap);
      if (isVideo) { const s = el('span', 'post__sound'); s.appendChild(el('img', '', { src: '/assets/icon-volume.svg', alt: '' })); media.appendChild(s); }
      const chip = el('a', 'chip', product ? { href: `/products/${product[1]}` } : { href: p.permalink, target: '_blank', rel: 'noopener' });
      chip.appendChild(el('img', '', product ? { 'data-src': `/assets/products/${product[1]}-swatch.webp`, alt: '' } : { src: '/assets/icon-instagram-btn.svg', alt: '', style: 'object-fit:contain;padding:10px;background:var(--bg-inverse)' }));
      const text = el('span', 'chip__text');
      const t1 = el('span', 't-strong'); t1.textContent = product ? product[0] : 'View on Instagram';
      const t2 = el('span', 't-caption'); t2.textContent = product ? `${product[2] ? `${product[2]} · ` : ''}Shop this floor` : '@westgatefloors';
      text.append(t1, t2);
      chip.append(text, el('i', 'ico ico--18 ico-arrow-ur'));
      art.append(media, chip);
      return art;
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(feed);
      const nearIO = new IntersectionObserver((en) => {
        if (!en[0].isIntersecting) return;
        near = true;
        loadImages(track);
        fetchLive();
        nearIO.disconnect();
      }, { rootMargin: '800px 0px' });
      nearIO.observe(feed);
    } else {
      near = visible = true;
      fetchLive();
    }
    build();
    restartAuto();
    window.addEventListener('resize', () => { if (!N) return; measure(); render(false); });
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

  /* ---------------- quote form → email ----------------
     Requests are delivered to the Westgate inbox through FormSubmit (no server needed).
     The very first request sends an "Activate form" email to that inbox — click it once.
     If sending fails, the visitor gets a ready-to-send email instead, so no lead is lost. */
  const QUOTE_TO = 'westgatefloorsvic@gmail.com';
  const QUOTE_ENDPOINT = `https://formsubmit.co/ajax/${QUOTE_TO}`;
  const LABELS = { name: 'Name', phone: 'Phone', email: 'Email', suburb: 'Suburb', type: 'Flooring type', role: 'I am a', service: 'Service',
    product: 'Product', area: 'Approx. area (m²)', length: 'Length (m)', width: 'Width (m)', details: 'Project details', samples: 'Send samples' };

  function quoteData(form) {
    const out = {};
    new FormData(form).forEach((v, k) => { if (!k.startsWith('_') && String(v).trim()) out[LABELS[k] || k] = k === 'samples' ? 'Yes' : String(v).trim(); });
    return out;
  }
  function mailtoFor(data) {
    const body = Object.entries(data).map(([k, v]) => `${k}: ${v}`).join('\n');
    return `mailto:${QUOTE_TO}?subject=${encodeURIComponent('Quote request — Westgate Floors website')}&body=${encodeURIComponent(body)}`;
  }

  $$('[data-quote-form]').forEach((form) => {
    const btn = $('[type="submit"]', form);
    const err = $('.form-error', form);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      form.classList.remove('is-sent', 'is-failed');
      let ok = true;
      $$('[required]', form).forEach((input) => {
        const bad = !input.value.trim();
        input.closest('.field').classList.toggle('is-invalid', bad);
        if (bad && ok) { input.focus(); ok = false; }
      });
      if (!ok || form.classList.contains('is-sending')) return;
      const honey = form.querySelector('[name="_honey"]');
      if (honey && honey.value) return; // bot
      const data = quoteData(form);
      const payload = Object.assign({}, data, {
        _subject: `New quote request — ${data.Name || 'website'}${data.Suburb ? ` (${data.Suburb})` : ''}`,
        _template: 'table', _captcha: 'false', Page: location.href.split('#')[0],
      });
      if (data.Email) payload._replyto = data.Email;
      form.classList.add('is-sending');
      if (btn) btn.disabled = true;
      fetch(QUOTE_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) })
        .then((r) => r.json().then((j) => r.ok && String(j.success) === 'true'))
        .catch(() => false)
        .then((sent) => {
          form.classList.remove('is-sending');
          if (btn) btn.disabled = false;
          if (sent) { form.classList.add('is-sent'); form.reset(); return; }
          form.classList.add('is-failed');
          const link = err && $('a', err);
          if (link) link.href = mailtoFor(data);
        });
    });
    form.addEventListener('input', (e) => {
      const f = e.target.closest('.field');
      if (f && e.target.value.trim()) f.classList.remove('is-invalid');
    });
  });

  /* ---------------- scroll-linked effects ---------------- */
  const heroMedia = $('[data-hero-media] img');
  const wipes = $$('[data-wipe]').map((el) => ({ el, mask: $('.service-row__mask', el), img: $('img', el), cur: 0, init: false, near: false }));
  const footer = $('[data-footer]');
  const footerInner = $('[data-footer-inner]');
  const footerWord = $('[data-footer-word]');
  let footerCur = 0, wordCur = 0, footerNear = false;
  // only measure elements that are on (or close to) the screen
  let dirty = true;
  if ('IntersectionObserver' in window) {
    const nearIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        const w = wipes.find((x) => x.el === e.target);
        if (w) w.near = e.isIntersecting; else footerNear = e.isIntersecting;
      });
      dirty = true;
    }, { rootMargin: '200px 0px' });
    wipes.forEach((w) => nearIO.observe(w.el));
    footer && nearIO.observe(footer);
  } else {
    wipes.forEach((w) => { w.near = true; });
    footerNear = true;
  }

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

    // hero: slow parallax + settle once the intro is done (only while it is on screen)
    if (heroMedia && root.classList.contains('is-ready') && y < vh * 1.4) {
      const p = clamp(y / vh, 0, 1.2);
      heroMedia.style.transform = `translate3d(0, ${p * 14}%, 0) scale(${1 + p * 0.06})`;
    }

    // service photos: wipe open left→right and settle from 1.12x
    wipes.forEach((w) => {
      if (!w.near) return;
      const r = w.el.getBoundingClientRect();
      // desktop: tied to the whole pass through the viewport; mobile: finish by the time
      // the photo's top reaches ~30% of the (short) viewport so it never sits half-wiped
      const target = window.innerWidth < 768
        ? clamp((vh - r.top) / (vh * 0.7))
        : clamp(clamp((vh - r.top) / (vh + r.height)) / 0.72);
      w.cur = w.init ? lerp(w.cur, target, 0.12) : target;
      if (Math.abs(w.cur - target) > 0.0005) dirty = true; else w.cur = target;
      w.init = true;
      const hide = (1 - w.cur) * 100;
      w.mask.style.clipPath = `inset(0 ${hide.toFixed(2)}% 0 0)`;
      w.img.style.transform = `scale(${(1 + 0.12 * (1 - w.cur)).toFixed(4)})`;
    });

    tickHow();

    // footer: content drifts up from behind the page, wordmark rises out of its mask
    if (footer && footerInner && footerNear) {
      const r = footer.getBoundingClientRect();
      const p = clamp((vh - r.top) / Math.min(r.height, vh));
      footerCur = lerp(footerCur, p, 0.14);
      if (Math.abs(footerCur - p) > 0.0005) dirty = true;
      footerInner.style.transform = `translate3d(0, ${(-(1 - footerCur) * 100).toFixed(2)}px, 0)`;
      if (footerWord) {
        const mr = footerWord.parentNode.getBoundingClientRect();
        const q = clamp((vh - mr.top) / (mr.height + vh * 0.25));
        wordCur = lerp(wordCur, q, 0.14);
        if (Math.abs(wordCur - q) > 0.0005) dirty = true;
        footerWord.style.transform = `translate3d(0, ${((1 - wordCur) * 85).toFixed(2)}%, 0)`;
      }
    }
  }

  // the loop only does layout work when the page actually scrolled or an effect is still easing,
  // so an idle page costs (almost) nothing — important on low-end phones
  let lastTickY = -1;
  function raf(t) {
    if (lenis) lenis.raf(t);
    const y = getScroll();
    if (dirty || y !== lastTickY) {
      lastTickY = y;
      dirty = false;
      tick();
    }
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
  window.addEventListener('load', () => { dirty = true; });

  window.addEventListener('resize', () => {
    const vhChanged = Math.abs(window.innerHeight - vh) > 120;
    vh = window.innerHeight;
    dirty = true;
    if (window.innerWidth !== vw) { vw = window.innerWidth; if (vw > 1023) closeMobileMenu(); layoutHow(); }
    else if (vhChanged) layoutHow();
  });

  // expose for page-specific scripts
  window.Westgate = { lenis, $, $$, clamp, lerp, splitNode, closeMobileMenu, closeMega };
})();
