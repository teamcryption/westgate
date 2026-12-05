// GET /api/instagram — latest @westgatefloors posts for the "Selected work" feed.
//
// Needs one Vercel environment variable:
//   INSTAGRAM_ACCESS_TOKEN = a long-lived token from the Instagram API with Instagram Login
//   (Meta developer app → Instagram → "Generate access token" for the westgatefloors
//   professional account). Long-lived tokens last 60 days; this function asks Instagram to
//   extend it about once a week while the site is visited. If the feed ever falls back to
//   the built-in posts, generate a new token and update the variable.
//
// Without the token the endpoint answers 503 and the page keeps its built-in posts.
// Responses are cached at Vercel's edge for 10 minutes, so new posts appear within ~10 minutes.

const FIELDS = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';
let lastRefresh = 0;

module.exports = async function handler(req, res) {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (!token) {
    res.setHeader('Cache-Control', 'no-store');
    res.statusCode = 503;
    return res.end(JSON.stringify({ posts: [], error: 'INSTAGRAM_ACCESS_TOKEN is not set' }));
  }

  try {
    const url = `https://graph.instagram.com/me/media?fields=${FIELDS}&limit=12&access_token=${encodeURIComponent(token)}`;
    const r = await fetch(url);
    const data = await r.json();
    if (!r.ok || !Array.isArray(data.data)) throw new Error((data.error && data.error.message) || `Instagram API ${r.status}`);

    const posts = data.data
      .map((m) => ({
        id: m.id,
        type: m.media_type, // IMAGE | VIDEO | CAROUSEL_ALBUM
        image: m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url,
        caption: (m.caption || '').slice(0, 300),
        permalink: m.permalink,
        timestamp: m.timestamp,
      }))
      .filter((p) => p.image && p.permalink)
      .sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp))); // newest first

    // keep the long-lived token alive (Instagram allows refreshing tokens older than 24h)
    if (Date.now() - lastRefresh > 7 * 24 * 3600 * 1000) {
      lastRefresh = Date.now();
      fetch(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`).catch(() => {});
    }

    res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=86400');
    res.statusCode = 200;
    return res.end(JSON.stringify({ posts }));
  } catch (err) {
    res.setHeader('Cache-Control', 'public, s-maxage=60');
    res.statusCode = 502;
    return res.end(JSON.stringify({ posts: [], error: String(err.message || err) }));
  }
};
