/* Inspiration article — extras on top of js/main.js:
   reading progress bar, sticky aside offset, "In this story" scroll-spy, share link */
(function () {
  'use strict';
  const W = window.Westgate || {};
  const $ = W.$ || ((s, c = document) => c.querySelector(s));
  const $$ = W.$$ || ((s, c = document) => Array.from(c.querySelectorAll(s)));
  const clamp = W.clamp || ((v, a = 0, b = 1) => Math.min(b, Math.max(a, v)));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Replay the page-top letter rise (main.js shows it instantly when there's no hero card)
  if (!reduce) {
    const intro = $$('[data-hero-split], [data-hero-reveal]');
    intro.forEach((el) => el.classList.remove('is-in'));
    requestAnimationFrame(() => requestAnimationFrame(() => intro.forEach((el) => el.classList.add('is-in'))));
  }

  // Facebook share URL for this page
  $$('[data-ins-fb]').forEach((a) => { a.href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(location.href); });

  // Sticky aside: sit below the header, or bottom-align if taller than the viewport
  const aside = $('[data-ins-aside]');
  function setSticky() {
    if (!aside) return;
    const top = Math.min(112, window.innerHeight - aside.offsetHeight - 24);
    aside.style.setProperty('--ins-sticky', top + 'px');
  }
  setSticky();
  window.addEventListener('resize', setSticky);
  window.addEventListener('load', setSticky);

  // Reading progress + scroll-spy
  const bar = $('[data-ins-progress]');
  const article = $('.ins-article');
  const links = $$('[data-ins-toc]');
  const targets = links.map((a) => document.getElementById(a.getAttribute('href').slice(1)));
  let lastP = -1, lastI = -2;
  function tick() {
    if (article && bar) {
      const r = article.getBoundingClientRect();
      const p = clamp((window.innerHeight * 0.35 - r.top) / (r.height - window.innerHeight * 0.35));
      if (Math.abs(p - lastP) > 0.0005) { bar.style.transform = `scaleX(${p.toFixed(4)})`; lastP = p; }
    }
    if (links.length) {
      let i = -1;
      targets.forEach((t, k) => { if (t && t.getBoundingClientRect().top < window.innerHeight * 0.4) i = k; });
      i = Math.max(0, i);
      if (i !== lastI) { links.forEach((a, k) => a.classList.toggle('is-current', k === i)); lastI = i; }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
