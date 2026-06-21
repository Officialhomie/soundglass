'use client';

import { useEffect, useRef } from 'react';

interface EqualizerBarsProps {
  isPlaying: boolean;
  color?: string;
}

const HEIGHTS = [14, 22, 10, 28, 18, 8, 24, 16, 20, 12];

export default function EqualizerBars({ isPlaying, color = '#1db954' }: EqualizerBarsProps) {
  const barsRef = useRef<(HTMLDivElement | null)[]>([]);
  const rafRef = useRef<number>(0);
  const targetsRef = useRef<number[]>(HEIGHTS.map(() => Math.random()));
  const currentRef = useRef<number[]>(HEIGHTS.map((h) => h / 34));

  useEffect(() => {
    if (!isPlaying) {
      cancelAnimationFrame(rafRef.current);
      barsRef.current.forEach((bar, i) => {
        if (bar) bar.style.height = `${HEIGHTS[i] * 0.4}px`;
      });
      return;
    }

    let lastChange = 0;

    function animate(ts: number) {
      if (ts - lastChange > 120 + Math.random() * 80) {
        targetsRef.current = targetsRef.current.map(() => 0.2 + Math.random() * 0.8);
        lastChange = ts;
      }

      currentRef.current = currentRef.current.map((cur, i) => {
        const target = targetsRef.current[i];
        return cur + (target - cur) * 0.18;
      });

      barsRef.current.forEach((bar, i) => {
        if (bar) bar.style.height = `${currentRef.current[i] * 34}px`;
      });

      rafRef.current = requestAnimationFrame(animate);
    }

    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isPlaying]);

  return (
    <div className="flex items-end gap-[3px]" style={{ height: 34 }}>
      {HEIGHTS.map((_, i) => (
        <div
          key={i}
          ref={(el) => { barsRef.current[i] = el; }}
          className="rounded-sm transition-none"
          style={{
            width: 4,
            height: HEIGHTS[i] * 0.4,
            background: color,
            borderRadius: 2,
          }}
        />
      ))}
    </div>
  );
}
