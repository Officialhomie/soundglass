// Spotify API types and typed fetch helpers.
// All calls go through the /api/spotify/* proxy routes (not directly from client).

export interface SpotifyImage {
  url: string;
  width: number;
  height: number;
}

export interface SpotifyProfile {
  id: string;
  display_name: string;
  email: string;
  followers: { total: number };
  images: SpotifyImage[];
  product: string;
  country: string;
}

export interface SpotifyArtist {
  id: string;
  name: string;
  genres: string[];
  images: SpotifyImage[];
  popularity: number;
  external_urls: { spotify: string };
}

export interface SpotifyTrack {
  id: string;
  name: string;
  artists: { id: string; name: string }[];
  album: {
    name: string;
    images: SpotifyImage[];
  };
  duration_ms: number;
  external_urls: { spotify: string };
}

export interface TopArtistsResponse {
  items: SpotifyArtist[];
  total: number;
}

export interface TopTracksResponse {
  items: SpotifyTrack[];
  total: number;
}

export interface NowPlayingResponse {
  is_playing: boolean;
  item: SpotifyTrack | null;
  progress_ms: number;
}

// ---- Server-side helpers (used in API routes only) ----

const SPOTIFY_API = 'https://api.spotify.com/v1';
const TOKEN_ENDPOINT = 'https://accounts.spotify.com/api/token';

export async function refreshAccessToken(refreshToken: string): Promise<{
  access_token: string;
  expires_in: number;
} | null> {
  const clientId = process.env.SPOTIFY_CLIENT_ID!;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET!;
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

  const res = await fetch(TOKEN_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basic}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    }),
  });

  if (!res.ok) return null;
  return res.json();
}

export async function spotifyFetch<T>(
  path: string,
  accessToken: string,
  options?: RequestInit
): Promise<{ data: T | null; status: number }> {
  const res = await fetch(`${SPOTIFY_API}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(options?.headers ?? {}),
    },
  });
  if (!res.ok) {
    return { data: null, status: res.status };
  }
  // 204 No Content (e.g. nothing currently playing)
  if (res.status === 204) {
    return { data: null, status: 204 };
  }
  const data: T = await res.json();
  return { data, status: res.status };
}
