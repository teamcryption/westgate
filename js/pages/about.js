/* About page — page-hero intro + parallax (uses window.Westgate from main.js) */
(function () {
  'use strict';
  const W = window.Westgate;
  if (!W) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = W.$('[data-page-hero]');
  if (!hero) return;

  // banner opens from an inset and the photo settles, in step with the headline letter rise
  requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('is-shown')));

  // gentle parallax on the hero photo while it is on screen
  const media = W.$('[data-page-hero-media]', hero);
  if (!media || reduce) return;
  let cur = 0;
  function frame() {
    const y = W.lenis ? W.lenis.scroll : window.scrollY;
    const h = hero.offsetHeight || 1;
    if (y < h * 1.2) {
      const p = W.clamp(y / h, 0, 1.2);
      cur = W.lerp(cur, p, 0.2);
      media.style.transform = `translate3d(0, ${(cur * 10).toFixed(3)}%, 0)`;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
