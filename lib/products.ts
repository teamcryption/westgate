/**
 * Single source of truth for the hybrid flooring range.
 * The catalogue (/products), every product page (/products/<slug>), the "You may also like"
 * cards and the sitemap all render from this list — add or edit a floor here only.
 */

/** 7mm: 5mm SPC + 2mm IXPE. 9mm: the AM range — its own plank size, box and specs (see NINE_MM below) */
export type Thickness = 7 | 9;
export type Tone = 'oak' | 'gum' | 'maple' | 'grey' | 'natural';

export type ProductPhoto = {
  /** full-size slide, e.g. /assets/products/brown-oak-01.webp */
  src: string;
  /** gallery thumbnail */
  thumb: string;
  alt: string;
};

export type Product = {
  slug: string;
  name: string;
  /** manufacturer product code, e.g. "8001-36" */
  code: string;
  /** available thicknesses, in the order they are listed (first = default) */
  thick: Thickness[];
  tone: Tone;
  /** catalogue "Featured" order */
  order: number;
  /** construction line, e.g. "5mm SPC + 2mm blue IXPE" (card spec + product info table) */
  construction: string;
  /** short line under the product title */
  tagline: string;
  about: { heading: string; body: string };
  /** catalogue / related card */
  card: { image: string; swatch: string; /** swatch shown ≤767px (rendered as <picture>) */ swatchMobile?: string };
  photos: ProductPhoto[];
  /** "You may also like" — slugs, in order */
  related: string[];
  relatedHeading: string;
};

/* ---------- shared product facts (identical for every floor of the same thickness) ---------- */
export type RangeFacts = {
  /** "1500 × 230" — the plank without its thickness */
  dims: string;
  box: { m2: number; planks: number };
  availability: { short: string; desktop: string; mobile: string };
};
const FACTS: Record<Thickness, RangeFacts> = {
  7: {
    dims: '1500 × 230',
    box: { m2: 2.415, planks: 7 },
    availability: {
      short: 'Available to order',
      desktop: 'Available to order — usually ready within 3–5 business days',
      mobile: 'Available to order · ready in 3–5 business days',
    },
  },
  9: {
    dims: '1500 × 228',
    box: { m2: 2.052, planks: 6 },
    availability: {
      short: 'Available to order',
      desktop: 'Available to order — our team will confirm availability and collection',
      mobile: 'Available to order · we’ll confirm availability',
    },
  },
};
export const rangeFacts = (p: Product): RangeFacts => FACTS[p.thick[0]];
/** "1500 × 230 mm" (spec table, calculator) */
export const plankSize = (p: Product) => `${rangeFacts(p).dims} mm`;
export const WASTAGE = 0.1;

const RELATED_WARM = 'More warm timber tones.';
const RELATED_MORE = 'More floors you might love.';

/** Gallery photos: /assets/products/<slug>-NN.webp (+ thumbs/), captioned "<Name> hybrid floor — <caption>". */
const photos = (slug: string, name: string, list: Array<[file: string, caption: string]>): ProductPhoto[] =>
  list.map(([file, caption]) => ({
    src: `/assets/products/${slug}-${file}.webp`,
    thumb: `/assets/products/thumbs/${slug}-${file}.webp`,
    alt: `${name} hybrid floor — ${caption}`,
  }));

/** Rooms 1–4 + a styled room (07) + two close-ups — the same order on every product page. */
const gallery = (slug: string, name: string, rooms: [string, string, string, string], styled: string) =>
  photos(slug, name, [
    ['01', rooms[0]], ['02', rooms[1]], ['03', rooms[2]], ['04', rooms[3]],
    ['07', styled], ['05', 'Close-up Overhead'], ['06', 'Close-up Angled Joint'],
  ]);

