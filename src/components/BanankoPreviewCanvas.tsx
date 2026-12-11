import { useEffect, useRef } from 'react';
import { drawBananko } from '../canvas/drawEntities';
import { WorldId } from '../types/game';

interface BanankoPreviewCanvasProps {
  world: WorldId;
}

export function BanankoPreviewCanvas({ world }: BanankoPreviewCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const width = 76;
    const height = 70;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const start = performance.now();

    const render = (now: number) => {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, width, height);

      const cycle = t % 3.0;
      const state: 'waiting' | 'winding' | 'thrown' =
        cycle > 2.2 ? 'winding' : cycle > 2.0 ? 'waiting' : 'waiting';

      drawBananko(ctx, {
        x: width * 0.52,
        y: height - 5,
        world,
        time: t,
        scale: 0.86,
        state,
        facingLeft: true,
      });

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [world]);

  return (
    <canvas
      ref={canvasRef}
      className="w-[76px] h-[70px] shrink-0 block pointer-events-none"
      aria-hidden="true"
    />
  );
}
