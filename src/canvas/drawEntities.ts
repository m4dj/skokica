import {
  BananaProjectile,
  BonusItem,
  CharacterId,
  FloatingText,
  Particle,
  WorldId,
} from '../types/game';

export interface DrawCharacterOptions {
  x: number;
  y: number;
  rotation: number;
  wingPhase: number;
  time: number;
  scale?: number;
  hasShield?: boolean;
  shieldRemaining?: number;
  shieldMax?: number;
  invulnTimer?: number;
  tongueTimer?: number;
  isDead?: boolean;
}

export function drawCharacter(
  ctx: CanvasRenderingContext2D,
  character: CharacterId,
  opts: DrawCharacterOptions
): void {
  const {
    x,
    y,
    rotation,
    wingPhase,
    time,
    scale = 1,
    hasShield = false,
    shieldRemaining = 0,
    shieldMax = 5,
    invulnTimer = 0,
    tongueTimer = 0,
    isDead = false,
  } = opts;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Flash gently during post-shield invulnerability
  if (invulnTimer > 0 && Math.floor(invulnTimer * 18) % 2 === 0) {
    ctx.globalAlpha = 0.5;
  }

  ctx.save();
  ctx.rotate(rotation);

  const isBlinking = !isDead && Math.sin(time * 1.9) > 0.965;

  if (character === 'birdy') {
    drawBirdy(ctx, wingPhase, isBlinking, isDead);
  } else if (character === 'koko') {
    drawKoko(ctx, wingPhase, time, isBlinking, isDead);
  } else {
    drawSkokica(ctx, wingPhase, tongueTimer, isBlinking, isDead);
  }

  ctx.restore();

  // Comic dizzy stars ("pretres glave") orbiting above crashed character
  if (isDead) {
    drawDizzyHalo(ctx, time);
  }

  // Protective glowing shield bubble around character with 5s countdown arc
  if (hasShield && !isDead) {
    const isExpiring = shieldRemaining > 0 && shieldRemaining <= 1.5;
    const blinkHide = isExpiring && Math.sin(time * 24) < 0;
    const pulse = 1 + Math.sin(time * (isExpiring ? 12 : 5)) * 0.04;
    const shieldR = 30 * pulse;

    ctx.save();
    if (blinkHide) {
      ctx.globalAlpha = 0.45;
    }

    const grad = ctx.createRadialGradient(0, 0, shieldR * 0.45, 0, 0, shieldR);
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.05)');
    grad.addColorStop(0.75, 'rgba(56, 189, 248, 0.24)');
    grad.addColorStop(1, 'rgba(125, 211, 252, 0.72)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, shieldR, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, shieldR, 0, Math.PI * 2);
    ctx.stroke();

    // Circular 5s countdown progress arc
    const ratio = Math.max(0, Math.min(1, shieldRemaining / Math.max(0.1, shieldMax)));
    ctx.strokeStyle = isExpiring ? '#facc15' : '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(
      0,
      0,
      shieldR + 2,
      -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * ratio
    );
    ctx.stroke();

    ctx.restore();
  }

  ctx.restore();
}

