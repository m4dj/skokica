export type CharacterId = 'birdy' | 'koko' | 'skokica';
export type WorldId = 'gozd' | 'antarktika' | 'retro';
export type DifficultyId = 'otroci' | 'klasika';
export type GamePhase = 'MENU' | 'READY' | 'PLAYING' | 'PAUSED' | 'DYING' | 'GAME_OVER';
export type BonusType = 'star' | 'snack' | 'shield';

export const APP_VERSION = 'v1.4.3';
export const APP_VERSION_NAME = 'Različica 1.4.3';
export const APP_CHANGELOG = 'Opica Bananko skoči od veselja in pokaže palec gor, ko zadene lik';
export const APP_AUTHOR = 'Izdelava by m4dj';

export const OBSTACLES_PER_LEVEL = 7;
export const SHIELD_DURATION = 5.0;

export interface CharacterConfig {
  id: CharacterId;
  name: string;
  subtitle: string;
  accentColor: string;
  badgeBg: string;
}

export interface WorldConfig {
  id: WorldId;
  name: string;
  subtitle: string;
  skyTop: string;
  skyBottom: string;
  accentColor: string;
}

export interface DifficultyConfig {
  id: DifficultyId;
  name: string;
  description: string;
  speed: number;
  maxSpeed: number;
  speedStepPerLevel: number;
  gravity: number;
  jumpVelocity: number;
  maxFallSpeed: number;
  gapHeight: number;
  minGapHeight: number;
  gapStepPerLevel: number;
  obstacleSpacing: number;
  obstacleWidth: number;
  hitboxScale: number;
}

export interface Obstacle {
  id: number;
  x: number;
  width: number;
  gapY: number;
  baseGapY: number;
  gapHeight: number;
  oscAmp: number;
  oscSpeed: number;
  oscPhase: number;
  variant: number;
  passed: boolean;
  seed: number;
}

export interface LevelMilestone {
  id: number;
  level: number;
  x: number;
  crossed: boolean;
}

export interface BonusItem {
  id: number;
  type: BonusType;
  x: number;
  y: number;
  baseY: number;
  radius: number;
  phase: number;
  collected: boolean;
}

export interface BanankoEntity {
  id: number;
  x: number;
  y: number;
  state: 'waiting' | 'winding' | 'thrown' | 'celebrating';
  windTimer: number;
  throwAnim: number;
  bobPhase: number;
}

export interface BananaProjectile {
  id: number;
  banankoId?: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  vr: number;
  radius: number;
  dodged: boolean;
  hit: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  rotation: number;
  vr: number;
  kind: 'feather' | 'droplet' | 'puff' | 'sparkle' | 'shieldShard' | 'confetti';
}

export interface AmbientParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vr: number;
  swayPhase: number;
  color: string;
  alpha: number;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface HighScores {
  otroci: number;
  klasika: number;
}

export interface RunStats {
  score: number;
  level: number;
  stars: number;
  snacks: number;
  shieldsUsed: number;
  bananasDodged: number;
  isNewRecord: boolean;
}

export const LOGICAL_HEIGHT = 640;
export const GROUND_HEIGHT = 76;
export const PLAYABLE_HEIGHT = LOGICAL_HEIGHT - GROUND_HEIGHT;
export const PLAYER_BASE_RADIUS = 19;

export const CHARACTERS: CharacterConfig[] = [
  {
    id: 'birdy',
    name: 'Birdy',
    subtitle: 'Moder ptiček · klasičen let',
    accentColor: '#0ea5e9',
    badgeBg: '#e0f2fe',
  },
  {
    id: 'koko',
    name: 'Koko',
    subtitle: 'Bela kokoška · pušča peresa',
    accentColor: '#ef4444',
    badgeBg: '#fee2e2',
  },
  {
    id: 'skokica',
    name: 'Skokica',
    subtitle: 'Zelena žabica · brizga kapljice',
    accentColor: '#16a34a',
    badgeBg: '#dcfce7',
  },
];

export const WORLDS: WorldConfig[] = [
  {
    id: 'gozd',
    name: 'Gozd',
    subtitle: 'Drevesna debla in padajoči listi',
    skyTop: '#7dd3fc',
    skyBottom: '#fef9c3',
    accentColor: '#15803d',
  },
  {
    id: 'antarktika',
    name: 'Antarktika',
    subtitle: 'Ledeni svečniki in padajoči sneg',
    skyTop: '#1d4ed8',
    skyBottom: '#bae6fd',
    accentColor: '#0284c7',
  },
  {
    id: 'retro',
    name: 'Retro kraljestvo',
    subtitle: 'Zelene cevi in piksel oblački',
    skyTop: '#38bdf8',
    skyBottom: '#bae6fd',
    accentColor: '#16a34a',
  },
];

export const DIFFICULTIES: Record<DifficultyId, DifficultyConfig> = {
  otroci: {
    id: 'otroci',
    name: 'Otroci',
    description: 'Začne počasi, postopoma se pospešuje',
    speed: 155,
    maxSpeed: 245,
    speedStepPerLevel: 15,
    gravity: 840,
    jumpVelocity: -322,
    maxFallSpeed: 420,
    gapHeight: 192,
    minGapHeight: 150,
    gapStepPerLevel: 5,
    obstacleSpacing: 285,
    obstacleWidth: 66,
    hitboxScale: 0.76,
  },
  klasika: {
    id: 'klasika',
    name: 'Klasika',
    description: 'Hiter tempo z naraščajočimi nivoji',
    speed: 225,
    maxSpeed: 335,
    speedStepPerLevel: 18,
    gravity: 1280,
    jumpVelocity: -415,
    maxFallSpeed: 560,
    gapHeight: 144,
    minGapHeight: 118,
    gapStepPerLevel: 4,
    obstacleSpacing: 255,
    obstacleWidth: 68,
    hitboxScale: 0.88,
  },
};

export function getLevelSpeed(diff: DifficultyConfig, level: number): number {
  return Math.min(diff.maxSpeed, diff.speed + (level - 1) * diff.speedStepPerLevel);
}

export function getLevelGapHeight(diff: DifficultyConfig, level: number): number {
  return Math.max(diff.minGapHeight, diff.gapHeight - (level - 1) * diff.gapStepPerLevel);
}
