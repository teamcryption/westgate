/* Product detail — gallery, box calculator and the "Calculate your area" modal / bottom sheet */
(function () {
  'use strict';
  const W = window.Westgate || {};
  const $ = W.$ || ((s, c = document) => c.querySelector(s));
  const $$ = W.$$ || ((s, c = document) => Array.from(c.querySelectorAll(s)));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- gallery (crossfade) ---------------- */
  const stage = $('[data-stage]');
  if (stage) {
    const slides = $$('[data-slide]', stage);
    const thumbs = $$('[data-thumb]');
    const dots = $$('.pdp-dots span', stage);
    const counter = $('[data-counter]');
    let index = 0;
    // slides after the first load on demand (current + both neighbours), not all at once
    const ensure = (k) => {
      const img = slides[(k + slides.length) % slides.length].querySelector('img[data-src]');
      if (img) { img.src = img.dataset.src; img.removeAttribute('data-src'); }
    };
    const go = (i) => {
      index = (i + slides.length) % slides.length;
      ensure(index); ensure(index + 1); ensure(index - 1);
      slides.forEach((s, k) => s.classList.toggle('is-active', k === index));
      thumbs.forEach((t, k) => { t.classList.toggle('is-active', k === index); t.setAttribute('aria-selected', String(k === index)); });
      dots.forEach((d, k) => d.classList.toggle('is-active', k === index));
      if (counter) counter.textContent = `${index + 1} / ${slides.length}`;
    };
    thumbs.forEach((t, k) => t.addEventListener('click', () => go(k)));
    $('[data-prev]', stage).addEventListener('click', () => go(index - 1));
    $('[data-next]', stage).addEventListener('click', () => go(index + 1));
    stage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') go(index - 1);
      if (e.key === 'ArrowRight') go(index + 1);
    });
    // swipe
    let sx = null;
    stage.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') sx = e.clientX; });
    stage.addEventListener('pointerup', (e) => {
      if (sx === null) return;
      const dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
    });
    stage.addEventListener('pointercancel', () => { sx = null; });
    // warm the next photo once the page has loaded
    const warm = () => setTimeout(() => { ensure(1); ensure(-1); }, 1200);
    document.readyState === 'complete' ? warm() : window.addEventListener('load', warm, { once: true });
  }

  /* ---------------- box calculator ---------------- */
  const BOX_M2 = 2.415;      // coverage per box (design: 7 planks · 2.415 m²)
  const PLANKS_PER_BOX = 7;
  const WASTAGE = 0.10;
  const areaInput = $('[data-area]');
  const wastage = $('[data-wastage]');
  const outBoxes = $('[data-out-boxes]');
  const outPlanks = $('[data-out-planks]');
  const outCov = $('[data-out-cov]');
  const num = (v) => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) && n > 0 ? n : 0; };
  const fmt = (n) => n.toFixed(2);

  function setOut(el, text) {
    if (el.textContent === text) return;
    el.textContent = text;
    if (!reduce) { el.classList.remove('is-bump'); void el.offsetWidth; el.classList.add('is-bump'); }
  }
  function recalc() {
    const area = num(areaInput.value);
    if (!area) { setOut(outBoxes, '—'); setOut(outPlanks, '—'); setOut(outCov, '—'); return; }
    const need = area * (wastage.checked ? 1 + WASTAGE : 1);
    const boxes = Math.ceil(need / BOX_M2 - 1e-9);
    setOut(outBoxes, String(boxes));
    setOut(outPlanks, String(boxes * PLANKS_PER_BOX));
    setOut(outCov, `${fmt(boxes * BOX_M2)} m²`);
  }
  if (areaInput) {
    areaInput.addEventListener('input', recalc);
    wastage.addEventListener('change', recalc);
    recalc();
  }

  // collapse / expand the calculator card
  const card = $('[data-calc-card]');
  const cardToggle = $('[data-calc-toggle]');
  cardToggle && cardToggle.addEventListener('click', () => {
    const open = !card.classList.contains('is-open');
    card.classList.toggle('is-open', open);
    cardToggle.setAttribute('aria-expanded', String(open));
  });

  /* ---------------- area calculator modal / sheet ---------------- */
  const modal = $('[data-calc]');
  if (!modal) return;
  const panel = $('[data-calc-panel]', modal);
  const list = $('[data-rooms]', modal);
  const tpl = $('#roomTpl');
  const totalEl = $('[data-total]', modal);
  const totalNote = $('[data-total-note]', modal);
  const useBtn = $('[data-calc-use]', modal);
  const useLabels = $$('[data-use-label]', modal);
  const main = $('main');
  let lastFocus = null;
  let total = 0;
  const mobile = () => window.matchMedia('(max-width: 767px)').matches;

  function addRoom(name = '', len = '', wid = '', animate = false) {
    const row = tpl.content.firstElementChild.cloneNode(true);
    const [n, l, w] = $$('input', row);
    n.value = name; l.value = len; w.value = wid;
    if (mobile()) { l.placeholder = 'Length (m)'; w.placeholder = 'Width (m)'; }
    $('.pdp-room__rm', row).addEventListener('click', () => removeRoom(row));
    list.appendChild(row);
    if (animate && !reduce) {
      row.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    }
    update();
    return row;
  }
  function removeRoom(row) {
    const next = row.nextElementSibling || row.previousElementSibling;
    const done = () => {
      row.remove();
      if (!list.children.length) addRoom();
      update();
      const f = next && next.isConnected ? $('input', next) : $('input', list);
      f && f.focus();
    };
    if (reduce) return done();
    row.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(16px)' }], { duration: 250, easing: 'ease-in', fill: 'forwards' }).onfinish = done;
  }
  function update() {
    total = 0;
    let measured = 0;
    $$('.pdp-room', list).forEach((row) => {
      const [, l, w] = $$('input', row);
      const a = num(l.value) * num(w.value);
      const out = $('.pdp-room__area', row);
      [l, w].forEach((inp) => inp.setAttribute('aria-invalid', String(inp.value.trim() !== '' && !num(inp.value))));
      out.textContent = a ? `${fmt(a)} m²` : '—';
      out.classList.toggle('is-empty', !a);
      if (a) { total += a; measured++; }
    });
    total = Math.round(total * 100) / 100;
    totalEl.textContent = `${fmt(total)} m²`;
    totalNote.innerHTML = mobile()
      ? `${measured} room${measured === 1 ? '' : 's'} measured`
      : `${measured} room${measured === 1 ? '' : 's'} measured · 10% wastage can be added next`;
    const label = mobile() ? `Use ${fmt(total)} m²` : `Use ${fmt(total)} m² in calculator`;
    useLabels.forEach((s) => { s.textContent = label; });
    useBtn.disabled = !total;
  }
  list.addEventListener('input', update);

  // seed with the rooms shown in the design
  addRoom('Living room', '5.40', '4.20');
  addRoom('Hallway', '3.00', '1.10');
  addRoom('Bedroom 2', '3.20', '');

  const focusables = () => $$('button:not([disabled]), input, [href], [tabindex]:not([tabindex="-1"])', panel).filter((el) => el.offsetParent !== null);

  function open() {
    lastFocus = document.activeElement;
    update();
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    $$('body > *:not(main), main > *:not(#areaCalc)').forEach((el) => { if (!el.hasAttribute('inert') && el.tagName !== 'SCRIPT') { el.setAttribute('inert', ''); el.dataset.calcInert = '1'; } });
    W.lenis ? W.lenis.stop() : (document.body.style.overflow = 'hidden');
    panel.scrollTop = 0;
    const firstEmpty = $$('input', list).find((i) => !i.value.trim());
    setTimeout(() => (firstEmpty || $('input', list)).focus({ preventScroll: true }), reduce ? 0 : 120);
  }
  function close() {
    if (!modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    $$('[data-calc-inert]').forEach((el) => { el.removeAttribute('inert'); delete el.dataset.calcInert; });
    W.lenis ? W.lenis.start() : (document.body.style.overflow = '');
    const back = lastFocus && lastFocus !== document.body && lastFocus.isConnected ? lastFocus : $('[data-calc-open]');
    back && back.focus({ preventScroll: true });
  }
  $$('[data-calc-open]').forEach((b) => b.addEventListener('click', open));
  $$('[data-calc-close]', modal).forEach((b) => b.addEventListener('click', close));
  $('[data-add-room]', modal).addEventListener('click', () => {
    const row = addRoom('', '', '', true);
    $('input', row).focus();
  });
  useBtn.addEventListener('click', () => {
    if (!total) return;
    areaInput.value = fmt(total);
    recalc();
    close();
    areaInput.closest('.pdp-input').animate([{ boxShadow: '0 0 0 6px rgba(153,88,46,.25)' }, { boxShadow: '0 0 0 0 rgba(153,88,46,0)' }], { duration: 900, easing: 'ease-out' });
  });
  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('is-open')) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Enter' && e.target.matches('.pdp-room input')) { e.preventDefault(); const f = focusables(); const i = f.indexOf(e.target); f[i + 1] && f[i + 1].focus(); return; }
    if (e.key !== 'Tab') return;
    const f = focusables();
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  // drag the sheet's grab handle down to dismiss (mobile)
  const grab = $('.pdp-modal__grab', panel);
  let gy = null;
  panel.addEventListener('pointerdown', (e) => { if (mobile() && (e.target === grab || (panel.scrollTop === 0 && e.target.closest('.pdp-modal__head') && !e.target.closest('button')))) { gy = e.clientY; panel.style.transition = 'none'; } });
  window.addEventListener('pointermove', (e) => { if (gy !== null) panel.style.transform = `translateY(${Math.max(0, e.clientY - gy)}px)`; });
  window.addEventListener('pointerup', (e) => {
    if (gy === null) return;
    const dy = e.clientY - gy; gy = null;
    panel.style.transition = ''; panel.style.transform = '';
    if (dy > 90) close();
  });
})();
