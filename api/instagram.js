// GET /api/instagram — latest @westgatefloors posts for the "Selected work" feed.
//
// Two ways to switch on live posts (set ONE in Vercel → Project → Settings → Environment Variables,
// then redeploy). Until then the endpoint answers 503 and the page keeps its built-in posts.
//
// 1) INSTAGRAM_FEED_URL  (no developer token needed — easiest for the client)
//    Create a free feed at https://behold.so (the westgatefloors account owner logs in with
//    Instagram once), choose "JSON", and paste the feed URL here. Any JSON feed that returns an
//    array of posts (or { posts: [...] }) with image/permalink fields also works.
//
// 2) INSTAGRAM_ACCESS_TOKEN  (official Instagram API with Instagram Login)
//    Meta developer app → Instagram → "Generate access token" for the westgatefloors professional
//    account. Long-lived tokens last 60 days; this function asks Instagram to extend it about once
//    a week while the site is visited.
//
// New posts appear automatically: responses are cached at Vercel's edge for 10 minutes only.

const FIELDS = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';
let lastRefresh = 0;

const TYPE = { IMAGE: 'IMAGE', VIDEO: 'VIDEO', CAROUSEL_ALBUM: 'CAROUSEL_ALBUM', REEL: 'VIDEO', CLIPS: 'VIDEO' };
const pick = (...v) => v.find((x) => typeof x === 'string' && x);

// normalise one post from either source to { id, type, image, caption, permalink, timestamp }
function normalise(m) {
  const type = TYPE[String(pick(m.media_type, m.mediaType, m.type) || 'IMAGE').toUpperCase()] || 'IMAGE';
  const sizes = m.sizes || {};
  const sized = (sizes.medium && sizes.medium.mediaUrl) || (sizes.large && sizes.large.mediaUrl);
  const image = type === 'VIDEO'
    ? pick(sized, m.thumbnail_url, m.thumbnailUrl, m.media_url, m.mediaUrl)
    : pick(sized, m.media_url, m.mediaUrl, m.thumbnail_url, m.thumbnailUrl, m.image);
  return {
    id: String(m.id || m.permalink || ''),
    type,
    image,
    caption: String(pick(m.prunedCaption, m.caption) || '').slice(0, 300),
    permalink: pick(m.permalink, m.url),
    timestamp: pick(m.timestamp, m.taken_at),
  };
}

async function fromFeedUrl(url) {
  const r = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!r.ok) throw new Error(`Feed ${r.status}`);
  const data = await r.json();
  const list = Array.isArray(data) ? data : data.posts || data.data || [];
  return list.map(normalise);
}

async function fromGraph(token) {
  const r = await fetch(`https://graph.instagram.com/me/media?fields=${FIELDS}&limit=12&access_token=${encodeURIComponent(token)}`);
  const data = await r.json();
  if (!r.ok || !Array.isArray(data.data)) throw new Error((data.error && data.error.message) || `Instagram API ${r.status}`);
  // keep the long-lived token alive (Instagram allows refreshing tokens older than 24h)
  if (Date.now() - lastRefresh > 7 * 24 * 3600 * 1000) {
    lastRefresh = Date.now();
    fetch(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`).catch(() => {});
  }
  return data.data.map(normalise);
}

module.exports = async function handler(req, res) {
  const feedUrl = process.env.INSTAGRAM_FEED_URL;
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (!feedUrl && !token) {
    res.setHeader('Cache-Control', 'public, s-maxage=300');
    res.statusCode = 503;
    return res.end(JSON.stringify({ posts: [], error: 'Set INSTAGRAM_FEED_URL or INSTAGRAM_ACCESS_TOKEN' }));
  }

  try {
    const raw = feedUrl ? await fromFeedUrl(feedUrl) : await fromGraph(token);
    const posts = raw
      .filter((p) => p.image && p.permalink)
      .sort((a, b) => String(b.timestamp || '').localeCompare(String(a.timestamp || ''))) // newest first
      .slice(0, 12);
    res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=86400');
    res.statusCode = 200;
    return res.end(JSON.stringify({ posts, source: feedUrl ? 'feed' : 'graph' }));
  } catch (err) {
    res.setHeader('Cache-Control', 'public, s-maxage=60');
    res.statusCode = 502;
    return res.end(JSON.stringify({ posts: [], error: String(err.message || err) }));
  }
};
