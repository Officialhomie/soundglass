'use client';

import { forwardRef, useRef, useImperativeHandle, useMemo } from 'react';
import Image from 'next/image';
import type { SpotifyProfile, SpotifyArtist, SpotifyTrack, NowPlayingResponse } from '@/lib/spotify';
import EqualizerBars from './EqualizerBars';
import SignaturePad, { type SignaturePadHandle } from './SignaturePad';

interface GlassCardProps {
  profile: SpotifyProfile;
  topArtists: SpotifyArtist[];
  topTracks: SpotifyTrack[];
  nowPlaying: NowPlayingResponse | null;
  inkRGB: [number, number, number];
  // Exposed so the parent can pass the ref it also uses for WebGL
  cardDivRef: React.RefObject<HTMLDivElement | null>;
}

export interface GlassCardHandle {
  getSignaturePad: () => SignaturePadHandle | null;
}

function fmt(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
  return String(n);
}

function msToMin(ms: number): string {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

const GlassCard = forwardRef<GlassCardHandle, GlassCardProps>(
  ({ profile, topArtists, topTracks, nowPlaying, inkRGB, cardDivRef }, ref) => {
    const sigRef = useRef<SignaturePadHandle>(null);
    const dragRef = useRef<{ dx: number; dy: number } | null>(null);

    useImperativeHandle(ref, () => ({
      getSignaturePad: () => sigRef.current,
    }));

    const inkStyle = `rgb(${inkRGB.join(',')})`;
    const inkBorder = `rgba(${inkRGB.join(',')},0.45)`;
    const inkBg = `rgba(${inkRGB.join(',')},0.07)`;

    const primaryGenre = useMemo(() => {
      const genres: Record<string, number> = {};
      topArtists.forEach((a) => a.genres.forEach((g) => { genres[g] = (genres[g] ?? 0) + 1; }));
      const sorted = Object.entries(genres).sort((a, b) => b[1] - a[1]);
      return sorted.slice(0, 3).map(([g]) => g).join(' · ') || 'music lover';
    }, [topArtists]);

    const avatarUrl = profile.images?.[0]?.url ?? null;

    const panelStyle: React.CSSProperties = {
      borderRadius: 15,
      padding: '12px 14px',
      marginBottom: 14,
      border: `1px solid ${inkBorder}`,
      background: inkBg,
      color: inkStyle,
    };

    return (
      <div
        id="glass-card"
        ref={cardDivRef}
        className="absolute select-none touch-none"
        style={{
          width: 'clamp(300px, 29vw, 375px)',
          padding: '26px 24px 22px',
          zIndex: 6,
          borderRadius: 34,
          color: inkStyle,
          cursor: dragRef.current ? 'grabbing' : 'grab',
        }}
        onPointerDown={(e) => {
          const target = e.target as HTMLElement;
          if (target.closest('a, button, canvas, input')) return;
          if (!cardDivRef.current) return;
          dragRef.current = {
            dx: e.clientX - cardDivRef.current.offsetLeft,
            dy: e.clientY - cardDivRef.current.offsetTop,
          };
          cardDivRef.current.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!dragRef.current || !cardDivRef.current) return;
          const card = cardDivRef.current;
          let nx = e.clientX - dragRef.current.dx;
          let ny = e.clientY - dragRef.current.dy;
          nx = Math.min(Math.max(nx, 8), window.innerWidth - card.offsetWidth - 8);
          ny = Math.min(Math.max(ny, 8), window.innerHeight - card.offsetHeight - 8);
          card.style.left = `${nx}px`;
          card.style.top = `${ny}px`;
        }}
        onPointerUp={() => { dragRef.current = null; }}
      >
        {/* Avatar */}
        <div
          data-dl="avatar"
          id="avatarImg"
          className="mx-auto mb-3 overflow-hidden"
          style={{
            width: 88, height: 88, borderRadius: '50%',
            background: '#f1f5f9',
            border: '3px solid rgba(255,255,255,0.85)',
            boxShadow: '0 10px 26px rgba(0,0,0,0.18)',
          }}
        >
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt={profile.display_name}
              width={88}
              height={88}
              className="w-full h-full object-cover block"
              crossOrigin="anonymous"
              draggable={false}
              unoptimized
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-3xl bg-[#1db954]">🎵</div>
          )}
        </div>

        {/* Name */}
        <h2 data-dl="text" className="m-0 text-[28px] font-extrabold text-center leading-tight">{profile.display_name}</h2>
        <div data-dl="text" className="text-[15px] font-bold text-center opacity-95 mb-2">{fmt(profile.followers.total)} followers</div>

        {/* Genre DNA */}
        <p data-dl="text" className="text-[13px] font-semibold text-center mb-4 opacity-90 leading-snug max-w-[260px] mx-auto">
          {primaryGenre}
        </p>

        {/* Top Artists */}
        <div data-dl="panel" style={panelStyle}>
          <div className="flex justify-between items-center mb-2">
            <span data-dl="text" className="text-[14px] font-bold">Top Artists</span>
            <span data-dl="text" className="text-[12px] font-bold opacity-70">this month</span>
          </div>
          <div className="flex flex-col gap-[6px]">
            {topArtists.slice(0, 3).map((artist, i) => (
              <div key={artist.id} className="flex items-center gap-2">
                <span data-dl="text" className="text-[12px] font-extrabold opacity-50 w-4 shrink-0">{i + 1}</span>
                <div
                  className="w-7 h-7 rounded-full overflow-hidden shrink-0 bg-white/10"
                  style={{ border: `1px solid ${inkBorder}` }}
                >
                  {artist.images?.[0] && (
                    <Image
                      src={artist.images[0].url}
                      alt={artist.name}
                      width={28}
                      height={28}
                      className="w-full h-full object-cover"
                      crossOrigin="anonymous"
                      unoptimized
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div data-dl="text" className="text-[13px] font-bold truncate">{artist.name}</div>
                  {artist.genres[0] && (
                    <div data-dl="text" className="text-[11px] opacity-60 truncate">{artist.genres[0]}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Tracks */}
        <div data-dl="panel" style={panelStyle}>
          <div className="flex justify-between items-center mb-2">
            <span data-dl="text" className="text-[14px] font-bold">Top Tracks</span>
            <span data-dl="text" className="text-[12px] font-bold opacity-70">this month</span>
          </div>
          <div className="flex flex-col gap-[6px]">
            {topTracks.slice(0, 3).map((track, i) => (
              <div key={track.id} className="flex items-center gap-2">
                <span data-dl="text" className="text-[12px] font-extrabold opacity-50 w-4 shrink-0">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div data-dl="text" className="text-[13px] font-bold truncate">{track.name}</div>
                  <div data-dl="text" className="text-[11px] opacity-60 truncate">{track.artists[0]?.name}</div>
                </div>
                <span data-dl="text" className="text-[11px] opacity-50 shrink-0">{msToMin(track.duration_ms)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Now Playing */}
        {nowPlaying?.is_playing && nowPlaying.item && (
          <div data-dl="panel" style={{ ...panelStyle, marginBottom: 14 }}>
            <div className="flex items-center gap-2 mb-1">
              <EqualizerBars isPlaying={true} color="#1db954" />
              <span data-dl="text" className="text-[13px] font-bold text-[#1db954]">Now Playing</span>
            </div>
            <div data-dl="text" className="text-[13px] font-bold truncate">{nowPlaying.item.name}</div>
            <div data-dl="text" className="text-[11px] opacity-60 truncate">{nowPlaying.item.artists[0]?.name}</div>
          </div>
        )}

        {/* Signature */}
        <div data-dl="panel" style={{ ...panelStyle, marginBottom: 0 }}>
          <div className="flex justify-between items-center mb-1">
            <span data-dl="text" className="text-[12px] font-extrabold tracking-[2px]" style={{ color: inkStyle }}>
              SIGNATURE
            </span>
            <button
              className="rounded-full px-3 py-1 text-[13px] font-bold cursor-pointer"
              style={{ border: `1px solid ${inkBorder}`, background: inkBg, color: inkStyle }}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => sigRef.current?.clear()}
            >
              Clear
            </button>
          </div>
          <SignaturePad ref={sigRef} inkRGB={inkRGB} />
          <div style={{ height: 0, borderBottom: `1.5px solid ${inkBorder}`, margin: '0 4px' }} />
        </div>

        {/* Meta pills */}
        <div className="flex gap-[10px] mt-[14px]">
          <div
            data-dl="panel"
            className="flex-1 h-[46px] rounded-full flex items-center justify-center gap-2 text-[14px] font-bold px-3 overflow-hidden"
            style={{ border: `1px solid ${inkBorder}`, background: inkBg, color: inkStyle }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 shrink-0">
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </svg>
            <span data-dl="text" className="truncate">{topTracks[0]?.name ?? 'Spotify'}</span>
          </div>
          <div
            data-dl="panel"
            className="flex-1 h-[46px] rounded-full flex items-center justify-center gap-2 text-[14px] font-bold px-3"
            style={{ border: `1px solid ${inkBorder}`, background: inkBg, color: inkStyle }}
          >
            <svg viewBox="0 0 168 168" className="w-4 h-4 shrink-0 fill-current">
              <path d="M84 0C37.6 0 0 37.6 0 84s37.6 84 84 84 84-37.6 84-84S130.4 0 84 0zm38.6 121.1c-1.5 2.5-4.8 3.3-7.3 1.8-20-12.2-45.2-15-74.9-8.2-2.9.7-5.7-1.1-6.4-4-.7-2.9 1.1-5.7 4-6.4 32.5-7.4 60.4-4.2 82.8 9.5 2.5 1.5 3.3 4.8 1.8 7.3zm10.3-22.9c-1.9 3.1-5.9 4.1-9 2.2-22.9-14.1-57.8-18.2-84.9-9.9-3.5 1.1-7.2-.9-8.3-4.4-1.1-3.5.9-7.2 4.4-8.3 30.9-9.4 69.4-4.8 95.6 11.4 3.1 1.9 4.1 5.9 2.2 9zm.9-23.8c-27.5-16.3-72.9-17.8-99.2-9.8-4.2 1.3-8.6-1.1-9.9-5.2-1.3-4.2 1.1-8.6 5.2-9.9 30.2-9.1 80.4-7.4 112.1 11.4 3.7 2.2 5 7 2.8 10.7-2.2 3.8-7 5-10.7 2.8z"/>
            </svg>
            <span data-dl="text">{profile.product === 'premium' ? 'Premium' : 'Free'}</span>
          </div>
        </div>
      </div>
    );
  }
);

GlassCard.displayName = 'GlassCard';
export default GlassCard;
