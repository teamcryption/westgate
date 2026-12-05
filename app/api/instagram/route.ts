import { fetchInstagramPosts } from '@/lib/instagram';

// GET /api/instagram — see lib/instagram.ts for how to switch on live posts
export async function GET() {
  try {
    const data = await fetchInstagramPosts();
    return Response.json(data, { headers: { 'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=86400' } });
  } catch (err) {
    const status = (err as { status?: number }).status ?? 502;
    return Response.json(
      { posts: [], error: err instanceof Error ? err.message : String(err) },
      { status, headers: { 'Cache-Control': `public, s-maxage=${status === 503 ? 300 : 60}` } },
    );
  }
}
