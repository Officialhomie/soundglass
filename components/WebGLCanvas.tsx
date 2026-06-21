'use client';

import { useEffect, useRef, useCallback } from 'react';
import { VERT_SHADER, FRAG_SHADER } from '@/lib/shader';

interface WebGLCanvasProps {
  imageUrl: string | null;
  cardRef: React.RefObject<HTMLDivElement | null>;
  whiteness: number;
}

function createShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('Shader error:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function WebGLCanvas({ imageUrl, cardRef, whiteness }: WebGLCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glRef = useRef<WebGLRenderingContext | null>(null);
  const uniformsRef = useRef<{
    resolution: WebGLUniformLocation | null;
    imgRes: WebGLUniformLocation | null;
    cardPos: WebGLUniformLocation | null;
    cardHalf: WebGLUniformLocation | null;
    white: WebGLUniformLocation | null;
    texture: WebGLUniformLocation | null;
  } | null>(null);
  const textureRef = useRef<WebGLTexture | null>(null);
  const imgSizeRef = useRef<{ w: number; h: number }>({ w: 1600, h: 900 });
  const rafRef = useRef<number>(0);
  const whitenessRef = useRef(whiteness);

  whitenessRef.current = whiteness;

  const uploadTexture = useCallback((source: HTMLImageElement | HTMLCanvasElement, w: number, h: number) => {
    const gl = glRef.current;
    const tex = textureRef.current;
    if (!gl || !tex) return;
    imgSizeRef.current = { w, h };
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }, []);

  const proceduralBackground = useCallback(() => {
    const c = document.createElement('canvas');
    c.width = 1600;
    c.height = 900;
    const ctx = c.getContext('2d')!;
    const g = ctx.createLinearGradient(0, 0, 0, 900);
    g.addColorStop(0, '#0d1117');
    g.addColorStop(0.5, '#1a0d2e');
    g.addColorStop(1, '#0d2818');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1600, 900);

    // Draw subtle music-themed circles
    const colors = ['#1db954', '#b31db9', '#1d5ab9', '#b9841d'];
    for (let i = 0; i < 18; i++) {
      const x = Math.random() * 1600;
      const y = Math.random() * 900;
      const r = 40 + Math.random() * 120;
      const grd = ctx.createRadialGradient(x, y, 0, x, y, r);
      grd.addColorStop(0, colors[i % colors.length] + '33');
      grd.addColorStop(1, 'transparent');
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    uploadTexture(c, 1600, 900);
  }, [uploadTexture]);

  // Init WebGL once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true });
    if (!gl) return;
    glRef.current = gl;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const vert = createShader(gl, gl.VERTEX_SHADER, VERT_SHADER);
    const frag = createShader(gl, gl.FRAGMENT_SHADER, FRAG_SHADER);
    if (!vert || !frag) return;

    const program = gl.createProgram()!;
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const posLoc = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    uniformsRef.current = {
      resolution: gl.getUniformLocation(program, 'iResolution'),
      imgRes: gl.getUniformLocation(program, 'uImgRes'),
      cardPos: gl.getUniformLocation(program, 'uCardPos'),
      cardHalf: gl.getUniformLocation(program, 'uCardHalf'),
      white: gl.getUniformLocation(program, 'uWhite'),
      texture: gl.getUniformLocation(program, 'iChannel0'),
    };

    textureRef.current = gl.createTexture();
    proceduralBackground();

    function render() {
      const card = cardRef.current;
      if (!card || !gl || !uniformsRef.current) {
        rafRef.current = requestAnimationFrame(render);
        return;
      }

      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = canvas!.height - (rect.top + rect.height / 2);
      const U = uniformsRef.current;

      gl.viewport(0, 0, canvas!.width, canvas!.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform3f(U.resolution, canvas!.width, canvas!.height, 1.0);
      gl.uniform2f(U.imgRes, imgSizeRef.current.w, imgSizeRef.current.h);
      gl.uniform2f(U.cardPos, cx, cy);
      gl.uniform2f(U.cardHalf, rect.width / 2 + 4, rect.height / 2 + 4);
      gl.uniform1f(U.white, whitenessRef.current * 0.16);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, textureRef.current);
      gl.uniform1i(U.texture, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      rafRef.current = requestAnimationFrame(render);
    }
    rafRef.current = requestAnimationFrame(render);

    function onResize() {
      if (!canvas || !gl) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', onResize);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load new image texture whenever imageUrl changes
  useEffect(() => {
    if (!imageUrl) {
      proceduralBackground();
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => uploadTexture(img, img.naturalWidth, img.naturalHeight);
    img.onerror = () => proceduralBackground();
    img.src = imageUrl;
  }, [imageUrl, uploadTexture, proceduralBackground]);

  return (
    <canvas
      id="glcanvas"
      ref={canvasRef}
      className="fixed inset-0 block w-screen h-screen"
      style={{ zIndex: 0 }}
    />
  );
}
