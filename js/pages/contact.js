/* Contact page — extras on top of js/main.js */
(function () {
  'use strict';
  const W = window.Westgate || {};
  const $ = W.$ || ((s, c = document) => c.querySelector(s));
  const $$ = W.$$ || ((s, c = document) => Array.from(c.querySelectorAll(s)));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Replay the page-top letter rise (main.js shows it instantly when there's no hero card)
  if (!reduce) {
    const intro = $$('[data-hero-split], [data-hero-reveal]');
    intro.forEach((el) => el.classList.remove('is-in'));
    requestAnimationFrame(() => requestAnimationFrame(() => intro.forEach((el) => el.classList.add('is-in'))));
  }

  const form = $('.ct-form');
  if (!form) return;

  // Pre-select a product passed as ?product=Light%20Natural%20Oak (e.g. from an inspiration story)
  const wanted = new URLSearchParams(location.search).get('product');
  const productSelect = $('[data-ct-product]', form);
  if (wanted && productSelect) {
    const opt = Array.from(productSelect.options).find((o) => o.text.toLowerCase().startsWith(wanted.toLowerCase()));
    if (opt) productSelect.value = opt.value;
  }

  // Shorter textarea placeholder on phones (matches the mobile frame)
  const details = $('[data-ct-placeholder-m]', form);
  if (details) {
    const full = details.placeholder;
    const mq = window.matchMedia('(max-width: 767px)');
    const setPh = () => { details.placeholder = mq.matches ? details.dataset.ctPlaceholderM : full; };
    setPh();
    mq.addEventListener ? mq.addEventListener('change', setPh) : mq.addListener(setPh);
  }

  // Email format check — runs before main.js's required-field handler (capture phase)
  const email = $('[data-ct-email]', form);
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
  form.addEventListener('submit', (e) => {
    form.classList.remove('is-sent');
    if (!email || !email.value.trim() || emailOk(email.value)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    let first = null;
    $$('[required]', form).forEach((input) => {
      const bad = input === email ? true : !input.value.trim();
      input.closest('.field').classList.toggle('is-invalid', bad);
      if (bad && !first) first = input;
    });
    first && first.focus();
  }, true);
  email && email.addEventListener('blur', () => {
    if (email.value.trim() && !emailOk(email.value)) email.closest('.field').classList.add('is-invalid');
  });
})();
