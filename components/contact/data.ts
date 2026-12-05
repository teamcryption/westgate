// Select options for the contact quote form.

export const ROLE_OPTIONS = ['Homeowner', 'Builder', 'Renovator', 'Installer / trade', 'Architect or designer'];

export const SERVICE_OPTIONS = ['Supply only', 'Supply & installation', 'Trade supply'];
export const SERVICE_DEFAULT = 'Supply & installation';

export const PRODUCT_OPTIONS = [
  'Brown Oak · 8001-36',
  'Honey Oak · 8006-8',
  'Light Natural Oak · 8020S-2',
  'Summer Gum · 8067-1',
  'Light Ash Oak · YC004',
  'Maple · 8409',
  'Classic Oak · 8021S-1',
  'Spotted Gum · 8020-10',
  'Silver Oak · 8063-1',
  'Not sure yet',
];
export const PRODUCT_DEFAULT = 'Classic Oak · 8021S-1';

/** ?product=Light%20Natural%20Oak → "Light Natural Oak · 8020S-2" (case-insensitive prefix match) */
export const matchProduct = (wanted: string) =>
  PRODUCT_OPTIONS.find((o) => o.toLowerCase().startsWith(wanted.toLowerCase()));
