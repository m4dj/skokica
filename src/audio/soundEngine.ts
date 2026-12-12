import { BonusType, CharacterId } from '../types/game';

const MUTE_STORAGE_KEY = 'veseli_polet_muted_v1';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    try {
      const saved = localStorage.getItem(MUTE_STORAGE_KEY);
      if (saved === 'true') {
        this.muted = true;
      }
    } catch {
      // Ignore storage errors
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    try {
      localStorage.setItem(MUTE_STORAGE_KEY, String(mute));
    } catch {
      // Ignore storage errors
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.unlock();
      this.playUiClick();
    }
    return this.muted;
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    this.unlock();
    if (!this.ctx || this.ctx.state !== 'running') {
      return this.ctx;
    }
    return this.ctx;
  }

  public playUiClick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.055);

    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playCharacterVoice(character: CharacterId): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (character === 'birdy') {
      const notes = [
        { start: 0, f1: 860, f2: 1320, dur: 0.075 },
        { start: 0.085, f1: 980, f2: 1480, dur: 0.09 },
      ];
      for (const n of notes) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.f1, now + n.start);
        osc.frequency.exponentialRampToValueAtTime(n.f2, now + n.start + n.dur);
        gain.gain.setValueAtTime(0.001, now + n.start);
        gain.gain.linearRampToValueAtTime(0.14, now + n.start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + n.start);
        osc.stop(now + n.start + n.dur + 0.01);
      }
    } else if (character === 'koko') {
      const clucks = [
        { start: 0, f1: 420, f2: 270, dur: 0.06 },
        { start: 0.075, f1: 480, f2: 290, dur: 0.075 },
        { start: 0.165, f1: 560, f2: 340, dur: 0.09 },
      ];
      for (const c of clucks) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(c.f1, now + c.start);
        osc.frequency.exponentialRampToValueAtTime(c.f2, now + c.start + c.dur);
        gain.gain.setValueAtTime(0.001, now + c.start);
        gain.gain.linearRampToValueAtTime(0.18, now + c.start + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + c.start + c.dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + c.start);
        osc.stop(now + c.start + c.dur + 0.01);
      }
    } else {
      const croaks = [
        { start: 0, f1: 185, f2: 390, dur: 0.085 },
        { start: 0.1, f1: 215, f2: 470, dur: 0.105 },
      ];
      for (const r of croaks) {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(r.f1, now + r.start);
        osc.frequency.exponentialRampToValueAtTime(r.f2, now + r.start + r.dur);

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(620, now + r.start);
        filter.Q.setValueAtTime(3.2, now + r.start);

        gain.gain.setValueAtTime(0.001, now + r.start);
        gain.gain.linearRampToValueAtTime(0.22, now + r.start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + r.start + r.dur);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + r.start);
        osc.stop(now + r.start + r.dur + 0.01);
      }
    }
  }

  public playJump(character: CharacterId): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';

    if (character === 'birdy') {
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.09);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);

      const chirp = ctx.createOscillator();
      const cGain = ctx.createGain();
      chirp.type = 'sine';
      chirp.frequency.setValueAtTime(920, now + 0.015);
      chirp.frequency.exponentialRampToValueAtTime(1260, now + 0.065);
      cGain.gain.setValueAtTime(0.045, now + 0.015);
      cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      chirp.connect(cGain);
      cGain.connect(ctx.destination);
      chirp.start(now + 0.015);
      chirp.stop(now + 0.075);
    } else if (character === 'koko') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(490, now + 0.075);
      gain.gain.setValueAtTime(0.13, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.095);

      const cluck = ctx.createOscillator();
      const cGain = ctx.createGain();
      cluck.type = 'triangle';
      cluck.frequency.setValueAtTime(460, now + 0.02);
      cluck.frequency.exponentialRampToValueAtTime(300, now + 0.07);
      cGain.gain.setValueAtTime(0.07, now + 0.02);
      cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      cluck.connect(cGain);
      cGain.connect(ctx.destination);
      cluck.start(now + 0.02);
      cluck.stop(now + 0.08);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(560, now + 0.11);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);

      const drop = ctx.createOscillator();
      const dGain = ctx.createGain();
      drop.type = 'sine';
      drop.frequency.setValueAtTime(640, now + 0.04);
      drop.frequency.exponentialRampToValueAtTime(980, now + 0.085);
      dGain.gain.setValueAtTime(0.05, now + 0.04);
      dGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      drop.connect(dGain);
      dGain.connect(ctx.destination);
      drop.start(now + 0.04);
      drop.stop(now + 0.095);
    }
  }

  public playPoint(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const g1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(987.77, now);
    osc1.frequency.setValueAtTime(1318.51, now + 0.06);

    g1.gain.setValueAtTime(0.11, now);
    g1.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc1.connect(g1);
    g1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.23);
  }

  public playBonus(type: BonusType): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (type === 'star') {
      const notes = [1046.5, 1318.5, 1567.98];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.055);
        gain.gain.setValueAtTime(0.13, now + idx * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.055);
        osc.stop(now + idx * 0.055 + 0.17);
      });
    } else if (type === 'snack') {
      const notes = [783.99, 987.77, 1174.66, 1567.98];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.045);
        gain.gain.setValueAtTime(0.14, now + idx * 0.045);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.045 + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.045);
        osc.stop(now + idx * 0.045 + 0.19);
      });
    } else {
      const notes = [587.33, 880, 1174.66];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.06);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.03, now + idx * 0.06 + 0.22);
        gain.gain.setValueAtTime(0.13, now + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.24);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 0.25);
      });
    }
  }

  public playLevelUp(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Formant-filtered energetic "Yeah!" cheer sweep
    const voice = ctx.createOscillator();
    const formant = ctx.createBiquadFilter();
    const vGain = ctx.createGain();

    voice.type = 'sawtooth';
    voice.frequency.setValueAtTime(240, now);
    voice.frequency.exponentialRampToValueAtTime(480, now + 0.11);
    voice.frequency.exponentialRampToValueAtTime(420, now + 0.34);

    formant.type = 'bandpass';
    formant.Q.setValueAtTime(3.6, now);
    formant.frequency.setValueAtTime(520, now);
    formant.frequency.exponentialRampToValueAtTime(1650, now + 0.12);
    formant.frequency.exponentialRampToValueAtTime(1250, now + 0.34);

    vGain.gain.setValueAtTime(0.001, now);
    vGain.gain.linearRampToValueAtTime(0.24, now + 0.04);
    vGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    voice.connect(formant);
    formant.connect(vGain);
    vGain.connect(ctx.destination);
    voice.start(now);
    voice.stop(now + 0.39);

    // Joyful arcade level-up fanfare chord
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  public playShieldBlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(540, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.22);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playCrash(character: CharacterId): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Punchy cartoon impact thud
    const bufferSize = Math.floor(ctx.sampleRate * 0.14);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(character === 'skokica' ? 1100 : 720, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.28, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    // 2. Character-specific comical crash shriek / vocalization
    if (character === 'birdy') {
      // Frantic descending bird tweet-whistle ("Čiiiv-čiv-uu!")
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1420, now + 0.02);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(1060, now + 0.19);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.42);

      gain.gain.setValueAtTime(0.2, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + 0.02);
      osc.stop(now + 0.45);
    } else if (character === 'koko') {
      // Panicked chicken alarm squawk ("Ko-ko-ko-daaaak!")
      const squawks = [
        { t: 0.01, f1: 720, f2: 490, dur: 0.075 },
        { t: 0.095, f1: 810, f2: 520, dur: 0.075 },
        { t: 0.18, f1: 920, f2: 340, dur: 0.24 },
      ];
      for (const s of squawks) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1100, now + s.t);
        bp.Q.setValueAtTime(2.2, now + s.t);

        osc.frequency.setValueAtTime(s.f1, now + s.t);
        osc.frequency.exponentialRampToValueAtTime(s.f2, now + s.t + s.dur);
        gain.gain.setValueAtTime(0.22, now + s.t);
        gain.gain.exponentialRampToValueAtTime(0.001, now + s.t + s.dur);

        osc.connect(bp);
        bp.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + s.t);
        osc.stop(now + s.t + s.dur + 0.01);
      }
    } else {
      // Skokica comical bubbly frog groan ("Kvaa-buu!")
      const osc = ctx.createOscillator();
      const filter2 = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(290, now + 0.02);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(78, now + 0.4);

      filter2.type = 'bandpass';
      filter2.frequency.setValueAtTime(580, now + 0.02);
      filter2.frequency.exponentialRampToValueAtTime(220, now + 0.4);
      filter2.Q.setValueAtTime(3.0, now + 0.02);

      gain.gain.setValueAtTime(0.26, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

      osc.connect(filter2);
      filter2.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + 0.02);
      osc.stop(now + 0.43);
    }
  }

  public playMonkeyThrow(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Playful monkey "u-u-a!" + throw whoosh
    const calls = [
      { t: 0, f1: 420, f2: 680, dur: 0.065 },
      { t: 0.075, f1: 520, f2: 880, dur: 0.085 },
    ];
    for (const c of calls) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(c.f1, now + c.t);
      osc.frequency.exponentialRampToValueAtTime(c.f2, now + c.t + c.dur);
      gain.gain.setValueAtTime(0.001, now + c.t);
      gain.gain.linearRampToValueAtTime(0.14, now + c.t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + c.t + c.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + c.t);
      osc.stop(now + c.t + c.dur + 0.01);
    }

    // Soft spinning whoosh
    const whoosh = ctx.createOscillator();
    const wGain = ctx.createGain();
    whoosh.type = 'sine';
    whoosh.frequency.setValueAtTime(280, now + 0.08);
    whoosh.frequency.exponentialRampToValueAtTime(620, now + 0.22);
    wGain.gain.setValueAtTime(0.08, now + 0.08);
    wGain.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
    whoosh.connect(wGain);
    wGain.connect(ctx.destination);
    whoosh.start(now + 0.08);
    whoosh.stop(now + 0.24);
  }

  public playMonkeyCelebrate(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Happy celebratory monkey chatter ("u-u-a-a!")
    const cheers = [
      { t: 0.08, f1: 480, f2: 760, dur: 0.08 },
      { t: 0.18, f1: 560, f2: 920, dur: 0.08 },
      { t: 0.28, f1: 680, f2: 1180, dur: 0.13 },
    ];
    for (const c of cheers) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(c.f1, now + c.t);
      osc.frequency.exponentialRampToValueAtTime(c.f2, now + c.t + c.dur);
      gain.gain.setValueAtTime(0.001, now + c.t);
      gain.gain.linearRampToValueAtTime(0.15, now + c.t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + c.t + c.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + c.t);
      osc.stop(now + c.t + c.dur + 0.01);
    }
  }

  public playNewRecord(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const melody = [523.25, 659.25, 783.99, 1046.5];
    melody.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.085;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + (idx === 3 ? 0.35 : 0.14));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + (idx === 3 ? 0.36 : 0.15));
    });
  }
}

export const soundEngine = new SoundEngine();