const SEVEN_MM: Product[] = [
  {
    slug: 'brown-oak', name: 'Brown Oak', code: '8001-36', thick: [7], tone: 'oak', order: 0,
    construction: '5mm SPC + 2mm blue IXPE',
    tagline: 'Deep, rich brown oak',
    about: {
      heading: 'Rich brown oak with real depth.',
      body: 'Brown Oak brings the depth of a darker timber floor without the upkeep. Its chocolate-brown boards with soft grain variation suit classic and modern interiors alike, and the high-grade 100% virgin SPC core is fully waterproof and highly resistant to scratches and heavy wear.',
    },
    card: { image: '/assets/catalogue-brown-oak.webp', swatch: '/assets/sw-brown-oak.webp', swatchMobile: '/assets/mm-sw-brown-oak.webp' },
    photos: gallery('brown-oak', 'Brown Oak', ['Prahran Terrace Living Room', 'Mornington Courtyard Dining', 'Brunswick Galley Kitchen', 'Geelong Guest Bedroom'], 'Linen Lounge'),
    related: ['honey-oak', 'light-natural-oak', 'light-ash-oak'], relatedHeading: RELATED_WARM,
  },
  {
    slug: 'honey-oak', name: 'Honey Oak', code: '8006-8', thick: [7], tone: 'oak', order: 1,
    construction: '5mm SPC + 2mm blue IXPE',
    tagline: 'Golden honey-toned oak',
    about: {
      heading: 'Golden honey tones that warm any room.',
      body: 'Honey Oak glows with warm golden tones and a relaxed, natural grain that makes living spaces feel instantly inviting. Built on a 100% virgin SPC core, it is fully waterproof and tough enough for kitchens, hallways and busy family homes.',
    },
    card: { image: '/assets/prod-honey-oak.webp', swatch: '/assets/sw-honey-oak.webp', swatchMobile: '/assets/mm-sw-honey-oak.webp' },
    photos: gallery('honey-oak', 'Honey Oak', ['Bayside Family Lounge', 'Williamstown Island Kitchen', 'Castlemaine Home Office', 'Eltham Entry Hall'], 'Dining Corner'),
    related: ['brown-oak', 'light-natural-oak', 'light-ash-oak'], relatedHeading: RELATED_WARM,
  },
  {
    slug: 'light-natural-oak', name: 'Light Natural Oak', code: '8020S-2', thick: [7], tone: 'oak', order: 2,
    construction: '5mm SPC + 2mm blue IXPE',
    tagline: 'Soft, natural light oak',
    about: {
      heading: 'Soft natural oak for bright, airy spaces.',
      body: 'Light Natural Oak keeps rooms bright and calm with a pale, natural timber look and gentle grain. Its waterproof 100% virgin SPC core resists scratches and everyday wear, and the pre-attached underlay keeps it soft and quiet underfoot.',
    },
    card: { image: '/assets/prod-light-natural-oak.webp', swatch: '/assets/mm-sw-light-natural-oak.webp', swatchMobile: '/assets/mm-sw-light-natural-oak.webp' },
    photos: gallery('light-natural-oak', 'Light Natural Oak', ['Brighton Coastal Kitchen', 'Richmond Reading Room', 'Noosa Guest Suite', 'Perth Courtyard Dining Room'], 'Breakfast Nook'),
    related: ['brown-oak', 'honey-oak', 'light-ash-oak'], relatedHeading: RELATED_WARM,
  },
  {
    slug: 'summer-gum', name: 'Summer Gum', code: '8067-1', thick: [7], tone: 'gum', order: 3,
    construction: '5mm SPC + 2mm blue IXPE',
    tagline: 'Sun-warmed gum tones',
    about: {
      heading: 'Sun-warmed gum with lively grain.',
      body: 'Summer Gum captures the warm, varied character of Australian gum timber — honeyed browns with lively grain movement that hides everyday wear. The 100% virgin SPC core is fully waterproof and built for high-traffic family living.',
    },
    card: { image: '/assets/prod-summer-gum.webp', swatch: '/assets/mm-sw-summer-gum.webp', swatchMobile: '/assets/mm-sw-summer-gum.webp' },
    photos: gallery('summer-gum', 'Summer Gum', ['Jan Juc Open Kitchen', 'Blue Mountains Family Dining', 'Ivanhoe Family Lounge', 'Hawthorn Garden Study'], 'Kitchen Breakfast Bar'),
    related: ['maple', 'brown-oak', 'honey-oak'], relatedHeading: RELATED_MORE,
  },
  {
    slug: 'light-ash-oak', name: 'Light Ash Oak', code: 'YC004', thick: [7], tone: 'oak', order: 4,
    construction: '5mm SPC + 2mm IXPE',
    tagline: 'Pale ash-toned oak',
    about: {
      heading: 'Pale ash oak for a calm, modern feel.',
      body: 'Light Ash Oak pairs a soft, washed ash tone with fine oak grain for a clean Scandinavian look. It brightens smaller rooms, and its waterproof 100% virgin SPC core stands up to scratches, spills and heavy use.',
    },
    card: { image: '/assets/prod-light-ash-oak.webp', swatch: '/assets/mm-sw-light-ash-oak.webp', swatchMobile: '/assets/mm-sw-light-ash-oak.webp' },
    photos: gallery('light-ash-oak', 'Light Ash Oak', ['South Melbourne Front Lounge', 'Northcote Courtyard Kitchen', 'Cronulla Guest Room', 'Margaret River Entry Gallery'], 'Entrance Console'),
    related: ['brown-oak', 'honey-oak', 'light-natural-oak'], relatedHeading: RELATED_WARM,
  },
  {
    slug: 'maple', name: 'Maple', code: '8409', thick: [7], tone: 'maple', order: 5,
    construction: '5mm SPC + 2mm IXPE',
    tagline: 'Fine, even maple grain',
    about: {
      heading: 'Fine maple grain in a clean blonde tone.',
      body: 'Maple offers a smooth, even grain and a clean blonde tone that suits light, contemporary interiors. Made from high-grade 100% virgin SPC, it is fully waterproof and highly resistant to scratches and heavy wear.',
    },
    card: { image: '/assets/prod-maple.webp', swatch: '/assets/mm-sw-maple.webp', swatchMobile: '/assets/mm-sw-maple.webp' },
    photos: gallery('maple', 'Maple', ['Barwon Heads Main Bedroom', 'Brisbane Queenslander Dining', 'Kew Family Kitchen', 'Warrandyte Reading Lounge'], 'Family Dining Corner'),
    related: ['brown-oak', 'honey-oak', 'light-natural-oak'], relatedHeading: RELATED_WARM,
  },
];

