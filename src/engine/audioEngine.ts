import { SND_FILES } from '../data/gameConfig';

export type SfxKind = 'power' | 'level' | 'shield' | 'smash' | 'nitro' | 'click' | 'ach';

const COLLECT_POOL_SIZE = 4;

export class AudioManager {
  private actx: AudioContext | null = null;
  private fadeTimers: Record<string, number> = {};
  private collectPool: HTMLAudioElement[] = [];
  private collectPoolIdx = 0;
  public sounds: Record<string, HTMLAudioElement> = {};
  public muted = false;
  public volume = 0.75;

  private targetVolFor(key: string): number {
    const effectiveMuted = this.muted || this.volume <= 0;
    const v = effectiveMuted ? 0 : this.volume;
    return key === 'engine' ? v * 0.65 : v;
  }

  private clearFade(key: string): void {
    const id = this.fadeTimers[key];
    if (id) {
      window.clearInterval(id);
      delete this.fadeTimers[key];
    }
  }

  public ensureContext(): AudioContext | null {
    if (!this.actx) {
      try {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (Ctx) this.actx = new Ctx();
      } catch {
        // AudioContext unavailable
      }
    }
    if (this.actx && this.actx.state === 'suspended') {
      this.actx.resume().catch(() => {});
    }
    return this.actx;
  }

  public initSounds(onLoaded: () => void): void {
    (Object.keys(SND_FILES) as Array<keyof typeof SND_FILES>).forEach(key => {
      const a = new Audio();
      a.preload = 'auto';
      if (key === 'opening' || key === 'engine') {
        a.loop = true;
      }
      let done = false;
      const once = () => {
        if (!done) {
          done = true;
          onLoaded();
        }
      };
      a.addEventListener('canplaythrough', once, { once: true });
      a.addEventListener('loadeddata', once, { once: true });
      a.addEventListener('error', once, { once: true });
      a.src = SND_FILES[key];
      a.load();
      this.sounds[key] = a;
    });

    this.collectPool = Array.from({ length: COLLECT_POOL_SIZE }, () => {
      const a = new Audio();
      a.preload = 'auto';
      a.src = SND_FILES.collect;
      return a;
    });
  }

  public applyVolume(muted: boolean, volume: number): void {
    this.muted = muted;
    this.volume = volume;
    const effectiveMuted = muted || volume <= 0;
    Object.entries(this.sounds).forEach(([k, a]) => {
      this.clearFade(k);
      a.muted = effectiveMuted;
      a.volume = this.targetVolFor(k);
    });
    this.collectPool.forEach(a => {
      a.muted = effectiveMuted;
      a.volume = effectiveMuted ? 0 : 0.85 * this.volume;
    });
  }

