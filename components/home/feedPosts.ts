// "Selected work" feed: the built-in posts (shown until /api/instagram returns live ones)
// and the mapping of a live Instagram post onto the same shape.
import type { InstagramPost } from '@/lib/instagram';
import { PRODUCTS } from '@/lib/products';
import { productHref } from '@/lib/site';

export type FeedPostKind = 'photo' | 'video' | 'carousel';

export type FeedChip =
  | { kind: 'product'; href: string; swatch: string; name: string; caption: string }
  | { kind: 'instagram'; href: string };

export type FeedPostData = {
  id: string;
  image: string;
  alt: string;
  caption: string;
  kind: FeedPostKind;
  /** show the sound badge (on the active post) */
  sound: boolean;
  /** live posts: the media opens the post on Instagram */
  permalink?: string;
  chip: FeedChip;
};

const builtIn = (
  slug: string, name: string, code: string, image: string, alt: string, caption: string, kind: FeedPostKind,
): FeedPostData => ({
  id: slug,
  image,
  alt,
  caption,
  kind,
  sound: true,
  chip: { kind: 'product', href: productHref(slug), swatch: `/assets/sw-${slug}.webp`, name, caption: `${code} · Shop this floor` },
});

export const BUILTIN_POSTS: FeedPostData[] = [
  builtIn('honey-oak', 'Honey Oak', '8006-8', '/assets/ig-honey-oak.webp', 'Kitchen island over Honey Oak hybrid', 'Island bench, meet Honey Oak.', 'carousel'),
  builtIn('brown-oak', 'Brown Oak', '8001-36', '/assets/ig-brown-oak.webp', 'Close-up of Brown Oak click joint', 'The click joint, up close.', 'video'),
  builtIn('summer-gum', 'Summer Gum', '8067-1', '/assets/ig-summer-gum.webp', 'Beach-house kitchen with Summer Gum hybrid', 'Warm gum tones for a beach-house kitchen.', 'video'),
  builtIn('light-ash-oak', 'Light Ash Oak', 'YC004', '/assets/prod-light-ash-oak.webp', 'Heritage front room with Light Ash Oak hybrid', 'Light Ash Oak in a heritage front room.', 'carousel'),
];

/** Floors a caption can mention (the current range) — longest names first so "Light Natural Oak" wins over shorter names. */
const CAPTION_PRODUCTS: ReadonlyArray<{ name: string; slug: string; code: string }> =
  [...PRODUCTS].sort((a, b) => b.name.length - a.name.length).map(({ name, slug, code }) => ({ name, slug, code }));

/** Shorten a caption to ~70 characters on a word boundary. */
export function shortCaption(caption: string) {
  const c = caption.replace(/\s+/g, ' ').trim();
  return c.length > 70 ? `${c.slice(0, 67).replace(/\s+\S*$/, '')}…` : c;
}

export function livePost(p: InstagramPost, i: number): FeedPostData {
  const caption = (p.caption || '').replace(/\s+/g, ' ').trim();
  const short = shortCaption(caption);
  const lower = caption.toLowerCase();
  const product = CAPTION_PRODUCTS.find(({ name }) => lower.includes(name.toLowerCase()));
  const kind: FeedPostKind = p.type === 'VIDEO' ? 'video' : p.type === 'CAROUSEL_ALBUM' ? 'carousel' : 'photo';
  return {
    id: p.id || `live-${i}`,
    image: p.image,
    alt: short || 'Instagram post by @westgatefloors',
    caption: short,
    kind,
    sound: kind === 'video',
    permalink: p.permalink,
    chip: product
      ? {
        kind: 'product',
        href: productHref(product.slug),
        swatch: `/assets/products/${product.slug}-swatch.webp`,
        name: product.name,
        caption: `${product.code ? `${product.code} · ` : ''}Shop this floor`,
      }
      : { kind: 'instagram', href: p.permalink },
  };
}

/** Parse the /api/instagram response; null unless there are enough posts to replace the built-in ones. */
export function parseLivePosts(data: unknown): FeedPostData[] | null {
  const raw = (data as { posts?: unknown } | null)?.posts;
  if (!Array.isArray(raw)) return null;
  const posts = (raw as InstagramPost[]).filter((p) => p && typeof p.image === 'string' && p.image);
  return posts.length < 3 ? null : posts.slice(0, 12).map(livePost);
}
