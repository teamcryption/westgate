import { PRODUCTS } from './products';

// Single source of truth for business details, navigation and the products shown in menus.
// Change a phone number, link or menu item here and every page updates.

export const SITE_URL = 'https://www.westgatefloors.com.au';
export const SITE_NAME = 'Westgate Floors';

export const CONTACT = {
  email: 'westgatefloorsvic@gmail.com',
  phones: [
    { display: '0412 987 506', tel: '+61412987506' },
    { display: '0432 859 006', tel: '+61432859006' },
  ],
} as const;

export const SOCIAL = {
  instagram: 'https://www.instagram.com/westgatefloors',
  facebook: 'https://www.facebook.com/share/1Czs3H1hWp/',
  whatsapp: 'https://wa.me/message/H53UAF4DSQL7D1',
} as const;

export const QUOTE_HREF = '/#quote';

export type NavItem = { label: string; href: string; mega?: boolean };
export const NAV: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Hybrid Flooring', href: '/products', mega: true },
  { label: 'Contact', href: '/contact' },
];

/** Products featured in the desktop mega menu and the mobile menu (in this order). */
export type MenuProduct = { slug: string; name: string; code: string; thickness: string; megaAlt: string };
export const MENU_PRODUCTS: MenuProduct[] = [
  { slug: 'brown-oak', name: 'Brown Oak', code: '8001-36', thickness: '7mm', megaAlt: 'Brown Oak hybrid floor in a dining room' },
  { slug: 'honey-oak', name: 'Honey Oak', code: '8006-8', thickness: '7mm', megaAlt: 'Honey Oak hybrid floor in a living room' },
  { slug: 'light-natural-oak', name: 'Light Natural Oak', code: '8020S-2', thickness: '7mm', megaAlt: 'Light Natural Oak hybrid floor' },
  { slug: 'summer-gum', name: 'Summer Gum', code: '8067-1', thickness: '7mm', megaAlt: 'Summer Gum hybrid floor' },
  { slug: 'light-ash-oak', name: 'Light Ash Oak', code: 'YC004', thickness: '7mm', megaAlt: 'Light Ash Oak hybrid floor' },
  { slug: 'maple', name: 'Maple', code: '8409', thickness: '7mm', megaAlt: 'Maple hybrid floor' },
  // every 9mm floor follows the six above
  ...PRODUCTS.filter((p) => p.thick[0] === 9).map((p) => ({ slug: p.slug, name: p.name, code: p.code, thickness: '9mm', megaAlt: `${p.name} hybrid floor in a living room` })),
];
export const PRODUCT_COUNT = PRODUCTS.length;

export const productHref = (slug: string) => `/products/${slug}`;
