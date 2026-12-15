'use client';

/**
 * Catalogue toolbar: quick filter chips, the filter popover (thickness / tone), sort select
 * and the grid / list toggle. Stateless — it reads the catalogue state and dispatches actions.
 */
import { useEffect, useRef, useState, type Dispatch } from 'react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { PRODUCTS } from '@/lib/products';
import { cx, vars } from '@/lib/utils';
import { SORT_OPTIONS, type CatalogueAction, type CatalogueState, type FilterKey, type SortKey } from './catalogue';

type Chip = { key: FilterKey; value: string; label: string };

const countThick = (t: number) => PRODUCTS.filter((p) => p.thick.some((x) => x === t)).length;
const QUICK_CHIPS: Chip[] = [
  { key: 'thick', value: '7', label: `7mm (${countThick(7)})` },
  { key: 'thick', value: '9', label: `9mm (${countThick(9)})` },
  { key: 'tone', value: 'oak', label: 'Oak tones' },
  { key: 'tone', value: 'gum', label: 'Gum tones' },
  { key: 'tone', value: 'maple', label: 'Maple' },
];
const PANEL_GROUPS: Array<{ title: string; options: Chip[] }> = [
  {
    title: 'Thickness',
    options: [
      { key: 'thick', value: '', label: 'Any' },
      { key: 'thick', value: '7', label: '7mm' },
      { key: 'thick', value: '9', label: '9mm' },
    ],
  },
  {
    title: 'Tone',
    options: [
      { key: 'tone', value: '', label: 'Any' },
      { key: 'tone', value: 'oak', label: 'Oak tones' },
      { key: 'tone', value: 'gum', label: 'Gum tones' },
      { key: 'tone', value: 'maple', label: 'Maple' },
    ],
  },
];

type CatalogueFiltersProps = {
  state: CatalogueState;
  dispatch: Dispatch<CatalogueAction>;
  /** "21 products" — reflects the grid once it has been re-ordered */
  countLabel: string;
};

export function CatalogueFilters({ state, dispatch, countLabel }: CatalogueFiltersProps) {
  const [panelOpen, setPanelOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const firstOptRef = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const restoreFocus = useRef(false);

  const closePanel = (restore: boolean) => { restoreFocus.current = restore; setPanelOpen(false); };
  const togglePanel = (btn: HTMLButtonElement) => {
    if (panelOpen) { closePanel(false); return; }
    opener.current = btn;
    setPanelOpen(true);
  };

  // open: focus the first option; close on outside click / Escape (Escape restores focus to the opener)
  useEffect(() => {
    if (!panelOpen) {
      if (restoreFocus.current) opener.current?.focus({ preventScroll: true });
      restoreFocus.current = false;
      return;
    }
    const timer = window.setTimeout(() => firstOptRef.current?.focus({ preventScroll: true }), 50);
    const onClick = (e: MouseEvent) => {
      const t = e.target as Node;
      if (panelRef.current?.contains(t) || opener.current?.contains(t)) return;
      closePanel(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closePanel(true); };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [panelOpen]);

  const allOn = !state.thick && !state.tone;
  const sortLabel = SORT_OPTIONS.find((o) => o.value === state.sort)?.label;

  const filterButton = (className: string) => (
    <button
      className={cx('cat-filter-btn', className)}
      type="button"
      aria-expanded={panelOpen}
      aria-controls="catPanel"
      onClick={(e) => togglePanel(e.currentTarget)}
    >
      <Icon name="sliders" size={20} />Filter
    </button>
  );

  return (
    <section className="cat-toolbar" aria-label="Filter and sort products" data-cat-toolbar>
      <div className="cat-filters" data-reveal="left">
        {filterButton('only-d')}
        <button className={cx('cat-chip', allOn && 'is-active')} type="button" aria-pressed={allOn} onClick={() => dispatch({ type: 'all' })}>
          All products ({PRODUCTS.length})
        </button>
        {QUICK_CHIPS.map((c) => {
          const on = state[c.key] === c.value;
          return (
            <button key={c.key + c.value} className={cx('cat-chip', on && 'is-active')} type="button" aria-pressed={on} onClick={() => dispatch({ type: 'toggle', key: c.key, value: c.value })}>
              {c.label}
            </button>
          );
        })}
      </div>
      <div className="cat-sort" data-reveal style={vars({ '--d': '.15s' })}>
        <p className="cat-count" aria-live="polite">{countLabel}</p>
        {filterButton('only-m')}
        <label className="cat-select">
          <span><span className="only-d">Sort: </span><span>{sortLabel}</span></span><img src="/assets/icon-chevron-down.svg" alt="" />
          <select aria-label="Sort products" value={state.sort} onChange={(e) => dispatch({ type: 'sort', sort: e.target.value as SortKey })}>
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>
        <div className="cat-view" role="group" aria-label="Layout">
          <button type="button" aria-pressed={state.view === 'grid'} aria-label="Grid view" onClick={() => dispatch({ type: 'view', view: 'grid' })}><Icon name="grid" size={18} /></button>
          <button type="button" aria-pressed={state.view === 'list'} aria-label="List view" onClick={() => dispatch({ type: 'view', view: 'list' })}><Icon name="sliders" size={18} /></button>
        </div>
      </div>

      <div ref={panelRef} className={cx('cat-panel', panelOpen && 'is-open')} id="catPanel" role="dialog" aria-label="Filters">
        {PANEL_GROUPS.map((g, gi) => (
          <div key={g.title} className="cat-panel__group">
            <p>{g.title}</p>
            <div className="cat-panel__opts">
              {g.options.map((o, oi) => {
                const on = state[o.key] === o.value;
                return (
                  <button
                    key={o.value}
                    ref={gi === 0 && oi === 0 ? firstOptRef : undefined}
                    className={cx('cat-chip', on && 'is-active')}
                    type="button"
                    aria-pressed={on}
                    onClick={() => dispatch({ type: 'set', key: o.key, value: o.value })}
                  >
                    {o.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        <div className="cat-panel__foot">
          <button className="cat-panel__reset" type="button" onClick={() => dispatch({ type: 'all' })}>Clear filters</button>
          <Button className="btn--sm" icon={null} onClick={() => closePanel(true)}>Show results</Button>
        </div>
      </div>
    </section>
  );
}
