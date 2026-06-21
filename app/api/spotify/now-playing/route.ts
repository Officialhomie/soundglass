import { NextRequest, NextResponse } from 'next/server';
import { spotifyFetch, refreshAccessToken, NowPlayingResponse } from '@/lib/spotify';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
  const cookieStore = await cookies();
  let accessToken = cookieStore.get('spotify_access_token')?.value;
  const refreshToken = cookieStore.get('spotify_refresh_token')?.value;

  if (!accessToken && !refreshToken) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const path = '/me/player/currently-playing';
  let { data, status } = await spotifyFetch<NowPlayingResponse>(path, accessToken ?? '');

  if (status === 401 && refreshToken) {
    const refreshed = await refreshAccessToken(refreshToken);
    if (!refreshed) return NextResponse.json({ error: 'Token refresh failed' }, { status: 401 });
    accessToken = refreshed.access_token;
    const retry = await spotifyFetch<NowPlayingResponse>(path, accessToken);
    data = retry.data;
    status = retry.status;
  }

  // 204 = nothing currently playing
  if (status === 204 || !data) {
    return NextResponse.json({ is_playing: false, item: null, progress_ms: 0 });
  }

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
