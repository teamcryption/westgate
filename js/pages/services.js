/* Services page — page-hero intro + parallax, FAQ accordion (uses window.Westgate from main.js) */
(function () {
  'use strict';
  const W = window.Westgate;
  if (!W) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- page hero ---------- */
  const hero = W.$('[data-page-hero]');
  if (hero) {
    requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('is-shown')));
    const media = W.$('[data-page-hero-media]', hero);
    if (media && !reduce) {
      let cur = 0;
      const frame = () => {
        const y = W.lenis ? W.lenis.scroll : window.scrollY;
        const h = hero.offsetHeight || 1;
        if (y < h * 1.2) {
          cur = W.lerp(cur, W.clamp(y / h, 0, 1.2), 0.2);
          media.style.transform = `translate3d(0, ${(cur * 10).toFixed(3)}%, 0)`;
        }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }
  }

  /* ---------- FAQ accordion (one open at a time) ---------- */
  const list = W.$('[data-faq]');
  if (list) {
    const items = W.$$('.sv-faq__item', list);
    const setOpen = (item, open) => {
      item.classList.toggle('is-open', open);
      W.$('.sv-faq__q', item).setAttribute('aria-expanded', String(open));
    };
    items.forEach((item) => {
      const btn = W.$('.sv-faq__q', item);
      btn.addEventListener('click', () => {
        const open = !item.classList.contains('is-open');
        items.forEach((other) => { if (other !== item) setOpen(other, false); });
        setOpen(item, open);
      });
      // arrow-key navigation between questions
      btn.addEventListener('keydown', (e) => {
        const i = items.indexOf(item);
        let j = null;
        if (e.key === 'ArrowDown') j = (i + 1) % items.length;
        else if (e.key === 'ArrowUp') j = (i - 1 + items.length) % items.length;
        else if (e.key === 'Home') j = 0;
        else if (e.key === 'End') j = items.length - 1;
        if (j === null) return;
        e.preventDefault();
        W.$('.sv-faq__q', items[j]).focus();
      });
    });
  }
})();
