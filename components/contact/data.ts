// Select options for the contact quote form.
import { PRODUCTS } from '@/lib/products';

export const ROLE_OPTIONS = ['Homeowner', 'Builder', 'Renovator', 'Installer / trade', 'Architect or designer'];

export const SERVICE_OPTIONS = ['Supply only', 'Supply & installation', 'Trade supply'];
export const SERVICE_DEFAULT = 'Supply & installation';

export const PRODUCT_OPTIONS = [
  ...PRODUCTS.map((p) => `${p.name} · ${p.code}`),
  'Not sure yet',
];
export const PRODUCT_DEFAULT = 'Not sure yet';

/** ?product=Light%20Natural%20Oak → "Light Natural Oak · 8020S-2" (case-insensitive prefix match) */
export const matchProduct = (wanted: string) =>
  PRODUCT_OPTIONS.find((o) => o.toLowerCase().startsWith(wanted.toLowerCase()));
