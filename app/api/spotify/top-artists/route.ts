import { NextRequest, NextResponse } from 'next/server';
import { spotifyFetch, refreshAccessToken, TopArtistsResponse } from '@/lib/spotify';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
  const cookieStore = await cookies();
  let accessToken = cookieStore.get('spotify_access_token')?.value;
  const refreshToken = cookieStore.get('spotify_refresh_token')?.value;

  if (!accessToken && !refreshToken) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const path = '/me/top/artists?limit=5&time_range=short_term';
  let { data, status } = await spotifyFetch<TopArtistsResponse>(path, accessToken ?? '');

  if (status === 401 && refreshToken) {
    const refreshed = await refreshAccessToken(refreshToken);
    if (!refreshed) return NextResponse.json({ error: 'Token refresh failed' }, { status: 401 });
    accessToken = refreshed.access_token;
    const retry = await spotifyFetch<TopArtistsResponse>(path, accessToken);
    data = retry.data;
    status = retry.status;
  }

  if (!data) return NextResponse.json({ error: 'Spotify error' }, { status });

  const response = NextResponse.json(data);
  if (accessToken) {
    response.cookies.set('spotify_access_token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 3600,
    });
  }
  return response;
}

export const dynamic = 'force-dynamic';
