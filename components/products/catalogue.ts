/** Catalogue filter / sort state (pure — shared by the toolbar and the grid). */
import type { Product } from '@/lib/products';

export type SortKey = 'featured' | 'az' | 'za' | 'thin' | 'thick';
export type ViewKey = 'grid' | 'list';
export type FilterKey = 'thick' | 'tone';
export type CatalogueState = { thick: string; tone: string; sort: SortKey; view: ViewKey };

export const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
  { value: 'featured', label: 'Featured' },
  { value: 'az', label: 'Name A–Z' },
  { value: 'za', label: 'Name Z–A' },
  { value: 'thin', label: 'Thickness: 7mm first' },
  { value: 'thick', label: 'Thickness: 8mm first' },
];

export type CatalogueAction =
  | { type: 'all' }
  | { type: 'toggle'; key: FilterKey; value: string }
  | { type: 'set'; key: FilterKey; value: string }
  | { type: 'sort'; sort: SortKey }
  | { type: 'view'; view: ViewKey };

export const INITIAL_STATE: CatalogueState = { thick: '', tone: '', sort: 'featured', view: 'grid' };

export function catalogueReducer(state: CatalogueState, action: CatalogueAction): CatalogueState {
  switch (action.type) {
    case 'all': return { ...state, thick: '', tone: '' };
    case 'toggle': return { ...state, [action.key]: state[action.key] === action.value ? '' : action.value };
    case 'set': return { ...state, [action.key]: action.value };
    case 'sort': return state.sort === action.sort ? state : { ...state, sort: action.sort };
    case 'view': return state.view === action.view ? state : { ...state, view: action.view };
  }
}

const matches = (p: Product, s: CatalogueState) =>
  (!s.thick || p.thick.map(String).includes(s.thick)) && (!s.tone || p.tone === s.tone);

const COMPARE: Record<SortKey, (a: Product, b: Product) => number> = {
  featured: (a, b) => a.order - b.order,
  az: (a, b) => a.name.localeCompare(b.name),
  za: (a, b) => b.name.localeCompare(a.name),
  thin: (a, b) => Math.min(...a.thick) - Math.min(...b.thick) || a.order - b.order,
  thick: (a, b) => Math.max(...b.thick) - Math.max(...a.thick) || a.order - b.order,
};

/** Slugs of the products to show, in display order. */
export const visibleSlugs = (products: Product[], s: CatalogueState) =>
  products.filter((p) => matches(p, s)).sort(COMPARE[s.sort]).map((p) => p.slug);
