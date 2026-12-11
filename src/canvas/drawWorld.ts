import {
  AmbientParticle,
  GROUND_HEIGHT,
  LevelMilestone,
  Obstacle,
  PLAYABLE_HEIGHT,
  WorldId,
} from '../types/game';

export function createAmbientParticles(
  world: WorldId,
  width: number,
  height: number
): AmbientParticle[] {
  const count = world === 'antarktika' ? 38 : world === 'gozd' ? 22 : 16;
  const particles: AmbientParticle[] = [];
  const leafColors = ['#f59e0b', '#84cc16', '#22c55e', '#fb923c', '#eab308'];

  for (let i = 0; i < count; i++) {
    if (world === 'gozd') {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: -18 - Math.random() * 24,
        vy: 18 + Math.random() * 24,
        size: 5 + Math.random() * 5,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 2.4,
        swayPhase: Math.random() * Math.PI * 2,
        color: leafColors[i % leafColors.length],
        alpha: 0.78 + Math.random() * 0.22,
      });
    } else if (world === 'antarktika') {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: -15 - Math.random() * 20,
        vy: 28 + Math.random() * 34,
        size: 2.2 + Math.random() * 3.8,
        rotation: 0,
        vr: 0,
        swayPhase: Math.random() * Math.PI * 2,
        color: '#ffffff',
        alpha: 0.55 + Math.random() * 0.45,
      });
    } else {
      // Retro sparkles / mini pixel motes
      particles.push({
        x: Math.random() * width,
        y: Math.random() * (height * 0.8),
        vx: -24 - Math.random() * 20,
        vy: 0,
        size: 3 + Math.floor(Math.random() * 3),
        rotation: 0,
        vr: 0,
        swayPhase: Math.random() * Math.PI * 2,
        color: '#ffffff',
        alpha: 0.45 + Math.random() * 0.4,
      });
    }
  }
  return particles;
}

export function updateAmbientParticles(
  particles: AmbientParticle[],
  world: WorldId,
  dt: number,
  width: number,
  height: number,
  time: number
): void {
  for (const p of particles) {
    if (world === 'gozd') {
      p.x += (p.vx + Math.sin(time * 2 + p.swayPhase) * 14) * dt;
      p.y += p.vy * dt;
      p.rotation += p.vr * dt;
    } else if (world === 'antarktika') {
      p.x += (p.vx + Math.sin(time * 1.8 + p.swayPhase) * 16) * dt;
      p.y += p.vy * dt;
    } else {
      p.x += p.vx * dt;
      p.y += Math.sin(time * 2.5 + p.swayPhase) * 6 * dt;
    }

    if (p.x < -30) p.x = width + 25;
    if (p.y > height - GROUND_HEIGHT + 10) {
      p.y = -15;
      p.x = Math.random() * (width + 60);
    }
  }
}

export function drawWorldBackground(
  ctx: CanvasRenderingContext2D,
  world: WorldId,
  width: number,
  height: number,
  scrollX: number,
  time: number,
  ambientParticles: AmbientParticle[]
): void {
  if (world === 'gozd') {
    drawForestBackground(ctx, width, height, scrollX, time);
  } else if (world === 'antarktika') {
    drawAntarcticaBackground(ctx, width, height, scrollX, time);
  } else {
    drawRetroBackground(ctx, width, height, scrollX, time);
  }

  // Draw ambient weather/sky particles behind obstacles
  for (const p of ambientParticles) {
    ctx.save();
    ctx.globalAlpha = p.alpha;
    if (world === 'gozd') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(15,23,42,0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-p.size * 0.8, 0);
      ctx.lineTo(p.size * 0.8, 0);
      ctx.stroke();
    } else if (world === 'antarktika') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Crisp pixel star mote
      ctx.fillStyle = p.color;
      const s = Math.round(p.size);
      ctx.fillRect(Math.round(p.x), Math.round(p.y), s, s);
    }
    ctx.restore();
  }
}

function drawForestBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scrollX: number,
  time: number
): void {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height - GROUND_HEIGHT);
  skyGrad.addColorStop(0, '#60a5fa');
  skyGrad.addColorStop(0.55, '#bae6fd');
  skyGrad.addColorStop(1, '#fef9c3');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Warm sun & gentle rays
  const sunX = Math.min(width * 0.82, width - 90);
  const sunY = 92;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 18, sunX, sunY, 120);
  sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
  sunGlow.addColorStop(0.45, 'rgba(253, 224, 71, 0.35)');
  sunGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 120, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.fill();

  // Soft puffy clouds
  const cloudPeriod = 420;
  const cloudOffset = (scrollX * 0.12) % cloudPeriod;
  for (let cx = -cloudOffset - 120; cx < width + 180; cx += cloudPeriod) {
    drawSoftCloud(ctx, cx + 80, 108 + Math.sin(time * 0.5) * 3, 1.0, 'rgba(255,255,255,0.85)');
    drawSoftCloud(ctx, cx + 285, 162, 0.78, 'rgba(255,255,255,0.72)');
  }

  // Far misty hills
  const farPeriod = 360;
  const farOffset = (scrollX * 0.18) % farPeriod;
  ctx.fillStyle = '#86efac';
  ctx.beginPath();
  ctx.moveTo(0, height - GROUND_HEIGHT);
  for (let x = -farPeriod; x <= width + farPeriod; x += farPeriod) {
    const px = x - farOffset;
    ctx.quadraticCurveTo(
      px + farPeriod * 0.25,
      height - GROUND_HEIGHT - 140,
      px + farPeriod * 0.5,
      height - GROUND_HEIGHT - 95
    );
    ctx.quadraticCurveTo(
      px + farPeriod * 0.75,
      height - GROUND_HEIGHT - 55,
      px + farPeriod,
      height - GROUND_HEIGHT - 105
    );
  }
  ctx.lineTo(width, height - GROUND_HEIGHT);
  ctx.closePath();
  ctx.fill();

  // Mid forest canopy silhouettes
  const midPeriod = 220;
  const midOffset = (scrollX * 0.34) % midPeriod;
  for (let x = -midPeriod; x < width + midPeriod; x += midPeriod) {
    const px = x - midOffset;
    const baseY = height - GROUND_HEIGHT;

    // Background tree trunk
    ctx.fillStyle = '#a16207';
    ctx.fillRect(px + 42, baseY - 115, 18, 115);
    ctx.fillRect(px + 148, baseY - 92, 14, 92);

    // Rounded lush tree canopies
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(px + 51, baseY - 124, 44, 0, Math.PI * 2);
    ctx.arc(px + 25, baseY - 105, 30, 0, Math.PI * 2);
    ctx.arc(px + 78, baseY - 105, 32, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.arc(px + 155, baseY - 102, 36, 0, Math.PI * 2);
    ctx.arc(px + 130, baseY - 88, 26, 0, Math.PI * 2);
    ctx.arc(px + 180, baseY - 88, 28, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawAntarcticaBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scrollX: number,
  time: number
): void {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height - GROUND_HEIGHT);
  skyGrad.addColorStop(0, '#1e3a8a');
  skyGrad.addColorStop(0.5, '#0284c7');
  skyGrad.addColorStop(1, '#e0f2fe');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle shimmering aurora borealis wave
  ctx.save();
  const auroraGrad = ctx.createLinearGradient(0, 40, width, 180);
  auroraGrad.addColorStop(0, 'rgba(94, 234, 212, 0.08)');
  auroraGrad.addColorStop(0.5, 'rgba(103, 232, 249, 0.24)');
  auroraGrad.addColorStop(1, 'rgba(167, 243, 208, 0.08)');
  ctx.fillStyle = auroraGrad;
  ctx.beginPath();
  ctx.moveTo(0, 120);
  for (let x = 0; x <= width; x += 40) {
    const wave = Math.sin(x * 0.012 + time * 0.9) * 22;
    ctx.lineTo(x, 105 + wave);
  }
  ctx.lineTo(width, 190);
  ctx.lineTo(0, 190);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Crisp polar moon/sun
  const moonX = Math.min(width * 0.8, width - 80);
  const moonY = 88;
  ctx.fillStyle = 'rgba(224, 242, 254, 0.22)';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0f9ff';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 28, 0, Math.PI * 2);
  ctx.fill();

  // Far jagged snowy peaks
  const farPeriod = 340;
  const farOffset = (scrollX * 0.16) % farPeriod;
  const baseY = height - GROUND_HEIGHT;
  for (let x = -farPeriod; x < width + farPeriod; x += farPeriod) {
    const px = x - farOffset;
    // Left face (lit)
    ctx.fillStyle = '#dbeafe';
    ctx.beginPath();
    ctx.moveTo(px, baseY);
    ctx.lineTo(px + 135, baseY - 190);
    ctx.lineTo(px + 135, baseY);
    ctx.closePath();
    ctx.fill();
    // Right face (shadowed ice)
    ctx.fillStyle = '#93c5fd';
    ctx.beginPath();
    ctx.moveTo(px + 135, baseY - 190);
    ctx.lineTo(px + 280, baseY);
    ctx.lineTo(px + 135, baseY);
    ctx.closePath();
    ctx.fill();

    // Secondary iceberg
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(px + 190, baseY);
    ctx.lineTo(px + 280, baseY - 125);
    ctx.lineTo(px + 280, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7dd3fc';
    ctx.beginPath();
    ctx.moveTo(px + 280, baseY - 125);
    ctx.lineTo(px + 370, baseY);
    ctx.lineTo(px + 280, baseY);
    ctx.closePath();
    ctx.fill();
  }

  // Mid smooth snow drifts
  const midPeriod = 280;
  const midOffset = (scrollX * 0.34) % midPeriod;
  ctx.fillStyle = '#f0f9ff';
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  for (let x = -midPeriod; x <= width + midPeriod; x += midPeriod) {
    const px = x - midOffset;
    ctx.quadraticCurveTo(px + midPeriod * 0.25, baseY - 56, px + midPeriod * 0.5, baseY - 26);
    ctx.quadraticCurveTo(px + midPeriod * 0.75, baseY - 4, px + midPeriod, baseY - 40);
  }
  ctx.lineTo(width, baseY);
  ctx.closePath();
  ctx.fill();
}

function drawRetroBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scrollX: number,
  _time: number
): void {
  // Classic bright arcade sky
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height - GROUND_HEIGHT);
  skyGrad.addColorStop(0, '#38bdf8');
  skyGrad.addColorStop(1, '#7dd3fc');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Pixel-art style clouds
  const cloudPeriod = 360;
  const cloudOffset = (scrollX * 0.16) % cloudPeriod;
  for (let x = -cloudPeriod; x < width + cloudPeriod; x += cloudPeriod) {
    const px = Math.round(x - cloudOffset);
    drawPixelCloud(ctx, px + 50, 88, 1);
    drawPixelCloud(ctx, px + 225, 148, 0.8);
  }

  // Retro stepped green hills & pixel bushes
  const hillPeriod = 320;
  const hillOffset = (scrollX * 0.3) % hillPeriod;
  const baseY = height - GROUND_HEIGHT;

  for (let x = -hillPeriod; x < width + hillPeriod; x += hillPeriod) {
    const px = Math.round(x - hillOffset);
    // Retro hill
    ctx.fillStyle = '#22c55e';
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(px + 95, baseY, 76, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    // Inner retro dots on hill
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(px + 72, baseY - 46, 10, 10);
    ctx.fillRect(px + 105, baseY - 28, 10, 10);

    // Pixel bush cluster
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(px + 204, baseY - 26, 66, 26);
    ctx.fillRect(px + 216, baseY - 40, 42, 16);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(px + 222, baseY - 34, 18, 10);
  }
}

function drawSoftCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  color: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.arc(28, -8, 30, 0, Math.PI * 2);
  ctx.arc(58, 0, 24, 0, Math.PI * 2);
  ctx.arc(28, 8, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPixelCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Subtle underside shadow
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(6, 22, 86, 12);
  ctx.fillRect(0, 16, 98, 10);
  // Crisp white pixel blocks
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(10, 8, 76, 18);
  ctx.fillRect(2, 14, 92, 10);
  ctx.fillRect(22, 0, 44, 14);
  ctx.fillRect(46, 4, 28, 12);
  ctx.restore();
}

export function drawGround(
  ctx: CanvasRenderingContext2D,
  world: WorldId,
  width: number,
  height: number,
  scrollX: number
): void {
  const groundY = height - GROUND_HEIGHT;

  if (world === 'gozd') {
    // Rich forest soil
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, groundY + 18, width, GROUND_HEIGHT - 18);
    // Textured pebbles/roots
    const pat = 48;
    const off = scrollX % pat;
    ctx.fillStyle = '#92400e';
    for (let x = -pat; x < width + pat; x += pat) {
      const px = x - off;
      ctx.beginPath();
      ctx.ellipse(px + 16, groundY + 42, 10, 5, 0, 0, Math.PI * 2);
      ctx.ellipse(px + 38, groundY + 58, 7, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Lush green grass strip
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(0, groundY, width, 22);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(0, groundY, width, 8);
    // Scalloped grass blades + wildflowers
    for (let x = -pat; x < width + pat; x += pat) {
      const px = x - off;
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.arc(px + 12, groundY + 20, 10, 0, Math.PI);
      ctx.arc(px + 36, groundY + 20, 12, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(px + 24, groundY + 10, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(width, groundY);
    ctx.stroke();
  } else if (world === 'antarktika') {
    // Deep polar ice base
    const iceGrad = ctx.createLinearGradient(0, groundY, 0, height);
    iceGrad.addColorStop(0, '#bae6fd');
    iceGrad.addColorStop(1, '#0369a1');
    ctx.fillStyle = iceGrad;
    ctx.fillRect(0, groundY + 16, width, GROUND_HEIGHT - 16);

    // Diagonal icy stripes
    const pat = 56;
    const off = scrollX % pat;
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let x = -pat; x < width + pat; x += pat) {
      const px = x - off;
      ctx.beginPath();
      ctx.moveTo(px, groundY + 20);
      ctx.lineTo(px + 24, groundY + 20);
      ctx.lineTo(px + 6, height);
      ctx.lineTo(px - 18, height);
      ctx.closePath();
      ctx.fill();
    }

    // Crisp snow crust
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, groundY, width, 20);
    ctx.fillStyle = '#e0f2fe';
    for (let x = -pat; x < width + pat; x += pat) {
      const px = x - off;
      ctx.beginPath();
      ctx.arc(px + 14, groundY + 19, 10, 0, Math.PI);
      ctx.arc(px + 42, groundY + 19, 12, 0, Math.PI);
      ctx.fill();
    }
    ctx.strokeStyle = '#0c4a6e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(width, groundY);
    ctx.stroke();
  } else {
    // Retro brick ground + top grass stripe
    ctx.fillStyle = '#d97706';
    ctx.fillRect(0, groundY + 18, width, GROUND_HEIGHT - 18);

    const pat = 36;
    const off = scrollX % pat;
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 2;
    for (let x = -pat; x < width + pat; x += pat) {
      const px = Math.round(x - off);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(px + 2, groundY + 22, 15, 16);
      ctx.fillRect(px + 19, groundY + 42, 15, 16);
      ctx.strokeRect(px, groundY + 20, pat, 22);
      ctx.strokeRect(px - pat / 2, groundY + 42, pat, 22);
    }

    // Retro green striped turf
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(0, groundY, width, 20);
    ctx.fillStyle = '#86efac';
    for (let x = -pat; x < width + pat; x += pat) {
      const px = Math.round(x - off);
      ctx.fillRect(px + 4, groundY + 3, 18, 6);
    }
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(width, groundY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, groundY + 20);
    ctx.lineTo(width, groundY + 20);
    ctx.stroke();
  }
}

export function drawObstacles(
  ctx: CanvasRenderingContext2D,
  world: WorldId,
  obstacles: Obstacle[]
): void {
  for (const obs of obstacles) {
    const topHeight = obs.gapY - obs.gapHeight / 2;
    const bottomY = obs.gapY + obs.gapHeight / 2;
    const bottomHeight = PLAYABLE_HEIGHT - bottomY;
    const isMoving = obs.oscAmp > 0;

    if (world === 'gozd') {
      drawTreeObstacle(ctx, obs.x, 0, obs.width, topHeight, 'top', obs.seed, obs.variant, isMoving);
      drawTreeObstacle(
        ctx,
        obs.x,
        bottomY,
        obs.width,
        bottomHeight,
        'bottom',
        obs.seed + 7,
        obs.variant,
        isMoving
      );
    } else if (world === 'antarktika') {
      drawIcicleObstacle(
        ctx,
        obs.x,
        0,
        obs.width,
        topHeight,
        'top',
        obs.seed,
        obs.variant,
        isMoving
      );
      drawIcicleObstacle(
        ctx,
        obs.x,
        bottomY,
        obs.width,
        bottomHeight,
        'bottom',
        obs.seed + 5,
        obs.variant,
        isMoving
      );
    } else {
      drawRetroPipe(ctx, obs.x, 0, obs.width, topHeight, 'top', obs.variant, isMoving);
      drawRetroPipe(ctx, obs.x, bottomY, obs.width, bottomHeight, 'bottom', obs.variant, isMoving);
    }
  }
}

function drawMovingMarker(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  side: 'top' | 'bottom'
): void {
  ctx.save();
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  const dir = side === 'top' ? -1 : 1;
  ctx.beginPath();
  ctx.moveTo(cx, cy + dir * 7);
  ctx.lineTo(cx - 7, cy - dir * 3);
  ctx.lineTo(cx + 7, cy - dir * 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawTreeObstacle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  side: 'top' | 'bottom',
  seed: number,
  variant: number,
  isMoving: boolean
): void {
  if (h <= 4) return;
  ctx.save();

  const isBirch = variant === 1;
  const isPine = variant === 2;

  const woodGrad = ctx.createLinearGradient(x, 0, x + w, 0);
  if (isBirch) {
    woodGrad.addColorStop(0, '#d6d3d1');
    woodGrad.addColorStop(0.35, '#f5f5f4');
    woodGrad.addColorStop(0.8, '#e7e5e4');
    woodGrad.addColorStop(1, '#a8a29e');
  } else if (isPine) {
    woodGrad.addColorStop(0, '#5c2d0c');
    woodGrad.addColorStop(0.35, '#7c3f14');
    woodGrad.addColorStop(0.8, '#663310');
    woodGrad.addColorStop(1, '#3b1806');
  } else {
    woodGrad.addColorStop(0, '#78350f');
    woodGrad.addColorStop(0.3, '#a16207');
    woodGrad.addColorStop(0.75, '#854d0e');
    woodGrad.addColorStop(1, '#451a03');
  }

  ctx.fillStyle = woodGrad;
  ctx.strokeStyle = '#291507';
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.roundRect(x, y - (side === 'top' ? 4 : 0), w, h + 4, 8);
  ctx.fill();
  ctx.stroke();

  // Bark detail
  if (isBirch) {
    ctx.fillStyle = '#44403c';
    for (let by = y + 20; by < y + h - 22; by += 34) {
      ctx.fillRect(x + 8 + ((by + seed) % 18), by, 14, 4);
    }
  } else {
    ctx.strokeStyle = 'rgba(41, 21, 7, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.32, y + 10);
    ctx.lineTo(x + w * 0.32, y + h - 14);
    ctx.moveTo(x + w * 0.68, y + 16);
    ctx.lineTo(x + w * 0.68, y + h - 10);
    ctx.stroke();
  }

  // Wood knot or cute forest mushroom
  const knotY = side === 'top' ? y + h * 0.45 : y + h * 0.55;
  if (h > 65) {
    if (isPine) {
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#291507';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(x + w * 0.5, knotY, 8, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x + w * 0.46, knotY - 4, 1.8, 0, Math.PI * 2);
      ctx.arc(x + w * 0.55, knotY - 3, 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = isBirch ? '#57534e' : '#451a03';
      ctx.beginPath();
      ctx.ellipse(x + w * (seed % 2 === 0 ? 0.56 : 0.42), knotY, 6, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Leafy branch cluster near the gap opening
  const capY = side === 'top' ? y + h - 10 : y + 10;
  const leafColor = isBirch ? '#eab308' : isPine ? '#15803d' : '#16a34a';
  const leafHighlight = isBirch ? '#fef08a' : isPine ? '#22c55e' : '#4ade80';

  ctx.fillStyle = leafColor;
  ctx.strokeStyle = '#0f3d1e';
  ctx.lineWidth = 2.5;
  const puffs = [
    { dx: -4, dy: side === 'top' ? -6 : 6, r: 16 },
    { dx: w * 0.5, dy: side === 'top' ? -2 : 2, r: 19 },
    { dx: w + 4, dy: side === 'top' ? -6 : 6, r: 16 },
  ];
  for (const puff of puffs) {
    ctx.beginPath();
    ctx.arc(x + puff.dx, capY + puff.dy, puff.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = leafHighlight;
  ctx.beginPath();
  ctx.arc(x + w * 0.5 - 4, capY + (side === 'top' ? -6 : 0), 8, 0, Math.PI * 2);
  ctx.fill();

  if (isMoving && h > 36) {
    drawMovingMarker(ctx, x + w * 0.5, side === 'top' ? y + h - 22 : y + 22, side);
  }

  ctx.restore();
}

function drawIcicleObstacle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  side: 'top' | 'bottom',
  seed: number,
  variant: number,
  isMoving: boolean
): void {
  if (h <= 4) return;
  ctx.save();

  const iceGrad = ctx.createLinearGradient(x, 0, x + w, 0);
  if (variant === 1) {
    iceGrad.addColorStop(0, '#ccfbf1');
    iceGrad.addColorStop(0.35, '#5eead4');
    iceGrad.addColorStop(0.85, '#0d9488');
    iceGrad.addColorStop(1, '#115e59');
  } else if (variant === 2) {
    iceGrad.addColorStop(0, '#ede9fe');
    iceGrad.addColorStop(0.35, '#a5b4fc');
    iceGrad.addColorStop(0.85, '#6366f1');
    iceGrad.addColorStop(1, '#3730a3');
  } else {
    iceGrad.addColorStop(0, '#e0f2fe');
    iceGrad.addColorStop(0.35, '#bae6fd');
    iceGrad.addColorStop(0.8, '#38bdf8');
    iceGrad.addColorStop(1, '#0284c7');
  }

  ctx.fillStyle = iceGrad;
  ctx.strokeStyle = '#0c4a6e';
  ctx.lineWidth = 2.8;
  ctx.lineJoin = 'round';

  const tipOffset = variant === 1 ? 28 : 22;
  ctx.beginPath();
  if (side === 'top') {
    ctx.moveTo(x, y - 2);
    ctx.lineTo(x + w, y - 2);
    ctx.lineTo(x + w - 4, Math.max(y, y + h - tipOffset));
    ctx.lineTo(x + w * 0.72, y + h - 4);
    ctx.lineTo(x + w * 0.5, y + h);
    ctx.lineTo(x + w * 0.28, y + h - 6);
    ctx.lineTo(x + 4, Math.max(y, y + h - tipOffset));
    ctx.closePath();
  } else {
    ctx.moveTo(x + 4, Math.min(y + h, y + tipOffset));
    ctx.lineTo(x + w * 0.28, y + 6);
    ctx.lineTo(x + w * 0.5, y);
    ctx.lineTo(x + w * 0.72, y + 4);
    ctx.lineTo(x + w - 4, Math.min(y + h, y + tipOffset));
    ctx.lineTo(x + w, y + h + 2);
    ctx.lineTo(x, y + h + 2);
    ctx.closePath();
  }
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  const streakX = x + 10 + (seed % 2) * 4;
  ctx.beginPath();
  ctx.roundRect(streakX, y + 14, 7, Math.max(8, h - 34), 4);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  if (side === 'top') {
    ctx.roundRect(x - 3, y - 2, w + 6, 14, 6);
  } else {
    ctx.roundRect(x - 3, y + h - 12, w + 6, 14, 6);
  }
  ctx.fill();
  ctx.stroke();

  if (isMoving && h > 36) {
    drawMovingMarker(ctx, x + w * 0.5, side === 'top' ? y + h - 22 : y + 22, side);
  }

  ctx.restore();
}

function drawRetroPipe(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  side: 'top' | 'bottom',
  variant: number,
  isMoving: boolean
): void {
  if (h <= 4) return;
  ctx.save();

  const rimH = Math.min(26, h);
  const rimOverhang = 6;

  const pipeGrad = ctx.createLinearGradient(x, 0, x + w, 0);
  const rimGrad = ctx.createLinearGradient(x - rimOverhang, 0, x + w + rimOverhang, 0);

  if (variant === 1) {
    // Classic golden retro pipe
    pipeGrad.addColorStop(0, '#b45309');
    pipeGrad.addColorStop(0.22, '#fde047');
    pipeGrad.addColorStop(0.48, '#f59e0b');
    pipeGrad.addColorStop(1, '#78350f');

    rimGrad.addColorStop(0, '#b45309');
    rimGrad.addColorStop(0.22, '#fef08a');
    rimGrad.addColorStop(0.5, '#f59e0b');
    rimGrad.addColorStop(1, '#78350f');
  } else if (variant === 2) {
    // Crimson/coral retro pipe
    pipeGrad.addColorStop(0, '#b91c1c');
    pipeGrad.addColorStop(0.22, '#fca5a5');
    pipeGrad.addColorStop(0.48, '#ef4444');
    pipeGrad.addColorStop(1, '#7f1d1d');

    rimGrad.addColorStop(0, '#b91c1c');
    rimGrad.addColorStop(0.22, '#fecaca');
    rimGrad.addColorStop(0.5, '#ef4444');
    rimGrad.addColorStop(1, '#7f1d1d');
  } else {
    // Iconic green pipe
    pipeGrad.addColorStop(0, '#15803d');
    pipeGrad.addColorStop(0.22, '#4ade80');
    pipeGrad.addColorStop(0.45, '#22c55e');
    pipeGrad.addColorStop(0.85, '#16a34a');
    pipeGrad.addColorStop(1, '#14532d');

    rimGrad.addColorStop(0, '#15803d');
    rimGrad.addColorStop(0.22, '#86efac');
    rimGrad.addColorStop(0.5, '#22c55e');
    rimGrad.addColorStop(1, '#14532d');
  }

  ctx.fillStyle = pipeGrad;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;

  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y - (side === 'top' ? 2 : 0), w, h + 2);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.fillRect(x + 10, y, 8, h);

  const rimY = side === 'top' ? y + h - rimH : y;
  ctx.fillStyle = rimGrad;
  ctx.beginPath();
  ctx.roundRect(x - rimOverhang, rimY, w + rimOverhang * 2, rimH, 4);
  ctx.fill();
  ctx.stroke();

  if (isMoving && h > 36) {
    drawMovingMarker(ctx, x + w * 0.5, side === 'top' ? y + h - 13 : y + 13, side);
  }

  ctx.restore();
}

export function drawWorldThumbnail(
  ctx: CanvasRenderingContext2D,
  world: WorldId,
  width: number,
  height: number,
  time: number
): void {
  ctx.clearRect(0, 0, width, height);

  if (world === 'gozd') {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#60a5fa');
    grad.addColorStop(1, '#fef08a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Mini hills + trees
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.arc(width * 0.25, height, 34, Math.PI, 0);
    ctx.arc(width * 0.78, height, 28, Math.PI, 0);
    ctx.fill();

    // Mini tree obstacle
    ctx.fillStyle = '#854d0e';
    ctx.fillRect(width * 0.62, 0, 12, height * 0.42);
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.arc(width * 0.68, height * 0.42, 12, 0, Math.PI * 2);
    ctx.fill();

    // Falling leaf
    const ly = ((time * 22) % (height - 8)) + 4;
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.ellipse(width * 0.32 + Math.sin(time * 3) * 4, ly, 4, 2.2, time, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#16a34a';
    ctx.fillRect(0, height - 10, width, 10);
  } else if (world === 'antarktika') {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#1d4ed8');
    grad.addColorStop(1, '#bae6fd');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Mini snow peak
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(8, height - 10);
    ctx.lineTo(36, 16);
    ctx.lineTo(64, height - 10);
    ctx.closePath();
    ctx.fill();

    // Mini icicle
    ctx.fillStyle = '#7dd3fc';
    ctx.strokeStyle = '#0c4a6e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(width * 0.64, 0);
    ctx.lineTo(width * 0.82, 0);
    ctx.lineTo(width * 0.73, height * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Snowflakes
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 5; i++) {
      const sy = ((time * 24 + i * 14) % (height - 12)) + 4;
      const sx = 12 + i * 18 + Math.sin(time * 2 + i) * 3;
      ctx.beginPath();
      ctx.arc(sx, sy, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, height - 10, width, 10);
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#38bdf8');
    grad.addColorStop(1, '#7dd3fc');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Pixel cloud
    const cx = (width - ((time * 14) % (width + 30))) % (width + 30);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 10, 12, 24, 8);
    ctx.fillRect(cx - 4, 7, 12, 6);

    // Mini retro pipe
    ctx.fillStyle = '#22c55e';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.fillRect(width * 0.62, height * 0.45, 16, height * 0.45);
    ctx.strokeRect(width * 0.62, height * 0.45, 16, height * 0.45);
    ctx.fillRect(width * 0.58, height * 0.42, 24, 8);
    ctx.strokeRect(width * 0.58, height * 0.42, 24, 8);

    // Brick floor
    ctx.fillStyle = '#d97706';
    ctx.fillRect(0, height - 10, width, 10);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(0, height - 12, width, 4);
  }
}

export function drawLevelMilestones(
  ctx: CanvasRenderingContext2D,
  milestones: LevelMilestone[],
  time: number
): void {
  for (const m of milestones) {
    ctx.save();
    const x = m.x;

    // Subtle celebratory vertical glow strip
    const glowGrad = ctx.createLinearGradient(x - 22, 0, x + 22, 0);
    glowGrad.addColorStop(0, 'rgba(250, 204, 21, 0)');
    glowGrad.addColorStop(0.5, m.crossed ? 'rgba(74, 222, 128, 0.28)' : 'rgba(250, 204, 21, 0.25)');
    glowGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = glowGrad;
    ctx.fillRect(x - 22, 0, 44, PLAYABLE_HEIGHT);

    // Checkered finish line ribbon from sky to ground
    const squareSize = 11;
    const cols = 2;
    const rows = Math.ceil(PLAYABLE_HEIGHT / squareSize);
    ctx.globalAlpha = m.crossed ? 0.52 : 0.85;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const isBlack = (r + c) % 2 === 0;
        ctx.fillStyle = isBlack ? '#0f172a' : '#ffffff';
        const sy = r * squareSize;
        const sh = Math.min(squareSize, PLAYABLE_HEIGHT - sy);
        ctx.fillRect(x - squareSize + c * squareSize, sy, squareSize, sh);
      }
    }
    ctx.globalAlpha = 1;

    // Crisp side borders on the checkered line
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - squareSize, 0);
    ctx.lineTo(x - squareSize, PLAYABLE_HEIGHT);
    ctx.moveTo(x + squareSize, 0);
    ctx.lineTo(x + squareSize, PLAYABLE_HEIGHT);
    ctx.stroke();

    // Floating Level banner near upper-middle sky
    const bannerY = 92 + Math.sin(time * 4 + m.level) * 4;
    const bannerW = 118;
    const bannerH = 42;
    ctx.fillStyle = m.crossed ? '#22c55e' : '#facc15';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x - bannerW / 2, bannerY - bannerH / 2, bannerW, bannerH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 18px Fredoka, "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`LEVEL ${m.level}`, x, bannerY + 1);

    ctx.restore();
  }
}

