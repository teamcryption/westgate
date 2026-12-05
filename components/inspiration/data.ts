// Content of the inspiration story (Light Oak Kitchen & Living).
import { productHref } from '@/lib/site';

export const FEATURED = {
  name: 'Light Natural Oak',
  code: '8020S-2',
  href: productHref('light-natural-oak'),
  /** quote request with the product preselected on /contact */
  quoteHref: `/contact?product=${encodeURIComponent('Light Natural Oak')}`,
  image: '/assets/article-featured-oak.webp',
} as const;

export const HERO_IMAGE = '/assets/insp-1.webp';

export type TocItem = { id: string; num: string; label: string };
export const TOC: TocItem[] = [
  { id: 'light', num: '01', label: 'Start with the light' },
  { id: 'zones', num: '02', label: 'One floor, two zones' },
  { id: 'owners', num: '03', label: 'What the owners said' },
  { id: 'tips', num: '04', label: 'Styling tips' },
];

export const FILED_UNDER = ['Kitchen', 'Living room', 'Light oak', 'Open plan'];

export type MoreCard = { img: string; alt: string; tag: string; title: string; meta: string; metaD: string; year: string };
export const MORE: MoreCard[] = [
  { img: '/assets/insp-2.webp', alt: 'Family living room at sunset with warm oak floor', tag: 'Living Room', title: 'Sunset Family Living Room', meta: 'Residential · 120 m²', metaD: ' hybrid', year: '2026' },
  { img: '/assets/insp-3.webp', alt: 'Boutique office reception with walnut hybrid floor', tag: 'Commercial', title: 'Boutique Office Reception', meta: 'Commercial · 64 m²', metaD: ' walnut hybrid', year: '2025' },
  { img: '/assets/insp-4.webp', alt: 'Master bedroom with grey-wash oak floor', tag: 'Bedroom', title: 'Grey-Wash Oak Master Suite', meta: 'Residential · 38 m²', metaD: ' hybrid', year: '2025' },
];
