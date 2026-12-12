import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Flag, Home, Pause, Play, RotateCcw, Shield, Trophy, Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from './audio/soundEngine';
import {
  drawBananko,
  drawBananaProjectile,
  drawBonusItem,
  drawCharacter,
  drawFloatingTexts,
  drawParticles,
} from './canvas/drawEntities';
import {
  createAmbientParticles,
  drawGround,
  drawLevelMilestones,
  drawObstacles,
  drawWorldBackground,
  updateAmbientParticles,
} from './canvas/drawWorld';
import { GameOverModal } from './components/GameOverModal';
import { StartMenu } from './components/StartMenu';
import {
  AmbientParticle,
  BananaProjectile,
  BanankoEntity,
  BonusItem,
  BonusType,
  CharacterId,
  DIFFICULTIES,
  DifficultyId,
  FloatingText,
  GamePhase,
  HighScores,
  LOGICAL_HEIGHT,
  LevelMilestone,
  OBSTACLES_PER_LEVEL,
  Obstacle,
  PLAYABLE_HEIGHT,
  PLAYER_BASE_RADIUS,
  Particle,
  RunStats,
  SHIELD_DURATION,
  WorldId,
  getLevelGapHeight,
  getLevelSpeed,
} from './types/game';

const HIGHSCORE_STORAGE_KEY = 'veseli_polet_records_v1';
const PREFS_STORAGE_KEY = 'veseli_polet_prefs_v1';

function loadHighScores(): HighScores {
  try {
    const raw = localStorage.getItem(HIGHSCORE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<HighScores>;
      return {
        otroci: typeof parsed.otroci === 'number' ? parsed.otroci : 0,
        klasika: typeof parsed.klasika === 'number' ? parsed.klasika : 0,
      };
    }
  } catch {
    // Ignore storage errors
  }
  return { otroci: 0, klasika: 0 };
}

function saveHighScores(scores: HighScores): void {
  try {
    localStorage.setItem(HIGHSCORE_STORAGE_KEY, JSON.stringify(scores));
  } catch {
    // Ignore storage errors
  }
}

function loadPreferences(): {
  character: CharacterId;
  world: WorldId;
  difficulty: DifficultyId;
} {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const character: CharacterId =
        parsed.character === 'birdy' || parsed.character === 'koko' || parsed.character === 'skokica'
          ? parsed.character
          : 'birdy';
      const world: WorldId =
        parsed.world === 'gozd' || parsed.world === 'antarktika' || parsed.world === 'retro'
          ? parsed.world
          : 'gozd';
      const difficulty: DifficultyId =
        parsed.difficulty === 'otroci' || parsed.difficulty === 'klasika'
          ? parsed.difficulty
          : 'otroci';
      return { character, world, difficulty };
    }
  } catch {
    // Ignore storage errors
  }
  return { character: 'birdy', world: 'gozd', difficulty: 'otroci' };
}

function circleRectCollides(
  cx: number,
  cy: number,
  cr: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number
): boolean {
  if (rw <= 0 || rh <= 0) return false;
  const closestX = Math.max(rx, Math.min(cx, rx + rw));
  const closestY = Math.max(ry, Math.min(cy, ry + rh));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < cr * cr;
}

interface GameEngineState {
  phase: GamePhase;
  logicalWidth: number;
  time: number;
  scrollX: number;
  playerX: number;
  playerY: number;
  playerVy: number;
  playerRotation: number;
  wingPhase: number;
  tongueTimer: number;
  shieldTimer: number;
  invulnTimer: number;
  shakeTimer: number;
  flashAlpha: number;
  dyingTimer: number;
  score: number;
  level: number;
  obstaclesSpawnedCount: number;
  nextSpacing: number;
  stars: number;
  snacks: number;
  shieldsUsed: number;
  bananasDodged: number;
  nextObstacleId: number;
  nextBonusId: number;
  nextMilestoneId: number;
  nextBanankoId: number;
  nextBananaId: number;
  lastShieldSpawnObstacle: number;
  shieldCooldownUntil: number;
  lastBanankoObstacle: number;
  lastGapY: number;
  obstacles: Obstacle[];
  milestones: LevelMilestone[];
  bonuses: BonusItem[];
  banankos: BanankoEntity[];
  bananas: BananaProjectile[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  ambientParticles: AmbientParticle[];
}

export default function App() {
  const initialPrefs = useRef(loadPreferences());

  const [selectedCharacter, setSelectedCharacter] = useState<CharacterId>(
    initialPrefs.current.character
  );
  const [selectedWorld, setSelectedWorld] = useState<WorldId>(initialPrefs.current.world);
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyId>(
    initialPrefs.current.difficulty
  );
  const [phase, setPhase] = useState<GamePhase>('MENU');
  const [score, setScore] = useState<number>(0);
  const [level, setLevel] = useState<number>(1);
  const [shieldSecondsUi, setShieldSecondsUi] = useState<number>(0);
  const [highScores, setHighScores] = useState<HighScores>(() => loadHighScores());
  const [isMuted, setIsMuted] = useState<boolean>(() => soundEngine.isMuted());
  const [runStats, setRunStats] = useState<RunStats>({
    score: 0,
    level: 1,
    stars: 0,
    snacks: 0,
    shieldsUsed: 0,
    bananasDodged: 0,
    isNewRecord: false,
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const prefsRef = useRef({
    character: selectedCharacter,
    world: selectedWorld,
    difficulty: selectedDifficulty,
  });
  const highScoresRef = useRef<HighScores>(highScores);
  const prefersReducedMotionRef = useRef<boolean>(false);

  const engineRef = useRef<GameEngineState>({
    phase: 'MENU',
    logicalWidth: 420,
    time: 0,
    scrollX: 0,
    playerX: 120,
    playerY: PLAYABLE_HEIGHT * 0.44,
    playerVy: 0,
    playerRotation: 0,
    wingPhase: 0,
    tongueTimer: 0,
    shieldTimer: 0,
    invulnTimer: 0,
    shakeTimer: 0,
    flashAlpha: 0,
    dyingTimer: 0,
    score: 0,
    level: 1,
    obstaclesSpawnedCount: 0,
    nextSpacing: 285,
    stars: 0,
    snacks: 0,
    shieldsUsed: 0,
    bananasDodged: 0,
    nextObstacleId: 1,
    nextBonusId: 1,
    nextMilestoneId: 1,
    nextBanankoId: 1,
    nextBananaId: 1,
    lastShieldSpawnObstacle: -10,
    shieldCooldownUntil: 0,
    lastBanankoObstacle: 0,
    lastGapY: PLAYABLE_HEIGHT * 0.46,
    obstacles: [],
    milestones: [],
    bonuses: [],
    banankos: [],
    bananas: [],
    particles: [],
    floatingTexts: [],
    ambientParticles: createAmbientParticles(initialPrefs.current.world, 420, LOGICAL_HEIGHT),
  });

  useEffect(() => {
    prefsRef.current = {
      character: selectedCharacter,
      world: selectedWorld,
      difficulty: selectedDifficulty,
    };
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefsRef.current));
    } catch {
      // Ignore storage errors
    }
  }, [selectedCharacter, selectedWorld, selectedDifficulty]);

