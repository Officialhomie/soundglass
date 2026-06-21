'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import type { SpotifyProfile, SpotifyArtist, SpotifyTrack, NowPlayingResponse } from '@/lib/spotify';
import GlassCard, { type GlassCardHandle } from '@/components/GlassCard';

const WebGLCanvas = dynamic(() => import('@/components/WebGLCanvas'), { ssr: false });

interface SpotifyData {
  profile: SpotifyProfile;
  topArtists: SpotifyArtist[];
  topTracks: SpotifyTrack[];
  nowPlaying: NowPlayingResponse | null;
}

function computeInkRGB(_whiteness: number): [number, number, number] {
  return [255, 255, 255];
}

function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export default function CardPage() {
  const [data, setData] = useState<SpotifyData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [whiteness, setWhiteness] = useState(0);
  const [status, setStatus] = useState('');

  // Shared ref: both WebGLCanvas (for shader uniforms) and GlassCard (for drag) use this
  const cardDivRef = useRef<HTMLDivElement>(null);
  const cardHandleRef = useRef<GlassCardHandle>(null);

  const albumArtUrl = data?.topTracks?.[0]?.album?.images?.[0]?.url
    ? `/api/spotify/album-art?url=${encodeURIComponent(data.topTracks[0].album.images[0].url)}`
    : null;

  const inkRGB = computeInkRGB(whiteness);

  useEffect(() => {
    async function fetchAll() {
      try {
        const [profileRes, artistsRes, tracksRes, nowRes] = await Promise.all([
          fetch('/api/spotify/profile'),
          fetch('/api/spotify/top-artists'),
          fetch('/api/spotify/top-tracks'),
          fetch('/api/spotify/now-playing'),
        ]);

        if (profileRes.status === 401) {
          window.location.href = '/';
          return;
        }

        const [profile, artists, tracks, nowPlaying] = await Promise.all([
          profileRes.json(),
          artistsRes.ok ? artistsRes.json() : { items: [] },
          tracksRes.ok ? tracksRes.json() : { items: [] },
          nowRes.ok ? nowRes.json() : null,
        ]);

        setData({
          profile,
          topArtists: artists.items ?? [],
          topTracks: tracks.items ?? [],
          nowPlaying,
        });
      } catch (e) {
        setError('Failed to load your Spotify data. Please try again.');
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchAll();
  }, []);

  // Place card on right side after data loads
  useEffect(() => {
    if (!data || !cardDivRef.current) return;
    const card = cardDivRef.current;
    // Wait a tick for layout
    requestAnimationFrame(() => {
      const w = card.offsetWidth;
      const h = card.offsetHeight;
      card.style.left = `${Math.max(20, window.innerWidth - w - Math.max(40, window.innerWidth * 0.06))}px`;
      card.style.top = `${Math.max(16, (window.innerHeight - h) / 2)}px`;
    });
  }, [data]);

  const downloadCard = useCallback(() => {
    const card = cardDivRef.current;
    const glCanvas = document.querySelector<HTMLCanvasElement>('#glcanvas');
    if (!card || !glCanvas) return;

    const rect = card.getBoundingClientRect();
    const S = 2;
    const WANT_PAD = Math.round(rect.width * 0.16);
    const padL = Math.min(WANT_PAD, Math.max(0, Math.floor(rect.left)));
    const padR = Math.min(WANT_PAD, Math.max(0, Math.floor(glCanvas.width - rect.right)));
    const padT = Math.min(WANT_PAD, Math.max(0, Math.floor(rect.top)));
    const padB = Math.min(WANT_PAD, Math.max(0, Math.floor(glCanvas.height - rect.bottom)));

    const out = document.createElement('canvas');
    out.width = (rect.width + padL + padR) * S;
    out.height = (rect.height + padT + padB) * S;
    const ctx = out.getContext('2d')!;
    const ox = padL * S;
    const oy = padT * S;

    ctx.drawImage(
      glCanvas,
      rect.left - padL, rect.top - padT,
      rect.width + padL + padR, rect.height + padT + padB,
      0, 0, out.width, out.height,
    );

    const ink = inkRGB.join(',');

    card.querySelectorAll<HTMLElement>('[data-dl]').forEach((el) => {
      const kind = el.dataset.dl;
      const r = el.getBoundingClientRect();
      const x = (r.left - rect.left) * S + ox;
      const y = (r.top - rect.top) * S + oy;
      const w = r.width * S;
      const h = r.height * S;

      if (kind === 'panel') {
        const br = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 15;
        roundRectPath(ctx, x, y, w, h, br * S);
        ctx.fillStyle = `rgba(${ink},0.08)`;
        ctx.fill();
        ctx.strokeStyle = `rgba(${ink},0.45)`;
        ctx.lineWidth = 1.5 * S;
        ctx.stroke();
      } else if (kind === 'text') {
        const cs = getComputedStyle(el);
        const fs = parseFloat(cs.fontSize);
        ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${fs * S}px ${cs.fontFamily}`;
        ctx.fillStyle = `rgb(${ink})`;
        ctx.textBaseline = 'middle';
        const textAlign = cs.textAlign as CanvasTextAlign;
        ctx.textAlign = textAlign === 'center' ? 'center' : 'left';
        const textX = textAlign === 'center' ? x + w / 2 : x;
        ctx.fillText(el.textContent?.trim() ?? '', textX, y + h / 2);
      } else if (kind === 'canvas') {
        ctx.drawImage(el as HTMLCanvasElement, x, y, w, h);
      } else if (kind === 'avatar') {
        ctx.save();
        ctx.beginPath();
        ctx.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = '#f1f5f9';
        ctx.fillRect(x, y, w, h);
        const avatarImgEl = card.querySelector<HTMLImageElement>('img[alt]');
        if (avatarImgEl) {
          try { ctx.drawImage(avatarImgEl, x, y, w, h); } catch { /* CORS */ }
        }
        ctx.restore();
        ctx.beginPath();
        ctx.arc(x + w / 2, y + h / 2, w / 2 - 2, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        ctx.lineWidth = 4 * S;
        ctx.stroke();
      }
    });

    try {
      const a = document.createElement('a');
      const name = data?.profile.display_name?.replace(/\s+/g, '-').toLowerCase() ?? 'my';
      a.download = `${name}-soundglass.png`;
      a.href = out.toDataURL('image/png');
      a.click();
      setStatus('Card downloaded ✓');
    } catch {
      setStatus('Download failed — try a custom background for full CORS compatibility.');
    }
  }, [inkRGB, data]);

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black">
        <div className="text-white text-center">
          <div className="flex gap-1 justify-center mb-4 items-end" style={{ height: 40 }}>
            {[18, 28, 14, 34, 22].map((h, i) => (
              <div
                key={i}
                className="w-1.5 rounded-sm bg-[#1db954] animate-bounce"
                style={{ height: h, animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </div>
          <p className="font-semibold opacity-70">Loading your music...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black">
        <div className="text-center text-white p-8 max-w-sm">
          <p className="text-lg font-bold mb-4">{error ?? 'Something went wrong'}</p>
          <a href="/" className="px-6 py-3 bg-[#1db954] text-black font-extrabold rounded-full inline-block">
            Go back
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black">
      {/* Full-screen WebGL canvas — id="glcanvas" used by download */}
      <WebGLCanvas
        imageUrl={albumArtUrl}
        cardRef={cardDivRef}
        whiteness={whiteness}
      />

      {/* Left glass control panel */}
      <div
        className="absolute z-[4]"
        style={{
          left: '6vw',
          top: '50%',
          transform: 'translateY(-50%)',
          width: 'clamp(300px, 34vw, 420px)',
          padding: '28px 30px 26px',
          borderRadius: 26,
          maxHeight: '92vh',
          overflowY: 'auto',
          background: 'rgba(255,255,255,0.1)',
          border: '1px solid rgba(255,255,255,0.3)',
          boxShadow: '0 24px 60px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,255,255,0.35)',
          backdropFilter: 'blur(22px) saturate(1.2)',
          WebkitBackdropFilter: 'blur(22px) saturate(1.2)',
          color: '#fff',
        }}
      >
        <h1 className="m-0 mb-2 font-extrabold" style={{ fontSize: 'clamp(20px,1.8vw,26px)' }}>
          Your Soundglass Card
        </h1>
        <p className="m-0 mb-5 opacity-90 font-semibold" style={{ fontSize: 'clamp(13px,1.1vw,15px)', lineHeight: 1.45 }}>
          Your Spotify listening identity, liquid-glass&rsquo;d. Drag the card, sign it, then download.
        </p>

        {/* Now playing indicator */}
        {data.nowPlaying?.is_playing && data.nowPlaying.item && (
          <div
            className="rounded-2xl p-3 mb-4 flex items-center gap-3"
            style={{ background: 'rgba(29,185,84,0.12)', border: '1px solid rgba(29,185,84,0.35)' }}
          >
            <div className="flex gap-[3px] items-end shrink-0" style={{ height: 20 }}>
              {[8, 14, 6, 18, 10].map((h, i) => (
                <div
                  key={i}
                  className="rounded-sm bg-[#1db954] animate-bounce"
                  style={{ width: 3, height: h, animationDelay: `${i * 0.12}s` }}
                />
              ))}
            </div>
            <div className="min-w-0">
              <div className="text-[#1db954] font-bold text-[12px] tracking-wider">NOW PLAYING</div>
              <div className="text-white font-semibold text-[13px] truncate">{data.nowPlaying.item.name}</div>
            </div>
          </div>
        )}

        {/* Whiteness slider */}
        <div className="flex justify-between items-baseline mb-2">
          <span className="text-sm font-bold">Card liquidness</span>
          <span className="text-xs font-bold opacity-90">{whiteness}%</span>
        </div>
        <input
          type="range" min={0} max={100} value={whiteness}
          onChange={(e) => setWhiteness(Number(e.target.value))}
          className="w-full mb-5 cursor-pointer"
        />

        {/* Download */}
        <button
          onClick={downloadCard}
          className="w-full h-[50px] rounded-2xl flex items-center justify-center gap-2 font-extrabold text-[16px] cursor-pointer transition-transform hover:-translate-y-px active:translate-y-px"
          style={{ background: '#fff', color: '#12233b', border: 0, boxShadow: '0 10px 26px rgba(0,0,0,0.22)' }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#12233b" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v12" /><path d="M6 11l6 6 6-6" /><path d="M4 21h16" />
          </svg>
          Download card
        </button>
        {status && <p className="text-[12px] mt-2 font-semibold opacity-90">{status}</p>}

        <div className="mt-6 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.15)' }}>
          <a href="/" className="text-[13px] font-semibold opacity-60 hover:opacity-100 transition-opacity">
            ← Back / Sign out
          </a>
        </div>
      </div>

      {/* The glass card — transparent HTML overlay, draggable */}
      <GlassCard
        ref={cardHandleRef}
        cardDivRef={cardDivRef}
        profile={data.profile}
        topArtists={data.topArtists}
        topTracks={data.topTracks}
        nowPlaying={data.nowPlaying}
        inkRGB={inkRGB}
      />

      <p
        className="fixed bottom-4 left-4 z-10 m-0 text-[12px] font-semibold"
        style={{
          padding: '8px 14px',
          borderRadius: 12,
          background: 'rgba(255,255,255,0.08)',
          border: '1px solid rgba(255,255,255,0.2)',
          backdropFilter: 'blur(12px)',
          color: 'rgba(255,255,255,0.7)',
        }}
      >
        Soundglass
      </p>
    </div>
  );
}
