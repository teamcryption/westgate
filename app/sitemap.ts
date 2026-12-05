import type { MetadataRoute } from 'next';
import { PRODUCTS } from '@/lib/products';
import { SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/about', '/services', '/products', '/inspiration', '/contact'];
  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: 'monthly' as const, priority: p === '' ? 1 : 0.8 })),
    ...PRODUCTS.map((p) => ({ url: `${SITE_URL}/products/${p.slug}`, changeFrequency: 'monthly' as const, priority: 0.7 })),
  ];
}