/* ---------- 9mm range (AM01–AM15): one look per floor, everything else is shared ---------- */
type NineMm = { slug: string; name: string; code: string; tone: Tone; /** false = no plank close-up photo */ closeUp?: boolean };
const NINE_MM_FLOORS: NineMm[] = [
  { slug: 'oak-grain', name: 'Oak Grain', code: 'AM01', tone: 'oak' },
  { slug: 'black-oak', name: 'Black Oak', code: 'AM02', tone: 'oak' },
  { slug: 'golden-oak', name: 'Golden Oak', code: 'AM03', tone: 'oak' },
  { slug: 'natural-oak', name: 'Natural Oak', code: 'AM04', tone: 'oak' },
  { slug: 'coastal-oak', name: 'Coastal Oak', code: 'AM05', tone: 'oak' },
  { slug: 'red-oak', name: 'Red Oak', code: 'AM06', tone: 'oak' },
  { slug: 'oxford-grey', name: 'Oxford Grey', code: 'AM07', tone: 'grey' },
  { slug: 'cornsilk', name: 'Cornsilk', code: 'AM08', tone: 'natural' },
  { slug: 'driftwood', name: 'Driftwood', code: 'AM09', tone: 'natural', closeUp: false },
  { slug: 'red-grain', name: 'Red Grain', code: 'AM10', tone: 'natural' },
  { slug: 'grey-oak', name: 'Grey Oak', code: 'AM11', tone: 'oak' },
  { slug: 'element-grey', name: 'Element Grey', code: 'AM12', tone: 'grey' },
  { slug: 'toasted-almond', name: 'Toasted Almond', code: 'AM13', tone: 'natural' },
  { slug: 'natural-grey', name: 'Natural Grey', code: 'AM14', tone: 'grey' },
  { slug: 'tuscan-oak', name: 'Tuscan Oak', code: 'AM15', tone: 'oak' },
];
const NINE_MM: Product[] = NINE_MM_FLOORS.map(({ slug, name, code, tone, closeUp = true }, i, all) => ({
  slug, name, code, tone, thick: [9], order: SEVEN_MM.length + i,
  construction: 'SPC + 2mm IXPE',
  tagline: `${name} 9mm SPC hybrid flooring`,
  about: {
    heading: 'Timber look, straight-plank layout.',
    body: `${name} 9mm SPC hybrid flooring brings a timber-look surface to a straight-plank layout. It uses a floating Unilin click system with a pre-attached 2mm IXPE underlay.`,
  },
  card: { image: `/assets/products/${slug}-01.webp`, swatch: `/assets/sw-${slug}.webp` },
  photos: photos(slug, name, [
    ['01', 'Living room'],
    ...(closeUp ? [['02', 'Plank close-up'] as [string, string]] : []),
    ['03', 'Kitchen'], ['04', 'Dining room'],
  ]),
  related: [1, 2, 3].map((n) => all[(i + n) % all.length].slug),
  relatedHeading: 'More 9mm floors.',
}));

