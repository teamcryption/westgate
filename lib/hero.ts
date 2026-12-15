/**
 * Home hero photo, in several widths so every screen gets a sharp one. Shared by the <picture> in
 * HeroMedia and the preload links in app/page.tsx: both must match, or the photo downloads twice.
 * The photo covers a full-height card, so `sizes` follows the taller side (desktop photo 16:9, phone 1.05:1).
 * /assets is cached for 30 days: give a new photo a new file name.
 */
const srcSet = (name: string, widths: number[]) => widths.map((w) => `/assets/${name}-${w}.webp ${w}w`).join(', ');

export const HERO = {
  desktop: { media: '(min-width: 768px)', srcSet: srcSet('hero-hd', [1600, 2400, 3342]), sizes: 'max(100vw, 170vh)' },
  mobile: { media: '(max-width: 767px)', srcSet: srcSet('hero-mobile-hd', [1200, 1800, 2400]), sizes: 'max(100vw, 95vh)' },
  fallback: '/assets/hero-hd-1600.webp',
};