  useEffect(() => {
    highScoresRef.current = highScores;
  }, [highScores]);

  useEffect(() => {
    const inFlight = phase === 'PLAYING' || phase === 'DYING';
    window.__veseliPoletInFlight = inFlight;
    if (!inFlight && window.__veseliPoletPendingUpdate) {
      window.__veseliPoletPendingUpdate = false;
      window.location.reload();
    }
  }, [phase]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    prefersReducedMotionRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      prefersReducedMotionRef.current = e.matches;
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const eng = engineRef.current;
    eng.ambientParticles = createAmbientParticles(
      selectedWorld,
      eng.logicalWidth,
      LOGICAL_HEIGHT
    );
  }, [selectedWorld]);

  const spawnJumpParticles = useCallback((char: CharacterId, px: number, py: number) => {
    const eng = engineRef.current;
    if (char === 'koko') {
      const colors = ['#ffffff', '#fef3c7', '#fde68a'];
      for (let i = 0; i < 4; i++) {
        eng.particles.push({
          x: px - 12 + (Math.random() - 0.5) * 10,
          y: py + 6 + (Math.random() - 0.5) * 10,
          vx: -65 - Math.random() * 55,
          vy: 20 + Math.random() * 60,
          size: 4.5 + Math.random() * 2.5,
          alpha: 1,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.35,
          color: colors[i % colors.length],
          rotation: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 8,
          kind: 'feather',
        });
      }
    } else if (char === 'skokica') {
      eng.tongueTimer = 0.24;
      const colors = ['#38bdf8', '#7dd3fc', '#bae6fd'];
      for (let i = 0; i < 6; i++) {
        eng.particles.push({
          x: px - 6 + (Math.random() - 0.5) * 14,
          y: py + 12 + Math.random() * 6,
          vx: -50 - Math.random() * 75,
          vy: 45 + Math.random() * 95,
          size: 3 + Math.random() * 2.5,
          alpha: 0.95,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.25,
          color: colors[i % colors.length],
          rotation: 0,
          vr: 0,
          kind: 'droplet',
        });
      }
    } else {
      for (let i = 0; i < 3; i++) {
        eng.particles.push({
          x: px - 14,
          y: py + 4 + (Math.random() - 0.5) * 10,
          vx: -65 - Math.random() * 35,
          vy: 15 + (Math.random() - 0.5) * 35,
          size: 4 + Math.random() * 3,
          alpha: 0.75,
          life: 0,
          maxLife: 0.36 + Math.random() * 0.14,
          color: 'rgba(255,255,255,0.85)',
          rotation: 0,
          vr: 0,
          kind: 'puff',
        });
      }
    }
  }, []);

  const resetRunToReady = useCallback(() => {
    const eng = engineRef.current;
    const diff = DIFFICULTIES[prefsRef.current.difficulty];
    eng.phase = 'READY';
    eng.playerX = Math.min(Math.max(92, eng.logicalWidth * 0.27), 185);
    eng.playerY = PLAYABLE_HEIGHT * 0.44;
    eng.playerVy = 0;
    eng.playerRotation = 0;
    eng.wingPhase = 0;
    eng.tongueTimer = 0;
    eng.shieldTimer = 0;
    eng.invulnTimer = 0;
    eng.shakeTimer = 0;
    eng.flashAlpha = 0;
    eng.dyingTimer = 0;
    eng.score = 0;
    eng.level = 1;
    eng.obstaclesSpawnedCount = 0;
    eng.nextSpacing = diff.obstacleSpacing;
    eng.stars = 0;
    eng.snacks = 0;
    eng.shieldsUsed = 0;
    eng.bananasDodged = 0;
    eng.lastShieldSpawnObstacle = -10;
    eng.shieldCooldownUntil = 0;
    eng.lastBanankoObstacle = 0;
    eng.lastGapY = PLAYABLE_HEIGHT * (0.35 + Math.random() * 0.3);
    eng.obstacles = [];
    eng.milestones = [
      {
        id: eng.nextMilestoneId++,
        level: 1,
        x: eng.playerX + 185,
        crossed: false,
      },
    ];
    eng.bonuses = [];
    eng.banankos = [];
    eng.bananas = [];
    eng.particles = [];
    eng.floatingTexts = [];

    setScore(0);
    setLevel(1);
    setShieldSecondsUi(0);
    setPhase('READY');
  }, []);

  const triggerJump = useCallback(() => {
    soundEngine.unlock();
    const eng = engineRef.current;
    const { character, difficulty } = prefsRef.current;
    const diff = DIFFICULTIES[difficulty];

    if (eng.phase === 'READY') {
      eng.phase = 'PLAYING';
      setPhase('PLAYING');
    }

    if (eng.phase === 'PLAYING') {
      eng.playerVy = diff.jumpVelocity;
      eng.wingPhase = 0.6;
      soundEngine.playJump(character);
      spawnJumpParticles(character, eng.playerX, eng.playerY);
    }
  }, [spawnJumpParticles]);

  const handleToggleMute = useCallback(() => {
    const muted = soundEngine.toggleMute();
    setIsMuted(muted);
  }, []);

  const handleSelectCharacter = useCallback((id: CharacterId) => {
    soundEngine.unlock();
    setSelectedCharacter(id);
    soundEngine.playCharacterVoice(id);
  }, []);

  const handleSelectWorld = useCallback((id: WorldId) => {
    soundEngine.unlock();
    setSelectedWorld(id);
    soundEngine.playUiClick();
  }, []);

  const handleSelectDifficulty = useCallback((id: DifficultyId) => {
    soundEngine.unlock();
    setSelectedDifficulty(id);
    soundEngine.playUiClick();
  }, []);

  const handleStartGame = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    resetRunToReady();
  }, [resetRunToReady]);

  const handlePause = useCallback(() => {
    const eng = engineRef.current;
    if (eng.phase === 'PLAYING') {
      eng.phase = 'PAUSED';
      setPhase('PAUSED');
      soundEngine.playUiClick();
    } else if (eng.phase === 'PAUSED') {
      eng.phase = 'PLAYING';
      setPhase('PLAYING');
      soundEngine.playUiClick();
    }
  }, []);

  const handleBackToMenu = useCallback(() => {
    const eng = engineRef.current;
    eng.phase = 'MENU';
    eng.obstacles = [];
    eng.milestones = [];
    eng.bonuses = [];
    eng.banankos = [];
    eng.bananas = [];
    eng.particles = [];
    eng.floatingTexts = [];
    eng.shieldTimer = 0;
    setShieldSecondsUi(0);
    setPhase('MENU');
    soundEngine.playUiClick();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        const eng = engineRef.current;
        if (eng.phase === 'READY' || eng.phase === 'PLAYING') {
          e.preventDefault();
          triggerJump();
        }
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        const eng = engineRef.current;
        if (eng.phase === 'PLAYING' || eng.phase === 'PAUSED') {
          e.preventDefault();
          handlePause();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerJump, handlePause]);

  useEffect(() => {
    const updateSize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const rect = container.getBoundingClientRect();
      const cw = Math.max(300, rect.width);
      const ch = Math.max(300, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);

      const logicalWidth = Math.max(320, (cw / ch) * LOGICAL_HEIGHT);
      const eng = engineRef.current;
      const prevWidth = eng.logicalWidth;
      eng.logicalWidth = logicalWidth;
      eng.playerX = Math.min(Math.max(92, logicalWidth * 0.27), 185);

      if (Math.abs(prevWidth - logicalWidth) > 40) {
        eng.ambientParticles = createAmbientParticles(
          prefsRef.current.world,
          logicalWidth,
          LOGICAL_HEIGHT
        );
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    window.addEventListener('orientationchange', updateSize);
    return () => {
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('orientationchange', updateSize);
    };
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastNow = performance.now();

    const spawnObstacleAndMaybeBonus = (spawnX: number) => {
      const eng = engineRef.current;
      const diff = DIFFICULTIES[prefsRef.current.difficulty];

      eng.obstaclesSpawnedCount += 1;
      const upcomingLevel =
        Math.floor(eng.obstaclesSpawnedCount / OBSTACLES_PER_LEVEL) + 1;

      // Randomize gap size, width, spacing, vertical position, visual variant & oscillation!
      const baseGap = getLevelGapHeight(diff, upcomingLevel);
      const gapJitter = (Math.random() - 0.5) * 26;
      const gapHeight = Math.max(diff.minGapHeight, Math.min(baseGap + 18, baseGap + gapJitter));

      const width = Math.round(diff.obstacleWidth - 12 + Math.random() * 28);

      const margin = 64;
      const minGapY = margin + gapHeight / 2;
      const maxGapY = PLAYABLE_HEIGHT - margin - gapHeight / 2;
      const midY = PLAYABLE_HEIGHT * 0.5;

      // Avoid repeating the same height: 40% chance to swing toward opposite vertical half
      let baseGapY: number;
      if (Math.random() < 0.42) {
        const goHigh = eng.lastGapY > midY;
        const zoneMin = goHigh ? minGapY : midY + 18;
        const zoneMax = goHigh ? midY - 18 : maxGapY;
        baseGapY = zoneMin + Math.random() * Math.max(12, zoneMax - zoneMin);
      } else {
        const deltaRange = 235;
        const targetMin = Math.max(minGapY, eng.lastGapY - deltaRange);
        const targetMax = Math.min(maxGapY, eng.lastGapY + deltaRange);
        baseGapY = targetMin + Math.random() * Math.max(12, targetMax - targetMin);
      }
      baseGapY = Math.max(minGapY, Math.min(maxGapY, baseGapY));
      eng.lastGapY = baseGapY;

      // Moving obstacles appear gradually starting at Level 2 (higher chance as level rises)
      let oscAmp = 0;
      let oscSpeed = 0;
      const movingChance =
        upcomingLevel >= 2 ? Math.min(0.55, 0.22 + (upcomingLevel - 2) * 0.12) : 0;
      if (Math.random() < movingChance) {
        const maxSafeAmp = Math.min(
          44,
          Math.max(0, Math.min(baseGapY - minGapY, maxGapY - baseGapY))
        );
        if (maxSafeAmp >= 16) {
          oscAmp = 16 + Math.random() * (maxSafeAmp - 16);
          oscSpeed = 1.6 + Math.random() * 1.1;
        }
      }

      const prevObs = eng.obstacles[eng.obstacles.length - 1];
      const needsBanankoRoom =
        upcomingLevel >= 2 && eng.obstaclesSpawnedCount - eng.lastBanankoObstacle >= 2;
      const spacingFactor = needsBanankoRoom
        ? 1.08 + Math.random() * 0.28
        : 0.8 + Math.random() * 0.52;
      const nextSpacing = Math.round(diff.obstacleSpacing * spacingFactor);
      eng.nextSpacing = nextSpacing;

      const newObs: Obstacle = {
        id: eng.nextObstacleId++,
        x: spawnX,
        width,
        gapY: baseGapY,
        baseGapY,
        gapHeight,
        oscAmp,
        oscSpeed,
        oscPhase: Math.random() * Math.PI * 2,
        variant: Math.floor(Math.random() * 3),
        passed: false,
        seed: Math.floor(Math.random() * 100),
      };
      eng.obstacles.push(newObs);

      if (eng.obstaclesSpawnedCount % OBSTACLES_PER_LEVEL === 0) {
        const nextLevelNum =
          Math.floor(eng.obstaclesSpawnedCount / OBSTACLES_PER_LEVEL) + 1;
        eng.milestones.push({
          id: eng.nextMilestoneId++,
          level: nextLevelNum,
          x: spawnX + nextSpacing * 0.5,
          crossed: false,
        });
      }

      if (prevObs && Math.random() < 0.62) {
        const midX = (prevObs.x + prevObs.width + spawnX) * 0.5;
        const avgGapY = (prevObs.baseGapY + baseGapY) * 0.5;
        const offsetY = (Math.random() - 0.5) * 110;
        const bonusY = Math.max(68, Math.min(PLAYABLE_HEIGHT - 68, avgGapY + offsetY));

        const hasPendingShield = eng.bonuses.some(
          (b) => !b.collected && b.type === 'shield'
        );
        const canSpawnShield =
          eng.shieldTimer <= 0 &&
          !hasPendingShield &&
          eng.obstaclesSpawnedCount - eng.lastShieldSpawnObstacle >= 7 &&
          eng.time >= eng.shieldCooldownUntil;

        const roll = Math.random();
        let type: BonusType;
        if (canSpawnShield && roll >= 0.82) {
          type = 'shield';
          eng.lastShieldSpawnObstacle = eng.obstaclesSpawnedCount;
          eng.shieldCooldownUntil = eng.time + 12;
        } else {
          type = Math.random() < 0.56 ? 'star' : 'snack';
        }

        eng.bonuses.push({
          id: eng.nextBonusId++,
          type,
          x: midX,
          y: bonusY,
          baseY: bonusY,
          radius: 17,
          phase: Math.random() * Math.PI * 2,
          collected: false,
        });
      }

      // Spawn cheeky monkey Bananko on the ground in spacious open gaps starting at Level 2+
      if (upcomingLevel >= 2 && prevObs) {
        const gapSpace = spawnX - (prevObs.x + prevObs.width);
        const banankoX = prevObs.x + prevObs.width + gapSpace * 0.58;
        const hasNearbyBananko = eng.banankos.some(
          (b) => Math.abs(b.x - banankoX) < 300
        );
        const obstaclesSinceBananko =
          eng.obstaclesSpawnedCount - eng.lastBanankoObstacle;
        const mustSpawnBananko = obstaclesSinceBananko >= 4 && gapSpace >= 145;
        const randomSpawnBananko =
          obstaclesSinceBananko >= 2 && gapSpace >= 160 && Math.random() < 0.58;

        if (!hasNearbyBananko && (mustSpawnBananko || randomSpawnBananko)) {
          eng.lastBanankoObstacle = eng.obstaclesSpawnedCount;
          eng.banankos.push({
            id: eng.nextBanankoId++,
            x: banankoX,
            y: PLAYABLE_HEIGHT,
            state: 'waiting',
            windTimer: 0,
            throwAnim: 0,
            bobPhase: Math.random() * Math.PI * 2,
          });
        }
      }
    };

    const finishRunAsGameOver = () => {
      const eng = engineRef.current;
      if (eng.phase === 'GAME_OVER') return;

      const diffId = prefsRef.current.difficulty;
      const currentBest = highScoresRef.current[diffId];
      const isNewRecord = eng.score > currentBest;

      if (isNewRecord) {
        const updated: HighScores = {
          ...highScoresRef.current,
          [diffId]: eng.score,
        };
        highScoresRef.current = updated;
        setHighScores(updated);
        saveHighScores(updated);
        soundEngine.playNewRecord();
      }

      setRunStats({
        score: eng.score,
        level: eng.level,
        stars: eng.stars,
        snacks: eng.snacks,
        shieldsUsed: eng.shieldsUsed,
        bananasDodged: eng.bananasDodged,
        isNewRecord,
      });

      eng.phase = 'GAME_OVER';
      setPhase('GAME_OVER');
    };

    const triggerCrash = () => {
      const eng = engineRef.current;
      const char = prefsRef.current.character;

      soundEngine.playCrash(char);
      eng.shakeTimer = prefersReducedMotionRef.current ? 0 : 0.26;
      eng.flashAlpha = 0.54;
      eng.playerVy = -205;
      eng.dyingTimer = 0;
      eng.phase = 'DYING';
      setPhase('DYING');

      if (char === 'birdy' || char === 'koko') {
        const colors =
          char === 'birdy'
            ? ['#0ea5e9', '#38bdf8', '#bae6fd', '#0284c7']
            : ['#ffffff', '#fef3c7', '#ef4444', '#fde68a'];
        const count = char === 'koko' ? 18 : 14;
        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2 + Math.random() * 0.35;
          const spd = 85 + Math.random() * 145;
          eng.particles.push({
            x: eng.playerX,
            y: eng.playerY,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 45,
            size: 5 + Math.random() * 3.5,
            alpha: 1,
            life: 0,
            maxLife: 0.9 + Math.random() * 0.4,
            color: colors[i % colors.length],
            rotation: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 12,
            kind: 'feather',
          });
        }
      } else {
        const colors = ['#38bdf8', '#7dd3fc', '#bae6fd', '#4ade80'];
        for (let i = 0; i < 16; i++) {
          const ang = (i / 16) * Math.PI * 2 + Math.random() * 0.3;
          const spd = 95 + Math.random() * 130;
          eng.particles.push({
            x: eng.playerX,
            y: eng.playerY,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 55,
            size: 3.5 + Math.random() * 3,
            alpha: 1,
            life: 0,
            maxLife: 0.65 + Math.random() * 0.3,
            color: colors[i % colors.length],
            rotation: 0,
            vr: 0,
            kind: 'droplet',
          });
        }
      }
    };

    const absorbHitWithShield = (fromGround: boolean) => {
      const eng = engineRef.current;
      const diff = DIFFICULTIES[prefsRef.current.difficulty];
      eng.shieldTimer = 0;
      eng.shieldCooldownUntil = eng.time + 10;
      eng.shieldsUsed += 1;
      eng.invulnTimer = 1.15;
      eng.shakeTimer = prefersReducedMotionRef.current ? 0 : 0.14;
      setShieldSecondsUi(0);

      soundEngine.playShieldBlock();

      if (fromGround) {
        const r = PLAYER_BASE_RADIUS * diff.hitboxScale;
        eng.playerY = PLAYABLE_HEIGHT - r - 6;
        eng.playerVy = diff.jumpVelocity * 0.96;
      }

      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2;
        const spd = 90 + Math.random() * 120;
        eng.particles.push({
          x: eng.playerX,
          y: eng.playerY,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: 5 + Math.random() * 3,
          alpha: 1,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.2,
          color: i % 2 === 0 ? '#38bdf8' : '#e0f2fe',
          rotation: ang,
          vr: 4,
          kind: 'shieldShard',
        });
      }

      eng.floatingTexts.push({
        x: eng.playerX,
        y: eng.playerY - 30,
        vy: -55,
        text: 'Ščit odbil!',
        color: '#38bdf8',
        life: 0,
        maxLife: 0.85,
        scale: 1.05,
      });
    };

    const tick = (now: number) => {
      const rawDt = (now - lastNow) / 1000;
      const dt = Math.max(0, Math.min(rawDt, 0.032));
      lastNow = now;

      const eng = engineRef.current;
      const { character, world, difficulty } = prefsRef.current;
      const diff = DIFFICULTIES[difficulty];
      const activeSpeed = getLevelSpeed(diff, eng.level);

      if (eng.phase !== 'PAUSED') {
        eng.time += dt;
      }

      if (eng.phase !== 'PAUSED') {
        updateAmbientParticles(
          eng.ambientParticles,
          world,
          dt,
          eng.logicalWidth,
          LOGICAL_HEIGHT,
          eng.time
        );
      }

      if (eng.phase === 'MENU') {
        eng.scrollX += 46 * dt;
      } else if (eng.phase === 'READY') {
        eng.scrollX += diff.speed * 0.65 * dt;
        eng.playerY = PLAYABLE_HEIGHT * 0.44 + Math.sin(eng.time * 4.2) * 8;
        eng.playerRotation = Math.sin(eng.time * 4.2) * 0.06;
        eng.wingPhase += dt * 11;
      } else if (eng.phase === 'PLAYING') {
        eng.scrollX += activeSpeed * dt;
        eng.wingPhase += dt * (eng.playerVy < 0 ? 20 : 10);
        if (eng.tongueTimer > 0) eng.tongueTimer = Math.max(0, eng.tongueTimer - dt);
        if (eng.invulnTimer > 0) eng.invulnTimer = Math.max(0, eng.invulnTimer - dt);
        if (eng.shakeTimer > 0) eng.shakeTimer = Math.max(0, eng.shakeTimer - dt);
        if (eng.flashAlpha > 0) eng.flashAlpha = Math.max(0, eng.flashAlpha - dt * 2.2);

        // 5-second Shield countdown timer
        if (eng.shieldTimer > 0) {
          const prevSec = Math.ceil(eng.shieldTimer);
          eng.shieldTimer = Math.max(0, eng.shieldTimer - dt);
          const nextSec = Math.ceil(eng.shieldTimer);
          if (nextSec !== prevSec) {
            setShieldSecondsUi(nextSec);
          }
          if (eng.shieldTimer === 0) {
            eng.shieldCooldownUntil = eng.time + 10;
            eng.floatingTexts.push({
              x: eng.playerX,
              y: eng.playerY - 28,
              vy: -45,
              text: 'Ščit potekel',
              color: '#bae6fd',
              life: 0,
              maxLife: 0.75,
              scale: 0.9,
            });
          }
        }

        eng.playerVy = Math.min(diff.maxFallSpeed, eng.playerVy + diff.gravity * dt);
        eng.playerY += eng.playerVy * dt;

        const targetRot =
          eng.playerVy < 0
            ? Math.max(-0.42, (eng.playerVy / 380) * 0.42)
            : Math.min(1.05, (eng.playerVy / diff.maxFallSpeed) * 1.05);
        eng.playerRotation += (targetRot - eng.playerRotation) * Math.min(1, dt * 12);

        const r = PLAYER_BASE_RADIUS * diff.hitboxScale;
        if (eng.playerY < r + 4) {
          eng.playerY = r + 4;
          if (eng.playerVy < 0) eng.playerVy = 0;
        }

        if (character === 'koko' && Math.random() < dt * 2.4) {
          eng.particles.push({
            x: eng.playerX - 14,
            y: eng.playerY + 4,
            vx: -activeSpeed * 0.45,
            vy: 28 + Math.random() * 25,
            size: 4,
            alpha: 0.9,
            life: 0,
            maxLife: 0.75,
            color: '#ffffff',
            rotation: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 6,
            kind: 'feather',
          });
        }

        if (eng.obstacles.length === 0) {
          spawnObstacleAndMaybeBonus(Math.max(eng.logicalWidth + 90, eng.playerX + 350));
        } else {
          const lastObs = eng.obstacles[eng.obstacles.length - 1];
          if (lastObs.x <= eng.logicalWidth + 40) {
            spawnObstacleAndMaybeBonus(lastObs.x + eng.nextSpacing);
          }
        }

        for (const m of eng.milestones) {
          m.x -= activeSpeed * dt;
          if (!m.crossed && m.x <= eng.playerX) {
            m.crossed = true;
            eng.level = m.level;
            setLevel(m.level);
            soundEngine.playLevelUp();

            eng.floatingTexts.push({
              x: eng.playerX + 18,
              y: Math.max(100, eng.playerY - 38),
              vy: -52,
              text: `Yeah! Level ${m.level}!`,
              color: '#facc15',
              life: 0,
              maxLife: 1.15,
              scale: 1.25,
            });

            const confettiColors = ['#facc15', '#4ade80', '#38bdf8', '#fb7185', '#ffffff'];
            for (let i = 0; i < 16; i++) {
              const ang = -Math.PI * 0.8 + Math.random() * Math.PI * 1.6;
              const spd = 75 + Math.random() * 135;
              eng.particles.push({
                x: m.x,
                y: eng.playerY + (Math.random() - 0.5) * 90,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 60,
                size: 4 + Math.random() * 3,
                alpha: 1,
                life: 0,
                maxLife: 0.75 + Math.random() * 0.35,
                color: confettiColors[i % confettiColors.length],
                rotation: Math.random() * Math.PI * 2,
                vr: (Math.random() - 0.5) * 12,
                kind: 'confetti',
              });
            }
          }
        }
        eng.milestones = eng.milestones.filter((m) => m.x > -120);

        let crashed = false;
        for (const obs of eng.obstacles) {
          obs.x -= activeSpeed * dt;
          if (obs.oscAmp > 0) {
            obs.gapY = obs.baseGapY + Math.sin(eng.time * obs.oscSpeed + obs.oscPhase) * obs.oscAmp;
          }

          if (!obs.passed && obs.x + obs.width < eng.playerX) {
            obs.passed = true;
            eng.score += 1;
            setScore(eng.score);
            soundEngine.playPoint();
          }

          if (eng.invulnTimer <= 0 && !crashed) {
            const topH = obs.gapY - obs.gapHeight / 2;
            const bottomY = obs.gapY + obs.gapHeight / 2;
            const bottomH = PLAYABLE_HEIGHT - bottomY;

            const hitTop = circleRectCollides(
              eng.playerX,
              eng.playerY,
              r,
              obs.x,
              0,
              obs.width,
              topH
            );
            const hitBottom = circleRectCollides(
              eng.playerX,
              eng.playerY,
              r,
              obs.x,
              bottomY,
              obs.width,
              bottomH
            );

            if (hitTop || hitBottom) {
              if (eng.shieldTimer > 0) {
                absorbHitWithShield(false);
              } else {
                crashed = true;
              }
            }
          }
        }

        eng.obstacles = eng.obstacles.filter((o) => o.x + o.width > -90);

        for (const b of eng.bonuses) {
          b.x -= activeSpeed * dt;
          b.y = b.baseY + Math.sin(eng.time * 4.2 + b.phase) * 9;

          if (!b.collected) {
            const dx = b.x - eng.playerX;
            const dy = b.y - eng.playerY;
            const pickupDist = b.radius + PLAYER_BASE_RADIUS + 4;
            if (dx * dx + dy * dy <= pickupDist * pickupDist) {
              b.collected = true;
              soundEngine.playBonus(b.type);

              if (b.type === 'star') {
                eng.score += 5;
                eng.stars += 1;
                setScore(eng.score);
                eng.floatingTexts.push({
                  x: b.x,
                  y: b.y - 10,
                  vy: -60,
                  text: '+5',
                  color: '#facc15',
                  life: 0,
                  maxLife: 0.75,
                  scale: 1.1,
                });
              } else if (b.type === 'snack') {
                eng.score += 10;
                eng.snacks += 1;
                setScore(eng.score);
                eng.floatingTexts.push({
                  x: b.x,
                  y: b.y - 10,
                  vy: -65,
                  text: '+10',
                  color: '#fb923c',
                  life: 0,
                  maxLife: 0.85,
                  scale: 1.2,
                });
              } else {
                eng.shieldTimer = SHIELD_DURATION;
                eng.shieldCooldownUntil = eng.time + SHIELD_DURATION + 10;
                setShieldSecondsUi(Math.ceil(SHIELD_DURATION));
                eng.floatingTexts.push({
                  x: b.x,
                  y: b.y - 10,
                  vy: -60,
                  text: 'Ščit 5s!',
                  color: '#38bdf8',
                  life: 0,
                  maxLife: 0.85,
                  scale: 1.1,
                });
              }

              const burstColor =
                b.type === 'star' ? '#fde047' : b.type === 'snack' ? '#fb7185' : '#7dd3fc';
              for (let i = 0; i < 8; i++) {
                const ang = (i / 8) * Math.PI * 2;
                eng.particles.push({
                  x: b.x,
                  y: b.y,
                  vx: Math.cos(ang) * 95,
                  vy: Math.sin(ang) * 95,
                  size: 5,
                  alpha: 1,
                  life: 0,
                  maxLife: 0.4,
                  color: burstColor,
                  rotation: ang,
                  vr: 4,
                  kind: 'sparkle',
                });
              }
            }
          }
        }
        eng.bonuses = eng.bonuses.filter((b) => !b.collected && b.x > -60);

        // Update Bananko monkeys waiting on the ground and trigger banana throws
        for (const bananko of eng.banankos) {
          bananko.x -= activeSpeed * dt;
          const distToPlayer = bananko.x - eng.playerX;

          if (
            bananko.state === 'waiting' &&
            distToPlayer <= 315 &&
            distToPlayer > 115
          ) {
            bananko.state = 'winding';
            bananko.windTimer = 0.21;
            eng.floatingTexts.push({
              x: bananko.x,
              y: bananko.y - 72,
              vy: -32,
              text: 'Pazi!',
              color: '#facc15',
              life: 0,
              maxLife: 0.55,
              scale: 0.95,
            });
          } else if (bananko.state === 'winding') {
            bananko.windTimer -= dt;
            if (bananko.windTimer <= 0) {
              bananko.state = 'thrown';
              bananko.throwAnim = 0;
              soundEngine.playMonkeyThrow();

              const startX = bananko.x - 16;
              const startY = PLAYABLE_HEIGHT - 30;
              const bananaVx = -(
                activeSpeed + (difficulty === 'otroci' ? 110 : 145)
              );
              const flightDist = Math.max(80, startX - eng.playerX);
              const relSpeed = Math.max(120, -bananaVx);
              const tFlight = flightDist / relSpeed;
              const targetY = Math.max(
                135,
                Math.min(PLAYABLE_HEIGHT - 125, eng.playerY)
              );
              const gBanana = 420;
              const vy0 =
                (targetY - startY - 0.5 * gBanana * tFlight * tFlight) / tFlight;

              eng.bananas.push({
                id: eng.nextBananaId++,
                banankoId: bananko.id,
                x: startX,
                y: startY,
                vx: bananaVx,
                vy: vy0,
                rotation: 0,
                vr: -11,
                radius: 13,
                dodged: false,
                hit: false,
              });
            }
          } else if (bananko.state === 'thrown') {
            bananko.throwAnim = Math.min(1, bananko.throwAnim + dt * 4);
          }
        }
        eng.banankos = eng.banankos.filter((b) => b.x > -90);

        // Update spinning banana projectiles, dodge rewards & hit checks
        for (const banana of eng.bananas) {
          banana.x += banana.vx * dt;
          banana.y += banana.vy * dt;
          banana.vy += 420 * dt;
          banana.rotation += banana.vr * dt;

          if (!banana.hit && eng.invulnTimer <= 0 && !crashed) {
            const dx = banana.x - eng.playerX;
            const dy = banana.y - eng.playerY;
            const hitDist = r + banana.radius * diff.hitboxScale;
            if (dx * dx + dy * dy <= hitDist * hitDist) {
              banana.hit = true;
              if (eng.shieldTimer > 0) {
                absorbHitWithShield(false);
              } else {
                crashed = true;
                const thrower =
                  eng.banankos.find((b) => b.id === banana.banankoId) ??
                  eng.banankos.find((b) => b.state === 'thrown');
                if (thrower) {
                  thrower.state = 'celebrating';
                  thrower.x = Math.max(58, Math.min(eng.logicalWidth - 58, thrower.x));
                  soundEngine.playMonkeyCelebrate();
                  eng.floatingTexts.push({
                    x: thrower.x,
                    y: thrower.y - 82,
                    vy: -38,
                    text: 'Juhu!',
                    color: '#4ade80',
                    life: 0,
                    maxLife: 1.1,
                    scale: 1.15,
                  });
                  const cheerColors = ['#facc15', '#4ade80', '#38bdf8', '#fb7185'];
                  for (let i = 0; i < 12; i++) {
                    const ang = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
                    const spd = 70 + Math.random() * 115;
                    eng.particles.push({
                      x: thrower.x,
                      y: thrower.y - 40,
                      vx: Math.cos(ang) * spd,
                      vy: Math.sin(ang) * spd - 45,
                      size: 4 + Math.random() * 2.5,
                      alpha: 1,
                      life: 0,
                      maxLife: 0.75 + Math.random() * 0.35,
                      color: cheerColors[i % cheerColors.length],
                      rotation: Math.random() * Math.PI * 2,
                      vr: (Math.random() - 0.5) * 10,
                      kind: 'confetti',
                    });
                  }
                }
                eng.floatingTexts.push({
                  x: eng.playerX,
                  y: Math.max(95, eng.playerY - 34),
                  vy: -48,
                  text: 'Ups! Banana!',
                  color: '#facc15',
                  life: 0,
                  maxLife: 0.9,
                  scale: 1.05,
                });
                for (let i = 0; i < 10; i++) {
                  const ang = (i / 10) * Math.PI * 2;
                  const spd = 75 + Math.random() * 90;
                  eng.particles.push({
                    x: banana.x,
                    y: banana.y,
                    vx: Math.cos(ang) * spd,
                    vy: Math.sin(ang) * spd - 35,
                    size: 4.5 + Math.random() * 2.5,
                    alpha: 1,
                    life: 0,
                    maxLife: 0.55 + Math.random() * 0.25,
                    color: i % 2 === 0 ? '#facc15' : '#fef08a',
                    rotation: ang,
                    vr: 6,
                    kind: 'sparkle',
                  });
                }
              }
            }
          }

          if (!banana.dodged && !banana.hit && banana.x < eng.playerX - 28) {
            banana.dodged = true;
            eng.score += 2;
            eng.bananasDodged += 1;
            setScore(eng.score);
            soundEngine.playPoint();
            eng.floatingTexts.push({
              x: eng.playerX + 10,
              y: Math.max(90, eng.playerY - 34),
              vy: -52,
              text: '+2 Izognil!',
              color: '#fde047',
              life: 0,
              maxLife: 0.85,
              scale: 1.02,
            });
          }
        }
        eng.bananas = eng.bananas.filter(
          (b) => !b.hit && b.x > -100 && b.y < LOGICAL_HEIGHT + 40
        );

        if (!crashed && eng.playerY + r >= PLAYABLE_HEIGHT) {
          if (eng.shieldTimer > 0) {
            absorbHitWithShield(true);
          } else {
            eng.playerY = PLAYABLE_HEIGHT - r;
            crashed = true;
          }
        }

        if (crashed) {
          triggerCrash();
        }
      } else if (eng.phase === 'DYING') {
        eng.dyingTimer += dt;
        if (eng.shakeTimer > 0) eng.shakeTimer = Math.max(0, eng.shakeTimer - dt);
        if (eng.flashAlpha > 0) eng.flashAlpha = Math.max(0, eng.flashAlpha - dt * 2.2);

        eng.playerVy = Math.min(760, eng.playerVy + 1650 * dt);
        eng.playerY += eng.playerVy * dt;
        eng.playerRotation = Math.min(Math.PI * 0.55, eng.playerRotation + dt * 7);

        const hasCelebratingMonkey = eng.banankos.some(
          (b) => b.state === 'celebrating'
        );
        const minGroundWait = hasCelebratingMonkey ? 1.1 : 0.42;
        const maxAirWait = hasCelebratingMonkey ? 1.25 : 0.72;

        const groundStop = PLAYABLE_HEIGHT - PLAYER_BASE_RADIUS * 0.85;
        if (eng.playerY >= groundStop) {
          eng.playerY = groundStop;
          if (eng.dyingTimer >= minGroundWait) {
            finishRunAsGameOver();
          }
        } else if (eng.dyingTimer >= maxAirWait) {
          finishRunAsGameOver();
        }
      }

      if (eng.phase !== 'PAUSED') {
        for (const p of eng.particles) {
          p.life += dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.kind === 'droplet') {
            p.vy += 320 * dt;
          } else if (p.kind === 'feather') {
            p.vx *= 0.96;
            p.vy += 65 * dt;
            p.x += Math.sin(eng.time * 6 + p.rotation) * 24 * dt;
          } else if (p.kind === 'confetti') {
            p.vy += 180 * dt;
            p.vx *= 0.97;
          }
          p.rotation += p.vr * dt;
          p.alpha = 1 - p.life / p.maxLife;
        }
        eng.particles = eng.particles.filter((p) => p.life < p.maxLife);

        for (const ft of eng.floatingTexts) {
          ft.life += dt;
          ft.y += ft.vy * dt;
        }
        eng.floatingTexts = eng.floatingTexts.filter((ft) => ft.life < ft.maxLife);
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const sx = canvas.width / eng.logicalWidth;
          const sy = canvas.height / LOGICAL_HEIGHT;
          ctx.setTransform(sx, 0, 0, sy, 0, 0);

          ctx.save();
          if (eng.shakeTimer > 0) {
            const mag = 7 * (eng.shakeTimer / 0.26);
            ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
          }

          drawWorldBackground(
            ctx,
            world,
            eng.logicalWidth,
            LOGICAL_HEIGHT,
            eng.scrollX,
            eng.time,
            eng.ambientParticles
          );

          drawLevelMilestones(ctx, eng.milestones, eng.time);

          drawObstacles(ctx, world, eng.obstacles);

          for (const b of eng.bonuses) {
            drawBonusItem(ctx, b, eng.time);
          }

          drawGround(ctx, world, eng.logicalWidth, LOGICAL_HEIGHT, eng.scrollX);

          if (eng.phase !== 'MENU') {
            for (const bananko of eng.banankos) {
              drawBananko(ctx, {
                x: bananko.x,
                y: bananko.y,
                world,
                time: eng.time + bananko.bobPhase,
                state: bananko.state,
                throwAnim: bananko.throwAnim,
              });
            }

            for (const banana of eng.bananas) {
              drawBananaProjectile(ctx, banana, eng.time);
            }
          }

          drawParticles(ctx, eng.particles);

          if (eng.phase !== 'MENU') {
            drawCharacter(ctx, character, {
              x: eng.playerX,
              y: eng.playerY,
              rotation: eng.playerRotation,
              wingPhase: eng.wingPhase,
              time: eng.time,
              hasShield: eng.shieldTimer > 0,
              shieldRemaining: eng.shieldTimer,
              shieldMax: SHIELD_DURATION,
              invulnTimer: eng.invulnTimer,
              tongueTimer: eng.tongueTimer,
              isDead: eng.phase === 'DYING' || eng.phase === 'GAME_OVER',
            });
          }

          drawFloatingTexts(ctx, eng.floatingTexts);

          if (eng.flashAlpha > 0) {
            ctx.fillStyle = `rgba(255, 255, 255, ${eng.flashAlpha})`;
            ctx.fillRect(0, 0, eng.logicalWidth, LOGICAL_HEIGHT);
          }

          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const eng = engineRef.current;
    if (eng.phase === 'READY' || eng.phase === 'PLAYING') {
      e.preventDefault();
      triggerJump();
    }
  };

  const stopHudPointer = (e: React.PointerEvent) => {
    e.stopPropagation();
  };

  const isPlayingOrReady =
    phase === 'READY' || phase === 'PLAYING' || phase === 'PAUSED' || phase === 'DYING';

  return (
    <div
      ref={containerRef}
      onPointerDown={handleStagePointerDown}
      className="fixed inset-0 w-full h-[100dvh] overflow-hidden select-none bg-slate-900"
      style={{ touchAction: phase === 'READY' || phase === 'PLAYING' ? 'none' : 'manipulation' }}
    >
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* In-Game HUD */}
      {isPlayingOrReady && (
        <div className="absolute inset-x-0 top-0 z-20 p-3 sm:p-4 flex items-start justify-between pointer-events-none">
          <div className="flex flex-col items-start gap-1.5 pointer-events-none">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-950/45 backdrop-blur-sm text-white text-xs sm:text-sm font-bold tabular-nums">
              <Trophy className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>Rekord: {Math.max(highScores[selectedDifficulty], score)}</span>
            </div>

            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-400/90 text-slate-950 text-xs font-extrabold tabular-nums border border-slate-900/40">
              <Flag className="w-3.5 h-3.5 shrink-0" />
              <span>Level {level}</span>
            </div>

            {shieldSecondsUi > 0 && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-sky-500/90 text-white text-xs font-bold shadow-sm border border-white/50 tabular-nums">
                <Shield className="w-3.5 h-3.5 fill-white/30 shrink-0" />
                <span>Ščit: {shieldSecondsUi}s</span>
              </div>
            )}
          </div>

          <div className="absolute left-1/2 -translate-x-1/2 top-2.5 sm:top-3 pointer-events-none">
            <div
              aria-live="polite"
              className="font-display text-5xl sm:text-6xl font-bold text-white hud-score-outline tabular-nums leading-none"
            >
              {score}
            </div>
          </div>

          <div onPointerDown={stopHudPointer} className="flex items-center gap-2 pointer-events-auto">
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={isMuted ? 'Vklopi zvok' : 'Izklopi zvok'}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/90 hover:bg-white active:scale-95 text-slate-900 border-2 border-slate-900 shadow-[0_3px_0_#0f172a] transition-transform cursor-pointer"
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5 text-rose-600" />
              ) : (
                <Volume2 className="w-5 h-5 text-sky-600" />
              )}
            </button>

            <button
              type="button"
              onClick={resetRunToReady}
              aria-label="Začni znova"
              title="Začni znova"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/90 hover:bg-white active:scale-95 text-slate-900 border-2 border-slate-900 shadow-[0_3px_0_#0f172a] transition-transform cursor-pointer"
            >
              <RotateCcw className="w-5 h-5 text-emerald-700" />
            </button>

            {(phase === 'PLAYING' || phase === 'PAUSED') && (
              <button
                type="button"
                onClick={handlePause}
                aria-label={phase === 'PAUSED' ? 'Nadaljuj igro' : 'Premor'}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/90 hover:bg-white active:scale-95 text-slate-900 border-2 border-slate-900 shadow-[0_3px_0_#0f172a] transition-transform cursor-pointer"
              >
                {phase === 'PAUSED' ? (
                  <Play className="w-5 h-5 fill-slate-900" />
                ) : (
                  <Pause className="w-5 h-5" />
                )}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Ready prompt overlay */}
      {phase === 'READY' && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-end pb-28 sm:pb-32 pointer-events-none">
          <div className="px-6 py-3 rounded-2xl bg-slate-950/60 backdrop-blur-sm text-white text-center border border-white/20 shadow-lg animate-bounce">
            <p className="font-display text-2xl sm:text-3xl font-bold tracking-wide">
              Tapni za skok!
            </p>
            <p className="text-xs sm:text-sm text-sky-100 mt-0.5 font-medium">
              Dotakni se zaslona ali pritisni preslednico
            </p>
          </div>
        </div>
      )}

      {/* Pause Modal */}
      {phase === 'PAUSED' && (
        <div
          onPointerDown={stopHudPointer}
          style={{ touchAction: 'manipulation' }}
          className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm"
        >
          <div className="w-full max-w-xs bg-white rounded-3xl border-2 border-slate-900 shadow-[0_8px_0_#0f172a] p-6 flex flex-col items-center gap-4 text-center">
            <h2 className="font-display text-3xl font-bold text-slate-900">Premor</h2>
            <p className="text-sm text-slate-600 font-medium">
              Točke: <span className="font-bold text-slate-900 tabular-nums">{score}</span> · Level{' '}
              <span className="font-bold text-slate-900 tabular-nums">{level}</span>
            </p>
            <div className="w-full flex flex-col gap-2.5 mt-1">
              <button
                type="button"
                onClick={handlePause}
                className="w-full min-h-[48px] rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-500 hover:from-emerald-300 hover:to-emerald-400 text-slate-950 font-display font-bold text-lg border-2 border-slate-900 shadow-[0_4px_0_#0f172a] active:translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Play className="w-5 h-5 fill-slate-950" />
                <span>Nadaljuj</span>
              </button>
              <button
                type="button"
                onClick={resetRunToReady}
                className="w-full min-h-[46px] rounded-2xl bg-amber-100 hover:bg-amber-200 text-slate-900 font-bold text-sm border border-amber-300 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Začni znova</span>
              </button>
              <button
                type="button"
                onClick={handleBackToMenu}
                className="w-full min-h-[46px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm border border-slate-300 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Home className="w-4 h-4" />
                <span>Začetni zaslon</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Start Menu */}
      {phase === 'MENU' && (
        <StartMenu
          selectedCharacter={selectedCharacter}
          selectedWorld={selectedWorld}
          selectedDifficulty={selectedDifficulty}
          highScores={highScores}
          isMuted={isMuted}
          onSelectCharacter={handleSelectCharacter}
          onSelectWorld={handleSelectWorld}
          onSelectDifficulty={handleSelectDifficulty}
          onToggleMute={handleToggleMute}
          onStartGame={handleStartGame}
        />
      )}

      {/* Game Over Modal */}
      {phase === 'GAME_OVER' && (
        <GameOverModal
          stats={runStats}
          bestScore={highScores[selectedDifficulty]}
          character={selectedCharacter}
          difficulty={selectedDifficulty}
          onPlayAgain={resetRunToReady}
          onBackToMenu={handleBackToMenu}
        />
      )}
    </div>
  );
}
