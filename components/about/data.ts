import { PRODUCT_COUNT } from '@/lib/site';
import type { Copy } from './DeviceText';

export type Audience = { icon: string; title: string; text: Copy };
export const AUDIENCES: Audience[] = [
  { icon: '/assets/icon-shield-check.svg', title: 'Homeowners', text: 'Help choosing the right floor for every room, budget and subfloor.' },
  {
    icon: '/assets/about-icon-hard-hat.svg', title: 'Builders',
    text: { d: 'The same board across multiple jobs, with consistent pricing and lead times.', m: 'The same board across jobs, with consistent pricing and lead times.' },
  },
  {
    icon: '/assets/about-icon-wrench.svg', title: 'Renovators',
    text: { d: 'Supply only, or supply & install with one point of contact from start to finish.', m: 'Supply only, or supply & install with one point of contact.' },
  },
  {
    icon: '/assets/about-icon-package.svg', title: 'Installers',
    text: { d: 'Straight answers on what is in stock, so you can quote your client with confidence.', m: 'Straight answers on stock, so you can quote with confidence.' },
  },
];

export type Category = { href: string; img: string; alt: string; title: string; meta: { d: string; m: string } };
const ENQUIRE = { d: 'Enquire for current range', m: 'Enquire' };
export const CATEGORIES: Category[] = [
  { href: '/products', img: '/assets/about-cat-hybrid.webp', alt: 'Living room with a light grey hybrid floor and city views', title: 'Hybrid flooring', meta: { d: `${PRODUCT_COUNT} colours · 7mm & 9mm`, m: `${PRODUCT_COUNT} colours` } },
  { href: '/contact', img: '/assets/service-1.webp', alt: 'Sunlit lounge with wide engineered timber boards', title: 'Engineered timber', meta: ENQUIRE },
  { href: '/contact', img: '/assets/service-2.webp', alt: 'Dining room with a herringbone timber floor', title: 'Herringbone', meta: ENQUIRE },
  { href: '/contact', img: '/assets/service-3.webp', alt: 'Bedroom with warm wood-look laminate', title: 'Laminate', meta: ENQUIRE },
];

export const WHY_POINTS: Copy[] = [
  { d: 'Made from high-grade 100% virgin SPC raw material', m: 'Made from high-grade 100% virgin SPC' },
  { d: 'Modern colours to complement any interior style', m: 'Modern colours for any interior style' },
  { d: 'Fully waterproof — ideal for Australian household use', m: 'Fully waterproof — ideal for Australian homes' },
  { d: 'Excellent resistance against scratches and heavy wear', m: 'Excellent resistance to scratches and wear' },
  { d: 'Soft underfoot feel with effective sound reduction', m: 'Soft underfoot with effective sound reduction' },
  'Professional, skilled install crew available',
  { d: 'Fair, market-competitive rates with reliable support', m: 'Fair, market-competitive rates' },
  { d: 'Trusted by homeowners, builders and flooring professionals', m: 'Trusted by homeowners, builders and pros' },
];
