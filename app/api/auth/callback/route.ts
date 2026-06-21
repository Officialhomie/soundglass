import { NextRequest, NextResponse } from 'next/server';

const TOKEN_ENDPOINT = 'https://accounts.spotify.com/api/token';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL!;

  if (error) {
    return NextResponse.redirect(`${baseUrl}/?error=${encodeURIComponent(error)}`);
  }

  const storedState = request.cookies.get('spotify_oauth_state')?.value;

  if (!code || !state || state !== storedState) {
    return NextResponse.redirect(`${baseUrl}/?error=state_mismatch`);
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID!;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET!;
  const redirectUri = `${baseUrl}/api/auth/callback`;
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

  const tokenRes = await fetch(TOKEN_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basic}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri,
    }),
  });

  if (!tokenRes.ok) {
    const body = await tokenRes.text();
    console.error('Token exchange failed:', body);
    return NextResponse.redirect(`${baseUrl}/?error=token_exchange_failed`);
  }

  const { access_token, refresh_token, expires_in } = await tokenRes.json();

  const response = NextResponse.redirect(`${baseUrl}/card`);

  const cookieOpts = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
  };

  response.cookies.set('spotify_access_token', access_token, {
    ...cookieOpts,
    maxAge: expires_in,
  });

  response.cookies.set('spotify_refresh_token', refresh_token, {
    ...cookieOpts,
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });

  // Clear the state cookie
  response.cookies.delete('spotify_oauth_state');

  return response;
}
