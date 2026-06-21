# Soundglass

A liquid-glass card powered by your real Spotify listening data. Your top track's album art is refracted through a WebGL shader as the background — every card is unique to you.

## Setup

### 1. Create a Spotify Developer App

1. Go to [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard)
2. Log in and click **Create App**
3. Fill in:
   - **App name**: Soundglass (or anything)
   - **Redirect URI**: `http://localhost:3000/api/auth/callback`
4. Copy your **Client ID** and **Client Secret**

### 2. Configure environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and fill in your credentials:

```bash
SPOTIFY_CLIENT_ID=your_client_id_here
SPOTIFY_CLIENT_SECRET=your_client_secret_here
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

### 3. Install dependencies and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and click **Connect Spotify**.

## Deploying to Vercel

1. Push to GitHub
2. Import in [vercel.com](https://vercel.com)
3. Add environment variables in the Vercel dashboard
4. Update your Spotify App's Redirect URI to `https://your-domain.vercel.app/api/auth/callback`

## Features

- Liquid-glass WebGL shader with real-time refraction
- Album art of your #1 most-played track as the background
- Top 3 artists with genre chips
- Top 3 tracks with animated waveform bars
- Live "Now Playing" with animated equaliser bars
- Draggable card
- Signature pad — sign and download your card as a PNG
- Whiteness / frosted glass slider
