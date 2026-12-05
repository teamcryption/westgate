/**
 * Latest @westgatefloors posts for the "Selected work" feed.
 *
 * Switch on live posts with ONE Vercel environment variable (then redeploy):
 *  - INSTAGRAM_FEED_URL     a Behold.so JSON feed URL (client logs in to behold.so once; no developer token)
 *  - INSTAGRAM_ACCESS_TOKEN an Instagram API (Instagram Login) long-lived token
 * Without either, the feed keeps its built-in posts.
 */
export type InstagramPost = {
  id: string;
  type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
  image: string;
  caption: string;
  permalink: string;
  timestamp?: string;
};

type Raw = Record<string, unknown> & { sizes?: Record<string, { mediaUrl?: string }> };

const TYPE: Record<string, InstagramPost['type']> = {
  IMAGE: 'IMAGE', VIDEO: 'VIDEO', CAROUSEL_ALBUM: 'CAROUSEL_ALBUM', REEL: 'VIDEO', CLIPS: 'VIDEO',
};
const pick = (...v: unknown[]) => v.find((x): x is string => typeof x === 'string' && x.length > 0);

export function normalise(m: Raw): InstagramPost {
  const type = TYPE[String(pick(m.media_type, m.mediaType, m.type) || 'IMAGE').toUpperCase()] || 'IMAGE';
  const sized = m.sizes?.medium?.mediaUrl || m.sizes?.large?.mediaUrl;
  const image = type === 'VIDEO'
    ? pick(sized, m.thumbnail_url, m.thumbnailUrl, m.media_url, m.mediaUrl)
    : pick(sized, m.media_url, m.mediaUrl, m.thumbnail_url, m.thumbnailUrl, m.image);
  return {
    id: String(m.id || m.permalink || ''),
    type,
    image: image || '',
    caption: String(pick(m.prunedCaption, m.caption) || '').slice(0, 300),
    permalink: pick(m.permalink, m.url) || '',
    timestamp: pick(m.timestamp, m.taken_at),
  };
}

const FIELDS = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';
let lastRefresh = 0;

export async function fetchInstagramPosts(): Promise<{ posts: InstagramPost[]; source: 'feed' | 'graph' }> {
  const feedUrl = process.env.INSTAGRAM_FEED_URL;
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!feedUrl && !token) throw Object.assign(new Error('Set INSTAGRAM_FEED_URL or INSTAGRAM_ACCESS_TOKEN'), { status: 503 });

  let raw: Raw[];
  if (feedUrl) {
    const r = await fetch(feedUrl, { headers: { Accept: 'application/json' }, next: { revalidate: 600 } });
    if (!r.ok) throw new Error(`Feed ${r.status}`);
    const data = await r.json();
    raw = Array.isArray(data) ? data : data.posts || data.data || [];
  } else {
    const r = await fetch(`https://graph.instagram.com/me/media?fields=${FIELDS}&limit=12&access_token=${encodeURIComponent(token!)}`, { next: { revalidate: 600 } });
    const data = await r.json();
    if (!r.ok || !Array.isArray(data.data)) throw new Error(data.error?.message || `Instagram API ${r.status}`);
    raw = data.data;
    // keep the long-lived token alive (Instagram allows refreshing tokens older than 24h)
    if (Date.now() - lastRefresh > 7 * 24 * 3600 * 1000) {
      lastRefresh = Date.now();
      fetch(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token!)}`, { cache: 'no-store' }).catch(() => {});
    }
  }

  const posts = raw.map(normalise)
    .filter((p) => p.image && p.permalink)
    .sort((a, b) => String(b.timestamp || '').localeCompare(String(a.timestamp || ''))) // newest first
    .slice(0, 12);
  return { posts, source: feedUrl ? 'feed' : 'graph' };
}
