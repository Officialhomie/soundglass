'use client';

import { useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';

interface SignaturePadProps {
  inkRGB: [number, number, number];
}

export interface SignaturePadHandle {
  clear: () => void;
  getCanvas: () => HTMLCanvasElement | null;
}

const SignaturePad = forwardRef<SignaturePadHandle, SignaturePadProps>(({ inkRGB }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokesRef = useRef<[number, number][][]>([]);
  const curStrokeRef = useRef<[number, number][] | null>(null);
  const placeholderRef = useRef<HTMLDivElement>(null);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    ctx.strokeStyle = `rgba(${inkRGB.join(',')},0.95)`;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const stroke of strokesRef.current) {
      if (stroke.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(stroke[0][0], stroke[0][1]);
      for (let i = 1; i < stroke.length; i++) ctx.lineTo(stroke[i][0], stroke[i][1]);
      ctx.stroke();
    }
  }, [inkRGB]);

  const resize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = w * 2;
    canvas.height = h * 2;
    redraw();
  }, [redraw]);

  useEffect(() => {
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [resize]);

  // Re-draw when ink colour changes (whiteness slider)
  useEffect(() => { redraw(); }, [redraw]);

  useImperativeHandle(ref, () => ({
    clear() {
      strokesRef.current = [];
      redraw();
      if (placeholderRef.current) placeholderRef.current.style.display = 'flex';
    },
    getCanvas: () => canvasRef.current,
  }));

  const getPos = (e: React.PointerEvent): [number, number] => {
    const r = canvasRef.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };

  return (
    <div className="relative" style={{ height: 72 }}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full cursor-crosshair touch-none"
        onPointerDown={(e) => {
          e.stopPropagation();
          (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
          curStrokeRef.current = [getPos(e)];
          strokesRef.current.push(curStrokeRef.current);
          if (placeholderRef.current) placeholderRef.current.style.display = 'none';
        }}
        onPointerMove={(e) => {
          if (!curStrokeRef.current) return;
          curStrokeRef.current.push(getPos(e));
          redraw();
        }}
        onPointerUp={() => { curStrokeRef.current = null; }}
      />
      <div
        ref={placeholderRef}
        className="absolute inset-0 flex items-center justify-center italic text-sm font-semibold opacity-80 pointer-events-none"
        style={{ color: `rgb(${inkRGB.join(',')})` }}
      >
        sign here ✎
      </div>
    </div>
  );
});

SignaturePad.displayName = 'SignaturePad';
export default SignaturePad;
