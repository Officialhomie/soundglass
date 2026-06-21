import { NextRequest, NextResponse } from 'next/server';

// Proxy Spotify image URLs through our server to get around canvas CORS restrictions.
// Usage: /api/spotify/album-art?url=https://i.scdn.co/image/...
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const imageUrl = searchParams.get('url');

  if (!imageUrl) {
    return NextResponse.json({ error: 'Missing url param' }, { status: 400 });
  }

  // Validate that the URL is from Spotify's CDN
  let parsed: URL;
  try {
    parsed = new URL(imageUrl);
  } catch {
    return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
  }

  if (!parsed.hostname.endsWith('scdn.co') && !parsed.hostname.endsWith('spotifycdn.com')) {
    return NextResponse.json({ error: 'URL not from Spotify CDN' }, { status: 403 });
  }

  const upstream = await fetch(imageUrl, { next: { revalidate: 3600 } });
  if (!upstream.ok) {
    return NextResponse.json({ error: 'Failed to fetch image' }, { status: 502 });
  }

  const contentType = upstream.headers.get('content-type') ?? 'image/jpeg';
  const buffer = await upstream.arrayBuffer();

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
