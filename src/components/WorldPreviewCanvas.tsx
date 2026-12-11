import { useEffect, useRef } from 'react';
import { drawWorldThumbnail } from '../canvas/drawWorld';
import { WorldId } from '../types/game';

interface WorldPreviewCanvasProps {
  world: WorldId;
}

export function WorldPreviewCanvas({ world }: WorldPreviewCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const width = 104;
    const height = 52;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const start = performance.now();
    const render = (now: number) => {
      const t = (now - start) / 1000;
      drawWorldThumbnail(ctx, world, width, height, t);
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [world]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full max-w-[104px] h-[52px] mx-auto block rounded-lg border border-slate-900/15 pointer-events-none"
      aria-hidden="true"
    />
  );
}