export const PRODUCTS: Product[] = [...SEVEN_MM, ...NINE_MM];
const isNineMm = (p: Product) => p.thick[0] === 9;

const BY_SLUG = new Map(PRODUCTS.map((p) => [p.slug, p]));
export const getProduct = (slug: string): Product | undefined => BY_SLUG.get(slug);
export const getRelated = (p: Product): Product[] =>
  p.related.map((s) => BY_SLUG.get(s)).filter((r): r is Product => Boolean(r));

/* ---------- derived copy (thickness wording differs per context in the legacy pages) ---------- */
/** "7mm" (gallery badge) */
export const thickBadge = (p: Product) => p.thick.map((t) => `${t}mm`).join(' & ');
/** "7mm" (spec table, meta description) */
export const thickSpec = (p: Product) => p.thick.map((t) => `${t}mm`).join(' or ');
/** "1500 × 230 × 7mm" (product card) */
export const cardDims = (p: Product) => `${rangeFacts(p).dims} × ${p.thick.map((t) => `${t}mm`).join(' / ')}`;
/** default thickness shown on the calculator card: "Sold by the box · 7mm" */
export const defaultThick = (p: Product) => `${p.thick[0]}mm`;

export const aboutBullets = (p: Product) => isNineMm(p) ? [
  'Plank size 1500 × 228mm, total thickness 9mm',
  '0.5mm wear layer and micro-bevelled edges',
  'Floating Unilin click system',
  'Pre-attached 2mm IXPE underlay',
  'Each box contains 6 planks, covers 2.052m² and weighs 23.8kg',
] : [
  'Fully waterproof — ideal for Australian household use',
  '7mm construction — 5mm SPC core + 2mm IXPE acoustic underlay',
  'Reliable click-lock fitting system for simple installation',
  'Soft underfoot with effective sound reduction',
  'Supply only, or complete supply & professional installation',
];

export type Spec = { label: string; value: string; desktopOnly?: boolean };
export const productSpecs = (p: Product): Spec[] => isNineMm(p) ? [
  { label: 'Product code', value: p.code },
  { label: 'Type', value: 'Hybrid SPC flooring' },
  { label: 'Plank size', value: plankSize(p) },
  { label: 'Total thickness', value: thickSpec(p) },
  { label: 'Wear layer', value: '0.5mm' },
  { label: 'Underlay', value: 'Pre-attached 2mm IXPE' },
  { label: 'Edges', value: 'Micro-bevelled' },
  { label: 'Installation', value: 'Floating Unilin click system' },
  { label: 'Per box', value: '6 planks · 2.052 m² · 23.8 kg' },
  { label: 'Availability', value: rangeFacts(p).availability.short },
] : [
  { label: 'Brand', value: 'Westgate Floors' },
  { label: 'Product code', value: p.code },
  { label: 'Type', value: 'Hybrid SPC flooring' },
  { label: 'Plank size', value: plankSize(p) },
  { label: 'Thickness', value: thickSpec(p) },
  { label: 'Construction', value: p.construction },
  { label: 'Material', value: '100% virgin SPC', desktopOnly: true },
  { label: 'Installation', value: 'Click-lock floating floor' },
  { label: 'Water resistance', value: '100% waterproof' },
  { label: 'Availability', value: rangeFacts(p).availability.short, desktopOnly: true },
];

export const productSubtitle = (p: Product) =>
  `${p.tagline} in ${rangeFacts(p).dims}mm planks with a pre-attached 2mm IXPE ${isNineMm(p) ? 'underlay' : 'acoustic underlay'}.`;

export const productMeta = (p: Product) => ({
  title: `${p.name} ${p.code} — Hybrid Flooring | Westgate Floors`,
  description: `${p.name} hybrid SPC flooring (${p.code}), ${rangeFacts(p).dims}mm planks in ${thickSpec(p)} with a pre-attached 2mm IXPE ${isNineMm(p) ? 'underlay' : 'acoustic underlay'}.`,
});

/** /contact?product=Brown%20Oak — pre-selects the floor on the contact form */
export const quoteHref = (p: Product) => `/contact?product=${encodeURIComponent(p.name)}`;
