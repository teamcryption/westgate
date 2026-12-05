/**
 * Single source of truth for the hybrid flooring range.
 * The catalogue (/products), every product page (/products/<slug>), the "You may also like"
 * cards and the sitemap all render from this list — add or edit a floor here only.
 */

export type Thickness = 7 | 8;
export type Tone = 'oak' | 'gum' | 'maple';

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

/* ---------- shared product facts (identical for the whole range) ---------- */
export const PLANK_SIZE = '1500 × 230 mm';
export const PLANK_DIMS = '1500 × 230';
export const BOX = { m2: 2.415, planks: 7 } as const;
export const WASTAGE = 0.1;
export const AVAILABILITY = {
  short: 'Available to order',
  desktop: 'Available to order — usually ready within 3–5 business days',
  mobile: 'Available to order · ready in 3–5 business days',
} as const;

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

export const PRODUCTS: Product[] = [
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
    related: ['spotted-gum', 'brown-oak', 'honey-oak'], relatedHeading: RELATED_MORE,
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
  {
    slug: 'classic-oak', name: 'Classic Oak', code: '8021S-1', thick: [8, 7], tone: 'oak', order: 6,
    construction: '6mm / 5mm SPC + 2mm IXPE',
    tagline: 'Warm, natural oak',
    about: {
      heading: 'Classic oak character, built for everyday life.',
      body: 'Classic Oak brings a warm, natural timber look to a straight-plank layout. Made from high-grade 100% virgin SPC, it is fully waterproof and highly resistant to scratches and heavy wear — with a soft, quiet feel underfoot thanks to the pre-attached IXPE acoustic underlay.',
    },
    card: { image: '/assets/catalogue-hero.webp', swatch: '/assets/sw-classic-oak.webp' },
    photos: gallery('classic-oak', 'Classic Oak', ['Canberra Sunken Lounge', 'Adelaide Bungalow Kitchen', 'Ballarat Front Entry', 'Bendigo Study'], 'Home Study'),
    related: ['brown-oak', 'honey-oak', 'light-natural-oak'], relatedHeading: RELATED_WARM,
  },
  {
    slug: 'light-oak', name: 'Light Oak', code: '8066-1', thick: [8], tone: 'oak', order: 7,
    construction: '6mm SPC + 2mm IXPE',
    tagline: 'Fresh light oak',
    about: {
      heading: 'Fresh light oak for open-plan living.',
      body: 'Light Oak is a fresh, versatile oak tone that opens up living areas and works beautifully in coastal and open-plan homes. Its thicker 8mm build feels solid underfoot, and the 100% virgin SPC core is fully waterproof.',
    },
    card: { image: '/assets/pdp-light-oak.webp', swatch: '/assets/pdp-sw-light-oak.webp' },
    photos: gallery('light-oak', 'Light Oak', ['Mount Eliza Garden Room', 'Coburg Dining Room', 'Fremantle Loft Bedroom', 'Yarraville Front Hall'], 'Coastal Bedroom'),
    related: ['brown-oak', 'honey-oak', 'light-natural-oak'], relatedHeading: RELATED_WARM,
  },
  {
    slug: 'spotted-gum', name: 'Spotted Gum', code: '8020-10', thick: [8], tone: 'gum', order: 8,
    construction: '6mm SPC + 2mm IXPE',
    tagline: 'Classic Australian spotted gum',
    about: {
      heading: 'Australian spotted gum character.',
      body: 'Spotted Gum brings the much-loved character of the Australian hardwood — rich colour variation and distinctive grain — in a waterproof, easy-care hybrid. The 8mm build feels solid underfoot and stands up to busy households.',
    },
    card: { image: '/assets/products/spotted-gum-01.webp', swatch: '/assets/sw-spotted-gum.webp' },
    photos: gallery('spotted-gum', 'Spotted Gum', ['Torquay Open Living Room', 'Carlton Terrace Dining Room', 'Hobart Primary Bedroom', 'Fitzroy Music Room'], 'Reading Corner'),
    related: ['summer-gum', 'brown-oak', 'honey-oak'], relatedHeading: RELATED_MORE,
  },
  {
    slug: 'silver-oak', name: 'Silver Oak', code: '8063-1', thick: [8], tone: 'oak', order: 9,
    construction: '6mm SPC + 2mm IXPE',
    tagline: 'Cool, silvery oak',
    about: {
      heading: 'Cool silver oak for modern interiors.',
      body: 'Silver Oak pairs a cool, silvery grey tone with natural oak grain for a crisp, modern look in apartments and contemporary homes. Its 8mm build and 100% virgin SPC core make it fully waterproof and highly resistant to wear.',
    },
    card: { image: '/assets/products/silver-oak-01.webp', swatch: '/assets/sw-silver-oak.webp' },
    photos: gallery('silver-oak', 'Silver Oak', ['Docklands Apartment Living Room', 'Surry Hills Apartment Kitchen', 'Clifton Hill Upstairs Retreat', 'Newcastle Shared Study'], 'Apartment Lounge'),
    related: ['brown-oak', 'honey-oak', 'light-natural-oak'], relatedHeading: RELATED_WARM,
  },
];