function drawBirdy(
  ctx: CanvasRenderingContext2D,
  wingPhase: number,
  isBlinking: boolean,
  isDead: boolean
): void {
  const flapY = Math.sin(wingPhase) * 6;

  // Cute tail feathers
  ctx.fillStyle = '#0284c7';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-16, -2);
  ctx.lineTo(-27, -9);
  ctx.lineTo(-24, 0);
  ctx.lineTo(-28, 7);
  ctx.lineTo(-15, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Plump blue body
  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Soft sky-blue belly
  ctx.fillStyle = '#bae6fd';
  ctx.beginPath();
  ctx.ellipse(3, 6, 13, 9, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Cute head crest tuft
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(-2, -16);
  ctx.quadraticCurveTo(-8, -26, 2, -23);
  ctx.quadraticCurveTo(6, -25, 5, -16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rosy cheek
  ctx.fillStyle = 'rgba(251, 113, 133, 0.6)';
  ctx.beginPath();
  ctx.ellipse(7, 4, 4.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Expressive eye
  drawCartoonEye(ctx, 9, -5, 6.2, isBlinking, isDead);

  // Golden orange beak
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(16, -2);
  ctx.lineTo(27, 2);
  ctx.lineTo(16, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Animated wing
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.ellipse(-4, 2 + flapY * 0.55, 11, 7.5, -0.25 + flapY * 0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawKoko(
  ctx: CanvasRenderingContext2D,
  wingPhase: number,
  time: number,
  isBlinking: boolean,
  isDead: boolean
): void {
  const flapY = Math.sin(wingPhase) * 6.5;
  const combWobble = Math.sin(time * 8) * 0.06;

  // Fluffy tail feathers
  ctx.fillStyle = '#fef3c7';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-15, -4);
  ctx.quadraticCurveTo(-28, -16, -24, -2);
  ctx.quadraticCurveTo(-30, 3, -22, 8);
  ctx.lineTo(-14, 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Red scalloped comb on top of head
  ctx.save();
  ctx.rotate(combWobble);
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(-5, -18, 5, Math.PI, 0);
  ctx.arc(2, -20, 5.5, Math.PI, 0);
  ctx.arc(9, -17, 4.5, Math.PI, 0);
  ctx.lineTo(13, -13);
  ctx.lineTo(-10, -13);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Round white hen body
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Soft warm belly shading
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.ellipse(2, 7, 13, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Red wattle under beak
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.ellipse(15, 7, 3.8, 5.2, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cute orange beak
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(16, -3);
  ctx.lineTo(27, 1);
  ctx.lineTo(16, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rosy cheek
  ctx.fillStyle = 'rgba(251, 113, 133, 0.55)';
  ctx.beginPath();
  ctx.ellipse(7, 3, 4, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Expressive eye
  drawCartoonEye(ctx, 9, -5, 5.8, isBlinking, isDead);

  // Animated flapping wing
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.ellipse(-4, 2 + flapY * 0.6, 11.5, 7.5, -0.2 + flapY * 0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawSkokica(
  ctx: CanvasRenderingContext2D,
  wingPhase: number,
  tongueTimer: number,
  isBlinking: boolean,
  isDead: boolean
): void {
  const hopLeg = Math.sin(wingPhase) * 4;

  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.6;

  // Back kicking frog leg
  ctx.fillStyle = '#16a34a';
  ctx.beginPath();
  ctx.ellipse(-15, 8 + hopLeg * 0.5, 9, 5.5, -0.5 + hopLeg * 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Plump green frog body
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.ellipse(0, 1, 20, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Light mint belly
  ctx.fillStyle = '#bbf7d0';
  ctx.beginPath();
  ctx.ellipse(3, 8, 13, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Big bulging frog eye bumps on top of head
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(0, -14, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(11, -13, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Big expressive eyes
  drawCartoonEye(ctx, 0, -14, 5.8, isBlinking, isDead);
  drawCartoonEye(ctx, 11, -13, 5.8, isBlinking, isDead);

  // Rosy frog cheeks
  ctx.fillStyle = 'rgba(244, 114, 182, 0.72)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 4.2, 2.8, 0, 0, Math.PI * 2);
  ctx.ellipse(15, 2, 3.6, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Happy wide frog smile
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(9, 1, 8.5, 0.15, Math.PI * 0.75);
  ctx.stroke();

  // Cute pink tongue flick on jump!
  if (tongueTimer > 0 && !isDead) {
    const ext = Math.sin((tongueTimer / 0.24) * Math.PI) * 18;
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(15, 5);
    ctx.quadraticCurveTo(22 + ext * 0.5, 3 - ext * 0.15, 18 + ext, 6);
    ctx.stroke();

    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(18 + ext, 6, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCartoonEye(
  ctx: CanvasRenderingContext2D,
  ex: number,
  ey: number,
  r: number,
  isBlinking: boolean,
  isDead: boolean
): void {
  if (isDead) {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ex - r * 0.55, ey - r * 0.55);
    ctx.lineTo(ex + r * 0.55, ey + r * 0.55);
    ctx.moveTo(ex + r * 0.55, ey - r * 0.55);
    ctx.lineTo(ex - r * 0.55, ey + r * 0.55);
    ctx.stroke();
    return;
  }

  if (isBlinking) {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ex - r * 0.7, ey);
    ctx.lineTo(ex + r * 0.7, ey);
    ctx.stroke();
    return;
  }

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(ex, ey, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Dark pupil
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(ex + r * 0.25, ey, r * 0.52, 0, Math.PI * 2);
  ctx.fill();

  // Glossy white highlight dot
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(ex + r * 0.42, ey - r * 0.26, r * 0.22, 0, Math.PI * 2);
  ctx.fill();
}

export function drawBonusItem(
  ctx: CanvasRenderingContext2D,
  item: BonusItem,
  time: number
): void {
  if (item.collected) return;

  ctx.save();
  ctx.translate(item.x, item.y);

  // Soft pulsing glow aura
  const auraR = item.radius * (1.45 + Math.sin(time * 5 + item.phase) * 0.12);
  const auraGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, auraR);
  if (item.type === 'star') {
    auraGrad.addColorStop(0, 'rgba(250, 204, 21, 0.55)');
    auraGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
  } else if (item.type === 'snack') {
    auraGrad.addColorStop(0, 'rgba(249, 115, 22, 0.5)');
    auraGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
  } else {
    auraGrad.addColorStop(0, 'rgba(56, 189, 248, 0.58)');
    auraGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  }
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.arc(0, 0, auraR, 0, Math.PI * 2);
  ctx.fill();

  if (item.type === 'star') {
    ctx.rotate(Math.sin(time * 3 + item.phase) * 0.18);
    drawStarShape(ctx, 0, 0, 5, item.radius, item.radius * 0.48);
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#854d0e';
    ctx.lineWidth = 2.6;
    ctx.fill();
    ctx.stroke();

    // Inner bright star
    drawStarShape(ctx, 0, 0, 5, item.radius * 0.55, item.radius * 0.28);
    ctx.fillStyle = '#fef9c3';
    ctx.fill();
  } else if (item.type === 'snack') {
    // Crisp cartoon apple / berry treat (+10)
    const bobScale = 1 + Math.sin(time * 6 + item.phase) * 0.05;
    ctx.scale(bobScale, bobScale);

    // Stem
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.quadraticCurveTo(2, -17, 6, -18);
    ctx.stroke();

    // Leaf
    ctx.fillStyle = '#22c55e';
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(6, -13, 6, 3.2, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Plump red apple body
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.bezierCurveTo(14, -13, 17, 6, 6, 13);
    ctx.quadraticCurveTo(0, 15, -6, 13);
    ctx.bezierCurveTo(-17, 6, -14, -13, 0, -9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glossy shine
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.beginPath();
    ctx.ellipse(-6, -3, 2.8, 5.2, 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Shield emblem inside translucent bubble
    ctx.fillStyle = 'rgba(224, 242, 254, 0.42)';
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, item.radius + 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Shield crest
    ctx.fillStyle = '#0ea5e9';
    ctx.strokeStyle = '#0c4a6e';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(10, -7);
    ctx.quadraticCurveTo(10, 6, 0, 12);
    ctx.quadraticCurveTo(-10, 6, -10, -7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner bright highlight
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(5, -4.5);
    ctx.quadraticCurveTo(5, 3, 0, 7);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

function drawStarShape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerRadius: number,
  innerRadius: number
): void {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerRadius);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
    rot += step;
  }
  ctx.lineTo(cx, cy - outerRadius);
  ctx.closePath();
}

export function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);

    if (p.kind === 'feather') {
      ctx.fillStyle = p.color;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.25)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (p.kind === 'droplet') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.arc(-p.size * 0.25, -p.size * 0.25, p.size * 0.35, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'sparkle') {
      ctx.fillStyle = p.color;
      drawStarShape(ctx, 0, 0, 4, p.size, p.size * 0.35);
      ctx.fill();
    } else if (p.kind === 'shieldShard') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.lineTo(p.size * 0.8, 0);
      ctx.lineTo(0, p.size);
      ctx.lineTo(-p.size * 0.8, 0);
      ctx.closePath();
      ctx.fill();
    } else if (p.kind === 'confetti') {
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size, -p.size * 0.5, p.size * 2, p.size);
    } else {
      // Soft wind puff
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

function drawDizzyHalo(ctx: CanvasRenderingContext2D, time: number): void {
  ctx.save();
  ctx.translate(0, -32);

  // Subtle dizzy spiral ring
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 7, 0, 0, Math.PI * 2);
  ctx.stroke();

  // 3 orbiting golden cartoon stars
  for (let i = 0; i < 3; i++) {
    const angle = time * 6.5 + (i * Math.PI * 2) / 3;
    const sx = Math.cos(angle) * 22;
    const sy = Math.sin(angle) * 7.5;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(time * 5 + i);
    drawStarShape(ctx, 0, 0, 5, 6.5, 3);
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

export function drawFloatingTexts(
  ctx: CanvasRenderingContext2D,
  texts: FloatingText[]
): void {
  for (const ft of texts) {
    const progress = 1 - ft.life / ft.maxLife;
    const alpha = progress < 0.7 ? 1 : 1 - (progress - 0.7) / 0.3;

    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.translate(ft.x, ft.y);
    ctx.scale(ft.scale, ft.scale);
    ctx.font = '700 22px Fredoka, "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#0f172a';
    ctx.strokeText(ft.text, 0, 0);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, 0, 0);
    ctx.restore();
  }
}

export interface DrawBanankoOptions {
  x: number;
  y: number;
  world: WorldId;
  time: number;
  scale?: number;
  state?: 'waiting' | 'winding' | 'thrown' | 'celebrating';
  throwAnim?: number;
  facingLeft?: boolean;
}

export function drawBananko(
  ctx: CanvasRenderingContext2D,
  opts: DrawBanankoOptions
): void {
  const {
    x,
    y,
    world,
    time,
    scale = 1,
    state = 'waiting',
    throwAnim = 0,
    facingLeft = true,
  } = opts;

  const isWinter = world === 'antarktika';
  const isCelebrating = state === 'celebrating';
  const bounce = isCelebrating
    ? -Math.abs(Math.sin(time * 10.5)) * 22
    : Math.sin(time * 5.2) * 2.2;
  const lean = isCelebrating
    ? Math.sin(time * 10.5) * 0.08
    : state === 'winding'
      ? 0.16
      : state === 'thrown'
        ? -0.18
        : 0;

  ctx.save();
  ctx.translate(x, y + bounce);
  ctx.scale((facingLeft ? 1 : -1) * scale, scale);
  ctx.rotate(lean);

  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Curled monkey tail sticking out behind (right side when facing left)
  const tailWag = isCelebrating ? Math.sin(time * 14) * 7 : Math.sin(time * 5.5) * 4;
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(14, -12);
  ctx.bezierCurveTo(32, -16 + tailWag, 36, -38 + tailWag, 24, -40 + tailWag);
  ctx.stroke();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(14, -12);
  ctx.bezierCurveTo(32, -16 + tailWag, 36, -38 + tailWag, 24, -40 + tailWag);
  ctx.stroke();

  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.6;

  // Sitting/standing feet on the ground (tucked slightly while jumping)
  const footLift = isCelebrating ? 2 : 0;
  ctx.fillStyle = isWinter ? '#1e293b' : '#fcd34d';
  ctx.beginPath();
  ctx.ellipse(-9, -3 + footLift, 8, 4.5, isCelebrating ? -0.35 : -0.15, 0, Math.PI * 2);
  ctx.ellipse(7, -3 + footLift, 8, 4.5, isCelebrating ? 0.35 : 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Body (winter jacket on Antarktika, warm brown fur elsewhere)
  if (isWinter) {
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.ellipse(0, -18, 16, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Fluffy white jacket trim & zipper
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-13, -7, 26, 5, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2, -28);
    ctx.lineTo(-2, -7);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.ellipse(0, -18, 15, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tan belly patch
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.ellipse(-3, -17, 9, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Round monkey ears
  ctx.fillStyle = '#92400e';
  ctx.beginPath();
  ctx.arc(14, -39, 6.5, 0, Math.PI * 2);
  ctx.arc(-13, -39, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(14, -39, 3.6, 0, Math.PI * 2);
  ctx.arc(-13, -39, 3.6, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = '#92400e';
  ctx.beginPath();
  ctx.arc(0, -39, 15.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tan face mask & muzzle
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.ellipse(-4, -41, 6, 5.5, 0, 0, Math.PI * 2);
  ctx.ellipse(4, -41, 6, 5.5, 0, 0, Math.PI * 2);
  ctx.ellipse(-2, -33, 11.5, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Expressive eyes (happy ^ ^ arches when celebrating!)
  const isBlinking = Math.sin(time * 2.1 + 1.2) > 0.965;
  for (const ex of [-5.5, 3]) {
    if (isCelebrating) {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(ex, -40.5, 3.4, Math.PI + 0.25, -0.25);
      ctx.stroke();
    } else if (isBlinking) {
      ctx.beginPath();
      ctx.moveTo(ex - 2.5, -42);
      ctx.lineTo(ex + 2.5, -42);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex, -42, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(ex - 1, -42, 2.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 1.6, -43.2, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Cute nostrils & cheeky grin (big open laugh when celebrating)
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.arc(-4.5, -35.5, 1.3, 0, Math.PI * 2);
  ctx.arc(-0.5, -35.5, 1.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  if (isCelebrating) {
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(-2.5, -33, 6.8, 0.05, Math.PI - 0.05);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(-2.5, -33.5, 6.2, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }

  // Cozy winter scarf & beanie on Antarktika!
  if (isWinter) {
    // Striped scarf around neck
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-13, -29, 26, 7.5, 4);
    ctx.fill();
    ctx.stroke();

    // Scarf fluttering tail
    const scarfWave = Math.sin(time * 6) * 3;
    ctx.beginPath();
    ctx.roundRect(6, -26, 7, 13 + scarfWave * 0.3, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-5, -28.5, 5, 6.5);
    ctx.fillRect(6, -21, 6, 3.5);

    // Warm knitted winter beanie with white pom-pom
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, -47, 15, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // White fluffy brim
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-16, -50, 32, 7.5, 4);
    ctx.fill();
    ctx.stroke();

    // Pom-pom on top
    ctx.beginPath();
    ctx.arc(0, -64, 5.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Cheerful golden sparkle bursts above Bananko when celebrating
  if (isCelebrating) {
    ctx.save();
    const sparkleY = isWinter ? -76 : -62;
    for (let i = -1; i <= 1; i++) {
      const sx = i * 16;
      const sy = sparkleY - Math.abs(i) * 4 + Math.sin(time * 12 + i) * 2.5;
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      drawStarShape(ctx, sx, sy, 4, 5.5, 2.2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Throwing arm & held banana OR proud Thumbs-Up celebration arm
  if (isCelebrating) {
    ctx.save();
    ctx.translate(-11, -24);
    ctx.rotate(0.45 + Math.sin(time * 11) * 0.14);

    // Forearm raised forward/up
    ctx.fillStyle = isWinter ? '#0284c7' : '#92400e';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-13, -3.5, 14, 7, 3.5);
    ctx.fill();
    ctx.stroke();

    // Thumbs-up hand (or winter mitten!)
    ctx.save();
    ctx.translate(-15, -1);
    ctx.rotate(-0.45);
    ctx.fillStyle = isWinter ? '#ef4444' : '#fde68a';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;

    // Closed fist
    ctx.beginPath();
    ctx.roundRect(-5.5, -4.5, 10, 9.5, 4);
    ctx.fill();
    ctx.stroke();

    // Upright thumb pointing up!
    ctx.beginPath();
    ctx.roundRect(-2.5, -13.5, 5.2, 10.5, 2.6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  } else {
    let armAngle = -0.3 + Math.sin(time * 4) * 0.12;
    if (state === 'winding') {
      armAngle = 1.05; // Wound back ready to throw!
    } else if (state === 'thrown') {
      armAngle = -1.25 + throwAnim * 0.4;
    }

    ctx.save();
    ctx.translate(-9, -22);
    ctx.rotate(armAngle);

    ctx.fillStyle = isWinter ? '#0284c7' : '#92400e';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-12, -3.5, 14, 7, 3.5);
    ctx.fill();
    ctx.stroke();

    // Mitten or monkey paw
    ctx.fillStyle = isWinter ? '#ef4444' : '#fde68a';
    ctx.beginPath();
    ctx.arc(-13, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Banana in hand while waiting or winding up!
    if (state !== 'thrown') {
      ctx.save();
      ctx.translate(-16, -5);
      ctx.rotate(-0.45);
      drawBananaShape(ctx, 0.78);
      ctx.restore();
    }

    ctx.restore();
  }

  ctx.restore();
}

function drawBananaShape(ctx: CanvasRenderingContext2D, scale = 1): void {
  ctx.save();
  ctx.scale(scale, scale);

  ctx.fillStyle = '#facc15';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(-12, -10);
  ctx.quadraticCurveTo(10, -4, 14, 12);
  ctx.quadraticCurveTo(-2, 7, -12, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Highlight stripe
  ctx.strokeStyle = '#fef9c3';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-7, -5);
  ctx.quadraticCurveTo(5, -1, 9, 8);
  ctx.stroke();

  // Brown stem & tip
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.arc(-12, -10, 2.3, 0, Math.PI * 2);
  ctx.arc(14, 12, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawBananaProjectile(
  ctx: CanvasRenderingContext2D,
  banana: BananaProjectile,
  time: number
): void {
  if (banana.hit) return;
  ctx.save();
  ctx.translate(banana.x, banana.y);

  // Subtle warning glow halo so spinning banana pops clearly against any sky
  const glowR = 20 + Math.sin(time * 12) * 2;
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, glowR);
  glow.addColorStop(0, 'rgba(250, 204, 21, 0.55)');
  glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, glowR, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(banana.rotation);
  drawBananaShape(ctx, 1.12);

  ctx.restore();
}

