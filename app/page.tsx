import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-black text-white overflow-hidden relative flex items-center justify-center">
      {/* Ambient gradient background */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute rounded-full blur-[120px] opacity-30"
          style={{ width: 600, height: 600, background: '#1db954', top: '-10%', left: '-10%' }}
        />
        <div
          className="absolute rounded-full blur-[120px] opacity-20"
          style={{ width: 500, height: 500, background: '#b31db9', bottom: '-5%', right: '-5%' }}
        />
        <div
          className="absolute rounded-full blur-[100px] opacity-15"
          style={{ width: 400, height: 400, background: '#1d5ab9', top: '40%', right: '20%' }}
        />
      </div>

      <div className="relative z-10 flex flex-col lg:flex-row items-center gap-16 px-8 max-w-6xl w-full">

        {/* Left: copy */}
        <div className="flex-1 max-w-lg">
          {/* Spotify badge */}
          <div
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 mb-8 text-sm font-bold"
            style={{
              background: 'rgba(29,185,84,0.12)',
              border: '1px solid rgba(29,185,84,0.35)',
              color: '#1db954',
            }}
          >
            <svg viewBox="0 0 168 168" className="w-4 h-4 fill-[#1db954]">
              <path d="M84 0C37.6 0 0 37.6 0 84s37.6 84 84 84 84-37.6 84-84S130.4 0 84 0zm38.6 121.1c-1.5 2.5-4.8 3.3-7.3 1.8-20-12.2-45.2-15-74.9-8.2-2.9.7-5.7-1.1-6.4-4-.7-2.9 1.1-5.7 4-6.4 32.5-7.4 60.4-4.2 82.8 9.5 2.5 1.5 3.3 4.8 1.8 7.3zm10.3-22.9c-1.9 3.1-5.9 4.1-9 2.2-22.9-14.1-57.8-18.2-84.9-9.9-3.5 1.1-7.2-.9-8.3-4.4-1.1-3.5.9-7.2 4.4-8.3 30.9-9.4 69.4-4.8 95.6 11.4 3.1 1.9 4.1 5.9 2.2 9zm.9-23.8c-27.5-16.3-72.9-17.8-99.2-9.8-4.2 1.3-8.6-1.1-9.9-5.2-1.3-4.2 1.1-8.6 5.2-9.9 30.2-9.1 80.4-7.4 112.1 11.4 3.7 2.2 5 7 2.8 10.7-2.2 3.8-7 5-10.7 2.8z" />
            </svg>
            Powered by Spotify
          </div>

          <h1
            className="font-extrabold leading-tight mb-6"
            style={{ fontSize: 'clamp(36px, 5vw, 64px)' }}
          >
            Your music,<br />
            <span
              className="bg-clip-text text-transparent"
              style={{ backgroundImage: 'linear-gradient(135deg, #1db954, #b31db9)' }}
            >
              liquid glass&rsquo;d
            </span>
          </h1>

          <p className="text-lg leading-relaxed mb-8 opacity-80 font-medium">
            Connect Spotify and get a stunning glass card with your real listening data —
            top artists, top tracks, genre DNA, and what&rsquo;s playing right now.
            Your #1 track&rsquo;s album art becomes the live refracted background.
          </p>

          {/* Feature pills */}
          <div className="flex flex-wrap gap-3 mb-10">
            {[
              '🎤 Top artists this month',
              '🎶 Top tracks',
              '🌊 Genre DNA',
              '▶ Live now playing',
              '✍ Sign & download',
            ].map((f) => (
              <span
                key={f}
                className="rounded-full px-4 py-1.5 text-sm font-semibold"
                style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)' }}
              >
                {f}
              </span>
            ))}
          </div>

          {/* CTA */}
          <Link
            href="/api/auth/login"
            className="inline-flex items-center gap-3 rounded-full font-extrabold text-lg px-8 py-4 transition-transform hover:-translate-y-1 active:translate-y-0.5"
            style={{
              background: '#1db954',
              color: '#000',
              boxShadow: '0 12px 32px rgba(29,185,84,0.35)',
            }}
          >
            <svg viewBox="0 0 168 168" className="w-5 h-5 fill-black">
              <path d="M84 0C37.6 0 0 37.6 0 84s37.6 84 84 84 84-37.6 84-84S130.4 0 84 0zm38.6 121.1c-1.5 2.5-4.8 3.3-7.3 1.8-20-12.2-45.2-15-74.9-8.2-2.9.7-5.7-1.1-6.4-4-.7-2.9 1.1-5.7 4-6.4 32.5-7.4 60.4-4.2 82.8 9.5 2.5 1.5 3.3 4.8 1.8 7.3zm10.3-22.9c-1.9 3.1-5.9 4.1-9 2.2-22.9-14.1-57.8-18.2-84.9-9.9-3.5 1.1-7.2-.9-8.3-4.4-1.1-3.5.9-7.2 4.4-8.3 30.9-9.4 69.4-4.8 95.6 11.4 3.1 1.9 4.1 5.9 2.2 9zm.9-23.8c-27.5-16.3-72.9-17.8-99.2-9.8-4.2 1.3-8.6-1.1-9.9-5.2-1.3-4.2 1.1-8.6 5.2-9.9 30.2-9.1 80.4-7.4 112.1 11.4 3.7 2.2 5 7 2.8 10.7-2.2 3.8-7 5-10.7 2.8z" />
            </svg>
            Connect Spotify
          </Link>

          <p className="mt-4 text-xs opacity-40 font-medium">
            No data is stored. Tokens live in your browser cookies only.
          </p>
        </div>

        {/* Right: mockup card preview */}
        <div className="flex-shrink-0 hidden lg:block">
          <div
            className="relative"
            style={{ width: 300, height: 520 }}
          >
            {/* Glowing backdrop */}
            <div
              className="absolute inset-0 rounded-[34px] blur-2xl opacity-40"
              style={{ background: 'linear-gradient(135deg, #1db954, #b31db9)' }}
            />

            {/* Glass card mockup */}
            <div
              className="absolute inset-0 rounded-[34px] flex flex-col items-center p-6 gap-4"
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.25)',
                backdropFilter: 'blur(20px)',
                boxShadow: '0 24px 60px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.2)',
              }}
            >
              {/* Fake avatar */}
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-3xl"
                style={{
                  background: 'linear-gradient(135deg,#1db954,#0a8a37)',
                  border: '3px solid rgba(255,255,255,0.8)',
                  boxShadow: '0 8px 20px rgba(0,0,0,0.3)',
                }}
              >
                🎵
              </div>

              <div className="text-center">
                <div className="font-extrabold text-xl">Your Name</div>
                <div className="text-sm opacity-60 font-semibold mt-1">indie pop · lo-fi · jazz</div>
              </div>

              {/* Artist list mock */}
              <div
                className="w-full rounded-[15px] p-3"
                style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.2)' }}
              >
                <div className="text-xs font-bold mb-2 opacity-60 tracking-wider">TOP ARTISTS</div>
                {['Your #1 Artist', 'Your #2 Artist', 'Your #3 Artist'].map((a, i) => (
                  <div key={a} className="flex items-center gap-2 py-1">
                    <span className="text-xs opacity-40 font-bold w-4">{i + 1}</span>
                    <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs">🎤</div>
                    <span className="text-sm font-semibold opacity-90">{a}</span>
                  </div>
                ))}
              </div>

              {/* Equalizer mock */}
              <div
                className="w-full rounded-[15px] p-3 flex items-center gap-3"
                style={{ background: 'rgba(29,185,84,0.08)', border: '1px solid rgba(29,185,84,0.25)' }}
              >
                <div className="flex gap-[3px] items-end" style={{ height: 20 }}>
                  {[8, 14, 6, 18, 10].map((h, i) => (
                    <div
                      key={i}
                      className="rounded-sm bg-[#1db954] animate-bounce"
                      style={{ width: 3, height: h, animationDelay: `${i * 0.1}s` }}
                    />
                  ))}
                </div>
                <div>
                  <div className="text-[#1db954] text-xs font-bold tracking-wider">NOW PLAYING</div>
                  <div className="text-xs font-semibold opacity-80">Your current track</div>
                </div>
              </div>

              {/* Sign here line */}
              <div className="w-full mt-auto">
                <div
                  className="w-full rounded-[15px] p-3"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.15)' }}
                >
                  <div className="text-[10px] font-extrabold tracking-[2px] opacity-60 mb-2">SIGNATURE</div>
                  <div className="italic text-sm opacity-40 text-center">sign here ✎</div>
                  <div className="mt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.3)' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