  public tone(
    freq: number,
    dur: number,
    type: OscillatorType = 'sine',
    vol = 0.16,
    slide = 0,
    delay = 0
  ): void {
    if (this.muted || this.volume <= 0) return;
    const c = this.ensureContext();
    if (!c) return;
    const t = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) {
      o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + dur);
    }
    g.gain.setValueAtTime(Math.max(0.0002, vol * this.volume), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  public sfx(name: SfxKind): void {
    switch (name) {
      case 'power':
        [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.16, 0, i * 0.06));
        break;
      case 'level':
        [392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.2, 'square', 0.08, 0, i * 0.08));
        break;
      case 'shield':
        this.tone(500, 0.34, 'sawtooth', 0.14, -360);
        this.tone(180, 0.28, 'square', 0.1, -90);
        break;
      case 'smash':
        this.tone(160, 0.24, 'sawtooth', 0.18, -100);
        this.tone(95, 0.28, 'square', 0.13, -45, 0.03);
        break;
      case 'nitro':
        this.tone(210, 0.55, 'sawtooth', 0.11, 860);
        break;
      case 'click':
        this.tone(640, 0.06, 'triangle', 0.08);
        break;
      case 'ach':
        [660, 880, 1320].forEach((f, i) => this.tone(f, 0.16, 'sine', 0.14, 0, i * 0.08));
        break;
    }
  }

  public revEngine(): void {
    if (this.muted || this.volume <= 0) return;
    this.tone(72, 0.22, 'sawtooth', 0.09, 78, 0);
    this.tone(148, 0.32, 'sawtooth', 0.07, -64, 0.2);
    this.tone(95, 0.18, 'triangle', 0.06, 55, 0.02);
  }

  public play(key: keyof typeof SND_FILES, restart = false, onBlocked?: () => void): void {
    const a = this.sounds[key];
    if (!a || this.muted || this.volume <= 0) return;
    this.clearFade(key);
    a.muted = false;
    a.volume = this.targetVolFor(key);
    try {
      if (restart) a.currentTime = 0;
      const p = a.play();
      if (p && p.catch) p.catch(() => onBlocked?.());
    } catch {
      onBlocked?.();
    }
  }

  public pause(key: keyof typeof SND_FILES, reset = false): void {
    const a = this.sounds[key];
    if (!a) return;
    this.clearFade(key);
    try {
      a.pause();
      if (reset) a.currentTime = 0;
    } catch {
      // Ignore
    }
  }

  public crossfade(
    fromKey: keyof typeof SND_FILES,
    toKey: keyof typeof SND_FILES,
    durationMs = 450,
    restartTo = true,
    onBlocked?: () => void
  ): void {
    const fromEl = this.sounds[fromKey];
    const toEl = this.sounds[toKey];
    this.clearFade(fromKey);
    this.clearFade(toKey);

    if (fromEl && !fromEl.paused) {
      const startVol = fromEl.volume;
      const startTime = performance.now();
      this.fadeTimers[fromKey] = window.setInterval(() => {
        const t = Math.min(1, (performance.now() - startTime) / durationMs);
        fromEl.volume = Math.max(0, startVol * (1 - t));
        if (t >= 1) {
          this.clearFade(fromKey);
          try {
            fromEl.pause();
            fromEl.currentTime = 0;
          } catch {
            // Ignore
          }
          fromEl.volume = this.targetVolFor(fromKey);
        }
      }, 25);
    }

    if (toEl && !this.muted && this.volume > 0) {
      const targetVol = this.targetVolFor(toKey);
      try {
        toEl.loop = true;
        toEl.muted = false;
        if (restartTo) toEl.currentTime = 0;
        toEl.volume = 0;
        const p = toEl.play();
        if (p && p.catch) p.catch(() => onBlocked?.());
      } catch {
        onBlocked?.();
      }
      if (targetVol > 0) {
        const startTime = performance.now();
        this.fadeTimers[toKey] = window.setInterval(() => {
          const t = Math.min(1, (performance.now() - startTime) / durationMs);
          toEl.volume = Math.min(targetVol, targetVol * t);
          if (t >= 1) {
            this.clearFade(toKey);
            toEl.volume = targetVol;
          }
        }, 25);
      }
    }
  }

  public playCollect(): void {
    if (this.muted || this.volume <= 0) return;
    const pool = this.collectPool;
    const c = pool.length ? pool[this.collectPoolIdx++ % pool.length] : this.sounds.collect;
    if (!c) return;
    try {
      c.muted = false;
      c.volume = 0.85 * this.volume;
      c.currentTime = 0;
      const p = c.play();
      if (p && p.catch) p.catch(() => {});
    } catch {
      // Ignore
    }
  }

  public setEnginePitch(speed: number): void {
    const eng = this.sounds.engine as HTMLAudioElement & {
      mozPreservesPitch?: boolean;
      webkitPreservesPitch?: boolean;
    };
    if (!eng) return;
    try {
      eng.preservesPitch = false;
      eng.mozPreservesPitch = false;
      eng.webkitPreservesPitch = false;
      eng.playbackRate = Math.max(0.5, Math.min(1.9, 0.78 + speed * 0.55));
    } catch {
      // Ignore
    }
  }
}
