import type { NextConfig } from 'next';
import { PRODUCTS } from './lib/products';

const PRODUCT_SLUGS = PRODUCTS.map((p) => p.slug);
// floors no longer sold (range is the six 7mm floors) — their old pages go to the catalogue
const REMOVED_SLUGS = ['classic-oak', 'light-oak', 'silver-oak', 'spotted-gum'];
const PAGES = ['about', 'services', 'products', 'inspiration', 'contact'];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  trailingSlash: false,
  poweredByHeader: false,
  images: { formats: ['image/avif', 'image/webp'] },
  // every URL the old static site used keeps working (permanent redirects, keeps Google rankings)
  async redirects() {
    return [
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/home', destination: '/', permanent: true },
      { source: '/product', destination: '/products', permanent: true },
      { source: '/product.html', destination: '/products', permanent: true },
      ...PAGES.map((p) => ({ source: `/${p}.html`, destination: `/${p}`, permanent: true })),
      ...PRODUCT_SLUGS.flatMap((s) => [
        { source: `/product-${s}.html`, destination: `/products/${s}`, permanent: true },
        { source: `/product-${s}`, destination: `/products/${s}`, permanent: true },
        { source: `/products/${s}.html`, destination: `/products/${s}`, permanent: true },
      ]),
      ...REMOVED_SLUGS.flatMap((s) => [`/products/${s}`, `/products/${s}.html`, `/product-${s}.html`, `/product-${s}`])
        .map((source) => ({ source, destination: '/products', permanent: true })),
    ];
  },
  async headers() {
    return [
      {
        source: '/assets/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=604800' }],
      },
    ];
  },
};

export default nextConfig;
