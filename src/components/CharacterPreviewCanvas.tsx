import { useEffect, useRef } from 'react';
import { drawCharacter } from '../canvas/drawEntities';
import { CharacterId } from '../types/game';

interface CharacterPreviewCanvasProps {
  character: CharacterId;
  selected: boolean;
}

export function CharacterPreviewCanvas({
  character,
  selected,
}: CharacterPreviewCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const width = 88;
    const height = 68;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const start = performance.now();

    const render = (now: number) => {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, width, height);

      const bob = Math.sin(t * (selected ? 4.4 : 2.8)) * (selected ? 4.2 : 2.5);
      const wingPhase = t * (selected ? 11.5 : 7.5);
      const tilt = Math.sin(t * 2.8) * 0.08;
      // Periodic cute tongue flick for Skokica when selected
      const cycle = t % 2.8;
      const tongueTimer =
        character === 'skokica' && selected && cycle < 0.24 ? 0.24 - cycle : 0;

      drawCharacter(ctx, character, {
        x: width * 0.46,
        y: height * 0.54 + bob,
        rotation: tilt,
        wingPhase,
        time: t,
        scale: selected ? 1.06 : 0.96,
        tongueTimer,
      });

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [character, selected]);

  return (
    <canvas
      ref={canvasRef}
      className="w-[88px] h-[68px] mx-auto block pointer-events-none"
      aria-hidden="true"
    />
  );
}
