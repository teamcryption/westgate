/* Product catalogue — client-side filter / sort / layout for the product grid */
(function () {
  'use strict';
  const W = window.Westgate || {};
  const $ = W.$ || ((s, c = document) => c.querySelector(s));
  const $$ = W.$$ || ((s, c = document) => Array.from(c.querySelectorAll(s)));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const grid = $('[data-grid]');
  if (!grid) return;
  const cards = $$('.pcard', grid);
  const empty = $('[data-empty]');
  const countLabel = $('[data-count-label]');
  const sortSel = $('[data-sort]');
  const sortLabel = $('[data-sort-label]');
  const panel = $('[data-panel]');
  const toggles = $$('[data-panel-toggle]');
  const state = { thick: '', tone: '', sort: 'featured', view: 'grid' };
  const ease = 'cubic-bezier(0.22, 1, 0.36, 1)';
  let busy = null;

  const matches = (c) =>
    (!state.thick || c.dataset.thick.split(' ').includes(state.thick)) &&
    (!state.tone || c.dataset.tone === state.tone);

  function sorted(list) {
    const by = {
      featured: (a, b) => a.dataset.order - b.dataset.order,
      az: (a, b) => a.dataset.name.localeCompare(b.dataset.name),
      za: (a, b) => b.dataset.name.localeCompare(a.dataset.name),
      thin: (a, b) => Math.min(...a.dataset.thick.split(' ')) - Math.min(...b.dataset.thick.split(' ')) || a.dataset.order - b.dataset.order,
      thick: (a, b) => Math.max(...b.dataset.thick.split(' ')) - Math.max(...a.dataset.thick.split(' ')) || a.dataset.order - b.dataset.order,
    }[state.sort];
    return list.slice().sort(by);
  }

  function syncControls() {
    $$('[data-chip]').forEach((chip) => {
      const [k, v] = chip.dataset.chip.split(':');
      const on = k === 'all' ? !state.thick && !state.tone : state[k] === v;
      chip.classList.toggle('is-active', on);
      chip.setAttribute('aria-pressed', String(on));
    });
    $$('[data-opt]').forEach((opt) => {
      const [k, v] = opt.dataset.opt.split(':');
      const on = state[k] === v;
      opt.classList.toggle('is-active', on);
      opt.setAttribute('aria-pressed', String(on));
    });
    if (sortLabel) sortLabel.textContent = sortSel.options[sortSel.selectedIndex].text;
  }

  // apply the current state: fade the old set out, re-order, rise the new set in
  function apply() {
    syncControls();
    clearTimeout(busy);
    cards.forEach((c) => { c.classList.add('is-in'); c.style.setProperty('--d', '0s'); });
    const visible = sorted(cards.filter(matches));
    const outDur = reduce ? 0 : 220;
    cards.forEach((c) => c.getAnimations().forEach((a) => a.cancel()));
    if (!reduce) grid.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(12px)' }], { duration: outDur, easing: 'ease-in', fill: 'forwards' });
    busy = setTimeout(() => {
      cards.forEach((c) => { c.hidden = !visible.includes(c); });
      visible.forEach((c) => grid.appendChild(c));
      grid.getAnimations().forEach((a) => a.cancel());
      if (!reduce) {
        visible.forEach((c, i) => c.animate(
          [{ opacity: 0, transform: 'translateY(48px) scale(.98)' }, { opacity: 1, transform: 'none' }],
          { duration: 800, delay: Math.min(i, 8) * 70, easing: ease, fill: 'backwards' }));
      }
      const n = visible.length;
      countLabel.textContent = `${n} product${n === 1 ? '' : 's'}`;
      empty.classList.toggle('is-on', n === 0);
      W.lenis && W.lenis.resize && W.lenis.resize();
    }, outDur);
  }

  function set(k, v) {
    if (k === 'all') { state.thick = ''; state.tone = ''; }
    else state[k] = state[k] === v ? '' : v;
    apply();
  }

  $$('[data-chip]').forEach((chip) => chip.addEventListener('click', () => {
    const [k, v] = chip.dataset.chip.split(':');
    set(k, v);
  }));
  $$('[data-opt]').forEach((opt) => opt.addEventListener('click', () => {
    const [k, v] = opt.dataset.opt.split(':');
    state[k] = v;
    apply();
  }));
  $$('[data-reset]').forEach((b) => b.addEventListener('click', () => { state.thick = ''; state.tone = ''; apply(); }));
  sortSel && sortSel.addEventListener('change', () => { state.sort = sortSel.value; apply(); });

  // grid / list view
  $$('[data-view]').forEach((b) => b.addEventListener('click', () => {
    if (state.view === b.dataset.view) return;
    state.view = b.dataset.view;
    $$('[data-view]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    grid.classList.toggle('is-list', state.view === 'list');
    apply();
  }));

  // filter popover
  function openPanel(btn) {
    panel.classList.add('is-open');
    toggles.forEach((t) => t.setAttribute('aria-expanded', 'true'));
    const first = $('[data-opt]', panel);
    first && setTimeout(() => first.focus({ preventScroll: true }), 50);
    panel._opener = btn;
  }
  function closePanel(restore) {
    if (!panel.classList.contains('is-open')) return;
    panel.classList.remove('is-open');
    toggles.forEach((t) => t.setAttribute('aria-expanded', 'false'));
    if (restore && panel._opener) panel._opener.focus({ preventScroll: true });
  }
  toggles.forEach((t) => t.addEventListener('click', (e) => {
    e.stopPropagation();
    panel.classList.contains('is-open') ? closePanel() : openPanel(t);
  }));
  $$('[data-panel-close]').forEach((b) => b.addEventListener('click', () => closePanel(true)));
  document.addEventListener('click', (e) => { if (!panel.contains(e.target)) closePanel(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePanel(true); });

  syncControls();
})();