const BY_SLUG = new Map(PRODUCTS.map((p) => [p.slug, p]));
export const getProduct = (slug: string): Product | undefined => BY_SLUG.get(slug);
export const getRelated = (p: Product): Product[] =>
  p.related.map((s) => BY_SLUG.get(s)).filter((r): r is Product => Boolean(r));

/* ---------- derived copy (thickness wording differs per context in the legacy pages) ---------- */
/** "7mm", "8mm & 7mm" (gallery badge) */
export const thickBadge = (p: Product) => p.thick.map((t) => `${t}mm`).join(' & ');
/** "7mm", "8mm or 7mm" (spec table, meta description) */
export const thickSpec = (p: Product) => p.thick.map((t) => `${t}mm`).join(' or ');
/** "1500 × 230 × 8mm / 7mm" (product card) */
export const cardDims = (p: Product) => `${PLANK_DIMS} × ${p.thick.map((t) => `${t}mm`).join(' / ')}`;
/** default thickness shown on the calculator card: "Sold by the box · 8mm" */
export const defaultThick = (p: Product) => `${p.thick[0]}mm`;

const SPC: Record<Thickness, number> = { 7: 5, 8: 6 };
/** second "About" bullet — the construction line */
export const constructionBullet = (p: Product) =>
  p.thick.length === 1
    ? `${p.thick[0]}mm construction — ${SPC[p.thick[0]]}mm SPC core + 2mm IXPE acoustic underlay`
    : `${p.thick.map((t) => `${t}mm (${SPC[t]}mm SPC + 2mm IXPE)`).join(' or ')} construction`;

export const aboutBullets = (p: Product) => [
  'Fully waterproof — ideal for Australian household use',
  constructionBullet(p),
  'Reliable click-lock fitting system for simple installation',
  'Soft underfoot with effective sound reduction',
  'Supply only, or complete supply & professional installation',
];

export type Spec = { label: string; value: string; desktopOnly?: boolean };
export const productSpecs = (p: Product): Spec[] => [
  { label: 'Brand', value: 'Westgate Floors' },
  { label: 'Product code', value: p.code },
  { label: 'Type', value: 'Hybrid SPC flooring' },
  { label: 'Plank size', value: PLANK_SIZE },
  { label: 'Thickness', value: thickSpec(p) },
  { label: 'Construction', value: p.construction },
  { label: 'Material', value: '100% virgin SPC', desktopOnly: true },
  { label: 'Installation', value: 'Click-lock floating floor' },
  { label: 'Water resistance', value: '100% waterproof' },
  { label: 'Availability', value: AVAILABILITY.short, desktopOnly: true },
];

export const productSubtitle = (p: Product) =>
  `${p.tagline} in 1500 × 230mm planks with a pre-attached 2mm IXPE acoustic underlay.`;

export const productMeta = (p: Product) => ({
  title: `${p.name} ${p.code} — Hybrid Flooring | Westgate Floors`,
  description: `${p.name} hybrid SPC flooring (${p.code}), 1500 × 230mm planks in ${thickSpec(p)} with a pre-attached 2mm IXPE acoustic underlay.`,
});

/** /contact?product=Brown%20Oak — pre-selects the floor on the contact form */
export const quoteHref = (p: Product) => `/contact?product=${encodeURIComponent(p.name)}`;
