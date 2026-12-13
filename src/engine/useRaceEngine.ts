import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ACHIEVEMENTS,
  BIOMES,
  DAILY_REWARDS,
  DIFFICULTY_CONFIG,
  IMG_FILES,
  LANES,
  OBSTACLE_SPECS,
  PAINT_COLORS,
  PLAYER_CARS,
  PLAYER_W_SCALE,
  POWER_UPS,
  SND_FILES,
  STEER_LIMIT,
  generateDailyMissions,
  getLocalDateKey,
  getPaintFilter,
  getPreviousDateKey,
  isPaintUnlocked,
  xpForNextLevel,
} from '../data/gameConfig';
import { AudioManager } from './audioEngine';
import {
  createAsphaltTile,
  drawFxCanvas,
  drawRoadCanvas,
  getBiomeState,
} from './roadRenderer';
import type {
  ActivePowerUps,
  CoinEntity,
  DailyMission,
  Difficulty,
  GameState,
  HudSnapshot,
  MissionKind,
  ObstacleEntity,
  Particle,
  PickupEntity,
  PowerUpKind,
  RainDrop,
  SaveData,
  SkidMark,
  SpeedLine,
  WeatherKind,
} from '../types/game';

const LS_KEY = 'carRacing.v2';
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(arr: readonly T[]): T => arr[(Math.random() * arr.length) | 0];

function getMenuNightTarget(): number {
  const now = new Date();
  const h = now.getHours() + now.getMinutes() / 60;
  // Sunrise 6..8, Day 8..17, Dusk 17..20, Night 20..5, Pre-dawn 5..6
  if (h >= 8 && h < 17) return 0;
  if (h >= 6 && h < 8) return clamp((8 - h) / 2 * 0.45, 0, 0.45);
  if (h >= 17 && h < 20) return clamp(((h - 17) / 3) * 0.9, 0, 0.9);
  if (h >= 5 && h < 6) return clamp(0.9 - (h - 5) * 0.45, 0.45, 0.9);
  return 0.92;
}

function loadSaveData(): SaveData {
  const today = getLocalDateKey();
  const base: SaveData = {
    best: 0,
    coins: 0,
    games: 0,
    diff: 'normal',
    car: 0,
    color: 0,
    unlockedColors: [],
    muted: false,
    volume: 0.75,
    vibration: true,
    xp: 0,
    playerLevel: 1,
    lastRun: null,
    topRuns: [],
    daily: { lastClaim: '', streak: 0 },
    missions: generateDailyMissions(today),
    missionDate: today,
    seen: {},
    ach: {},
    smash: 0,
    pus: {},
    rain: 0,
  };
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      Object.assign(base, parsed);
    }
  } catch {
    // Ignore storage errors
  }
  if (typeof base.volume !== 'number' || Number.isNaN(base.volume)) base.volume = 0.75;
  base.volume = clamp(base.volume, 0, 1);
  if (typeof base.car !== 'number' || base.car < 0 || base.car >= PLAYER_CARS.length) base.car = 0;
  if (!Array.isArray(base.unlockedColors)) {
    base.unlockedColors = [];
  } else {
    base.unlockedColors = base.unlockedColors.filter((c): c is string => typeof c === 'string');
  }
  if (
    typeof base.color !== 'number' ||
    base.color < 0 ||
    base.color >= PAINT_COLORS.length ||
    !isPaintUnlocked(PAINT_COLORS[base.color], base.unlockedColors)
  ) {
    base.color = 0;
  }
  if (!DIFFICULTY_CONFIG[base.diff]) base.diff = 'normal';
  if (typeof base.vibration !== 'boolean') base.vibration = true;
  if (typeof base.xp !== 'number' || base.xp < 0) base.xp = 0;
  if (typeof base.playerLevel !== 'number' || base.playerLevel < 1) base.playerLevel = 1;
  if (!base.daily || typeof base.daily !== 'object') base.daily = { lastClaim: '', streak: 0 };
  if (typeof base.daily.lastClaim !== 'string') base.daily.lastClaim = '';
  if (typeof base.daily.streak !== 'number' || base.daily.streak < 0) base.daily.streak = 0;
  if (!Array.isArray(base.topRuns)) base.topRuns = [];
  if (!base.seen || typeof base.seen !== 'object') base.seen = {};
  if (!base.ach || typeof base.ach !== 'object') base.ach = {};
  if (!base.pus || typeof base.pus !== 'object') base.pus = {};
  if (
    base.lastRun !== null &&
    (typeof base.lastRun !== 'object' ||
      typeof base.lastRun.score !== 'number' ||
      typeof base.lastRun.meters !== 'number' ||
      typeof base.lastRun.coins !== 'number')
  ) {
    base.lastRun = null;
  }
  const missionsValid =
    base.missionDate === today &&
    Array.isArray(base.missions) &&
    base.missions.length === 3 &&
    base.missions.every(
      m =>
        m &&
        typeof m.id === 'string' &&
        typeof m.text === 'string' &&
        typeof m.target === 'number' &&
        typeof m.progress === 'number' &&
        typeof m.reward === 'number'
    );
  if (!missionsValid) {
    base.missionDate = today;
    base.missions = generateDailyMissions(today);
  }
  return base;
}

export interface RaceEngineRefs {
  stageRef: React.RefObject<HTMLDivElement | null>;
  bgCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  objectContainerRef: React.RefObject<HTMLDivElement | null>;
  fxCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  playerRef: React.RefObject<HTMLImageElement | null>;
}

export function useRaceEngine(refs: RaceEngineRefs) {
  const initialSave = useRef<SaveData>(loadSaveData());
  const audioRef = useRef<AudioManager>(new AudioManager());
  const [saveState, setSaveState] = useState<SaveData>(() => ({ ...initialSave.current }));
  const [garageOpen, setGarageOpen] = useState(false);
  const [awardsOpen, setAwardsOpen] = useState(false);
  const [steerActive, setSteerActive] = useState<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  });

  const [hud, setHud] = useState<HudSnapshot>(() => ({
    state: 'loading',
    paused: false,
    loadProgress: 0,
    score: 0,
    coins: 0,
    meters: 0,
    best: initialSave.current.best,
    kmh: 0,
    speedPct: 0,
    level: 1,
    levelPct: 0,
    biomeName: BIOMES[0].name,
    weather: 'clear',
    activePowerUps: { shield: false, magnet: 0, nitro: 0, double: 0, slow: 0 },
    banner: null,
    toast: null,
    gameOver: null,
  }));

  const [externalModalOpen, setExternalModalOpen] = useState(false);

  const modalOpenRef = useRef(false);
  modalOpenRef.current = garageOpen || awardsOpen || externalModalOpen;

  const imagesRef = useRef<Record<string, HTMLImageElement>>({});
  const asphaltPatternRef = useRef<CanvasPattern | null>(null);
  const bannerIdRef = useRef(0);
  const toastQueueRef = useRef<Array<{ text: string; icon?: string }>>([]);
  const toastBusyRef = useRef(false);
  const toastTimersRef = useRef<{ hide: number; next: number }>({ hide: 0, next: 0 });

  const layoutRef = useRef({ VW: 360, VH: 640, W: 360, H: 640, offX: 0, dpr: 1, S: 1 });
  const inputRef = useRef({ inL: false, inR: false, dragId: null as number | null });

  const simRef = useRef({
    state: 'loading' as GameState,
    paused: false,
    loadProgress: 0,
    spd: 0.28,
    scroll: 0,
    distH: 0,
    meters: 0,
    level: 1,
    score: 0,
    coins: 0,
    sinceSpawn: 0,
    nextGap: 0.5,
    lastOb: -1,
    lastPU: -99,
    time: 0,
    hudTimer: 0,
    shake: 0,
    flash: 0,
    night: 0,
    rain: 0,
    rainDrops: [] as RainDrop[],
    speedLines: [] as SpeedLine[],
    skids: [] as SkidMark[],
    smoked: 0,
    skidTimer: 0,
    smashRun: 0,
    rainRun: 0,
    pendingOpening: false,
    lastBiomeIdx: 0,
    weather: 'clear' as WeatherKind,
  });

  const fxRef = useRef<ActivePowerUps>({
    shield: false,
    magnet: 0,
    nitro: 0,
    double: 0,
    slow: 0,
    ghost: 0,
  });

  const playerStateRef = useRef({
    nx: 0,
    vx: 0,
    tx: 0,
    useTarget: false,
    tilt: 0,
    w: 76,
    h: 152,
    y: 0,
    paint: '',
  });

  const worldRef = useRef({
    obstacles: [] as ObstacleEntity[],
    coins: [] as CoinEntity[],
    pickups: [] as PickupEntity[],
    parts: [] as Particle[],
  });

  const persistSave = useCallback(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(initialSave.current));
    } catch {
      // Ignore
    }
    const s = initialSave.current;
    setSaveState({
      ...s,
      unlockedColors: s.unlockedColors.slice(),
      daily: { ...s.daily },
      missions: s.missions.map(m => ({ ...m })),
      topRuns: s.topRuns.slice(),
      seen: { ...s.seen },
      ach: { ...s.ach },
      pus: { ...s.pus },
    });
  }, []);

  // Retention hook: update matching daily missions cleanly
  const advanceMissions = useCallback(
    (kind: MissionKind, amount: number, mode: 'add' | 'max' = 'add', skipPersist = false) => {
      const s = initialSave.current;
      const today = getLocalDateKey();
      if (s.missionDate !== today) {
        s.missionDate = today;
        s.missions = generateDailyMissions(today);
      }
      let dirty = false;
      s.missions.forEach((m: DailyMission) => {
        if (m.kind !== kind || m.claimed) return;
        const nextVal =
          mode === 'max'
            ? Math.min(m.target, Math.max(m.progress, amount))
            : Math.min(m.target, m.progress + amount);
        if (nextVal !== m.progress) {
          m.progress = nextVal;
          dirty = true;
        }
      });
      if (dirty && !skipPersist) persistSave();
      return dirty;
    },
    [persistSave]
  );

  const showBanner = useCallback((text: string, color: string) => {
    const id = ++bannerIdRef.current;
    setHud(prev => ({ ...prev, banner: { id, text, color } }));
  }, []);

  const clearToasts = useCallback(() => {
    window.clearTimeout(toastTimersRef.current.hide);
    window.clearTimeout(toastTimersRef.current.next);
    toastTimersRef.current.hide = 0;
    toastTimersRef.current.next = 0;
    toastQueueRef.current.length = 0;
    toastBusyRef.current = false;
  }, []);

  const drainToast = useCallback(() => {
    const next = toastQueueRef.current.shift();
    if (!next) {
      toastBusyRef.current = false;
      setHud(prev => ({ ...prev, toast: null }));
      return;
    }
    toastBusyRef.current = true;
    setHud(prev => ({ ...prev, toast: next }));
    toastTimersRef.current.hide = window.setTimeout(() => {
      setHud(prev => ({ ...prev, toast: null }));
      toastTimersRef.current.next = window.setTimeout(drainToast, 320);
    }, 2200);
  }, []);

  const queueToast = useCallback(
    (text: string, icon?: string) => {
      toastQueueRef.current.push({ text, icon });
      if (!toastBusyRef.current) drainToast();
    },
    [drainToast]
  );

  const unlockAchievement = useCallback(
    (id: string) => {
      const s = initialSave.current;
      if (s.ach[id]) return;
      s.ach[id] = 1;
      persistSave();
      const found = ACHIEVEMENTS.find(a => a.id === id);
      if (found) {
        queueToast(`${found.name} unlocked!`, found.icon);
        audioRef.current.sfx('ach');
      }
    },
    [persistSave, queueToast]
  );

  const syncHudNow = useCallback((gameOverData?: HudSnapshot['gameOver']) => {
    const sim = simRef.current;
    const fx = fxRef.current;
    const kmh = sim.state === 'playing' ? Math.min(399, Math.round(sim.spd * 210)) : 0;
    const speedPct = sim.state === 'playing' ? clamp((kmh / 320) * 100, 8, 100) : 0;
    const bState = getBiomeState(sim.meters);
    setHud(prev => ({
      ...prev,
      state: sim.state,
      paused: sim.paused,
      loadProgress: sim.loadProgress,
      score: sim.score,
      coins: sim.coins,
      meters: Math.floor(sim.meters),
      best: initialSave.current.best,
      kmh,
      speedPct,
      level: sim.level,
      levelPct: clamp(((sim.meters % 400) / 400) * 100, 0, 100),
      biomeName: BIOMES[bState.idx].name,
      weather: sim.weather,
      activePowerUps: {
        shield: fx.shield,
        magnet: fx.magnet,
        nitro: fx.nitro,
        double: fx.double,
        slow: fx.slow,
      },
      banner: gameOverData === null ? null : prev.banner,
      toast: gameOverData === null ? null : prev.toast,
      gameOver: gameOverData === undefined ? prev.gameOver : gameOverData,
    }));
  }, []);

  const tryOpeningMusic = useCallback(() => {
    const sim = simRef.current;
    const s = initialSave.current;
    const audio = audioRef.current;
    if (sim.state !== 'menu' || s.muted || s.volume <= 0 || !audio.sounds.opening) return;
    try {
      audio.sounds.opening.loop = true;
      if (!audio.sounds.opening.paused) return;
      const p = audio.sounds.opening.play();
      if (p && p.catch) {
        p.catch(() => {
          sim.pendingOpening = true;
        });
      }
    } catch {
      sim.pendingOpening = true;
    }
  }, []);

  const applyPaintFilter = useCallback(() => {
    const c = PAINT_COLORS[initialSave.current.color] || PAINT_COLORS[0];
    playerStateRef.current.paint = getPaintFilter(c);
  }, []);

  const clearWorld = useCallback(() => {
    const w = worldRef.current;
    w.obstacles.forEach(o => o.el.remove());
    w.coins.forEach(c => c.el.remove());
    w.pickups.forEach(p => p.el.remove());
    w.obstacles.length = 0;
    w.coins.length = 0;
    w.pickups.length = 0;
    w.parts.length = 0;
    simRef.current.skids.length = 0;
  }, []);

  const pauseGame = useCallback(() => {
    const sim = simRef.current;
    if (sim.state !== 'playing' || sim.paused) return;
    sim.paused = true;
    audioRef.current.pause('engine');
    inputRef.current.inL = false;
    inputRef.current.inR = false;
    inputRef.current.dragId = null;
    playerStateRef.current.useTarget = false;
    setSteerActive({ left: false, right: false });
    syncHudNow();
  }, [syncHudNow]);

  const resumeGame = useCallback(() => {
    const sim = simRef.current;
    if (sim.state !== 'playing' || !sim.paused) return;
    sim.paused = false;
    audioRef.current.applyVolume(initialSave.current.muted, initialSave.current.volume);
    audioRef.current.play('engine');
    syncHudNow();
  }, [syncHudNow]);

  const startGame = useCallback(() => {
    const audio = audioRef.current;
    audio.ensureContext();
    const sim = simRef.current;
    sim.pendingOpening = false;
    clearWorld();

    Object.assign(sim, {
      state: 'playing' as GameState,
      paused: false,
      spd: 0.28,
      distH: 0,
      meters: 0,
      level: 1,
      score: 0,
      coins: 0,
      sinceSpawn: 0,
      nextGap: 0.55,
      lastOb: -1,
      lastPU: -99,
      time: 0,
      hudTimer: 0,
      shake: 0,
      flash: 0,
      smashRun: 0,
      rainRun: 0,
      lastBiomeIdx: 0,
    });
    sim.rainDrops.length = 0;
    sim.speedLines.length = 0;

    Object.assign(fxRef.current, {
      shield: false,
      magnet: 0,
      nitro: 0,
      double: 0,
      slow: 0,
      ghost: 0,
    });

    Object.assign(playerStateRef.current, {
      nx: 0,
      vx: 0,
      tx: 0,
      useTarget: false,
      tilt: 0,
    });

    const playerEl = refs.playerRef.current;
    if (playerEl) {
      playerEl.style.visibility = 'visible';
      playerEl.style.opacity = '1';
    }

    clearToasts();
    audio.applyVolume(initialSave.current.muted, initialSave.current.volume);
    audio.crossfade('opening', 'engine', 450, true);
    showBanner('GO!', '#7dff9b');
    syncHudNow(null);
  }, [clearToasts, clearWorld, refs.playerRef, showBanner, syncHudNow]);

  const toMenu = useCallback(() => {
    clearToasts();
    clearWorld();
    const sim = simRef.current;
    sim.state = 'menu';
    sim.paused = false;
    inputRef.current.dragId = null;
    inputRef.current.inL = false;
    inputRef.current.inR = false;
    playerStateRef.current.useTarget = false;
    setSteerActive({ left: false, right: false });

    const playerEl = refs.playerRef.current;
    if (playerEl) playerEl.style.visibility = 'hidden';

    Object.assign(fxRef.current, {
      shield: false,
      magnet: 0,
      nitro: 0,
      double: 0,
      slow: 0,
      ghost: 0,
    });

    // Ensure daily missions stay fresh if midnight passed
    const today = getLocalDateKey();
    if (initialSave.current.missionDate !== today) {
      initialSave.current.missionDate = today;
      initialSave.current.missions = generateDailyMissions(today);
      persistSave();
    }

    syncHudNow(null);
    const s = initialSave.current;
    if (!s.muted && s.volume > 0) {
      audioRef.current.crossfade('engine', 'opening', 500, false, () => {
        simRef.current.pendingOpening = true;
      });
    } else {
      audioRef.current.pause('engine');
    }
  }, [clearToasts, clearWorld, persistSave, refs.playerRef, syncHudNow]);

  const toggleMute = useCallback(() => {
    const s = initialSave.current;
    s.muted = !s.muted;
    if (!s.muted && s.volume <= 0) s.volume = 0.75;
    audioRef.current.applyVolume(s.muted, s.volume);
    persistSave();
    if (!s.muted) {
      if (simRef.current.state === 'menu') tryOpeningMusic();
      else if (simRef.current.state === 'playing' && !simRef.current.paused) {
        audioRef.current.play('engine');
      }
    } else {
      audioRef.current.pause('opening');
    }
  }, [persistSave, tryOpeningMusic]);

  const setVolume = useCallback(
    (pct: number) => {
      const s = initialSave.current;
      const v = clamp(pct / 100, 0, 1);
      s.volume = v;
      if (v > 0 && s.muted) s.muted = false;
      else if (v === 0) s.muted = true;
      audioRef.current.applyVolume(s.muted, s.volume);
      persistSave();
      if (!s.muted && s.volume > 0) {
        if (simRef.current.state === 'menu') tryOpeningMusic();
        else if (simRef.current.state === 'playing' && !simRef.current.paused) {
          audioRef.current.play('engine');
        }
      } else {
        audioRef.current.pause('opening');
      }
    },
    [persistSave, tryOpeningMusic]
  );

  const setDifficulty = useCallback(
    (diff: Difficulty) => {
      initialSave.current.diff = diff;
      persistSave();
      audioRef.current.sfx('click');
    },
    [persistSave]
  );

  const setCar = useCallback(
    (idx: number) => {
      const safeIdx = clamp(idx, 0, PLAYER_CARS.length - 1);
      initialSave.current.car = safeIdx;
      persistSave();
      const playerEl = refs.playerRef.current;
      if (playerEl) {
        playerEl.src = PLAYER_CARS[safeIdx].src;
      }
      audioRef.current.sfx('click');
    },
    [persistSave, refs.playerRef]
  );

  const setColor = useCallback(
    (idx: number) => {
      const safeIdx = clamp(idx, 0, PAINT_COLORS.length - 1);
      const paint = PAINT_COLORS[safeIdx];
      if (!paint || !isPaintUnlocked(paint, initialSave.current.unlockedColors)) return;
      initialSave.current.color = safeIdx;
      persistSave();
      applyPaintFilter();
      audioRef.current.sfx('click');
    },
    [applyPaintFilter, persistSave]
  );

  const buyColor = useCallback(
    (idx: number): boolean => {
      const safeIdx = clamp(idx, 0, PAINT_COLORS.length - 1);
      const s = initialSave.current;
      const paint = PAINT_COLORS[safeIdx];
      if (!paint) return false;
      if (isPaintUnlocked(paint, s.unlockedColors)) {
        s.color = safeIdx;
        applyPaintFilter();
        persistSave();
        audioRef.current.sfx('click');
        return true;
      }
      const price = paint.price ?? 0;
      if (s.coins < price) {
        audioRef.current.sfx('click');
        return false;
      }
      s.coins -= price;
      s.unlockedColors = [...s.unlockedColors, paint.name];
      s.color = safeIdx;
      applyPaintFilter();
      persistSave();
      audioRef.current.sfx('power');
      return true;
    },
    [applyPaintFilter, persistSave]
  );

  const setSteerLeft = useCallback((down: boolean) => {
    inputRef.current.inL = down;
    if (down) {
      inputRef.current.dragId = null;
      playerStateRef.current.useTarget = false;
    }
    setSteerActive(prev => (prev.left === down ? prev : { ...prev, left: down }));
  }, []);

  const setSteerRight = useCallback((down: boolean) => {
    inputRef.current.inR = down;
    if (down) {
      inputRef.current.dragId = null;
      playerStateRef.current.useTarget = false;
    }
    setSteerActive(prev => (prev.right === down ? prev : { ...prev, right: down }));
  }, []);

  const playClick = useCallback(() => {
    audioRef.current.sfx('click');
  }, []);

  const vibrateShort = useCallback((ms = 10) => {
    if (!initialSave.current.vibration) return;
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(ms);
      } catch {
        // Ignore unsupported vibration
      }
    }
  }, []);

  const triggerLaunchShake = useCallback(() => {
    simRef.current.shake = Math.max(simRef.current.shake, 0.34);
  }, []);

  const playRev = useCallback(() => {
    audioRef.current.revEngine();
  }, []);

  const toggleVibration = useCallback(() => {
    initialSave.current.vibration = !initialSave.current.vibration;
    persistSave();
    audioRef.current.sfx('click');
  }, [persistSave]);

  const markSeen = useCallback(
    (key: string) => {
      if (initialSave.current.seen[key]) return;
      initialSave.current.seen[key] = true;
      persistSave();
    },
    [persistSave]
  );

  const claimDailyReward = useCallback((): number => {
    const s = initialSave.current;
    const today = getLocalDateKey();
    if (s.daily.lastClaim === today) return 0;
    const yesterday = getPreviousDateKey(today);
    const nextStreak = s.daily.lastClaim === yesterday ? (s.daily.streak % 7) + 1 : 1;
    const reward = DAILY_REWARDS[nextStreak - 1] ?? DAILY_REWARDS[0];
    s.daily = { lastClaim: today, streak: nextStreak };
    s.coins += reward;
    persistSave();
    audioRef.current.sfx('power');
    return reward;
  }, [persistSave]);

  const claimMission = useCallback(
    (id: string): number => {
      const s = initialSave.current;
      const m = s.missions.find(item => item.id === id);
      if (!m || m.claimed || m.progress < m.target) return 0;
      m.claimed = true;
      s.coins += m.reward;
      persistSave();
      audioRef.current.sfx('power');
      return m.reward;
    },
    [persistSave]
  );

  const resetProgress = useCallback(() => {
    const today = getLocalDateKey();
    const s = initialSave.current;
    const keepMuted = s.muted;
    const keepVol = s.volume;
    const keepVib = s.vibration;
    Object.assign(s, {
      best: 0,
      coins: 0,
      games: 0,
      diff: 'normal' as Difficulty,
      car: 0,
      color: 0,
      unlockedColors: [],
      muted: keepMuted,
      volume: keepVol,
      vibration: keepVib,
      xp: 0,
      playerLevel: 1,
      lastRun: null,
      topRuns: [],
      daily: { lastClaim: '', streak: 0 },
      missions: generateDailyMissions(today),
      missionDate: today,
      seen: {},
      ach: {},
      smash: 0,
      pus: {},
      rain: 0,
    });
    if (refs.playerRef.current) {
      refs.playerRef.current.src = PLAYER_CARS[0].src;
    }
    applyPaintFilter();
    persistSave();
    syncHudNow();
    audioRef.current.sfx('click');
  }, [applyPaintFilter, persistSave, refs.playerRef, syncHudNow]);

  /* =====================================================================
     SIMULATION + PRELOAD + EVENT BINDINGS
     ===================================================================== */
  useEffect(() => {
    const bgCanvas = refs.bgCanvasRef.current;
    const fxCanvas = refs.fxCanvasRef.current;
    const goc = refs.objectContainerRef.current;
    const playerEl = refs.playerRef.current;
    const stageEl = refs.stageRef.current;
    if (!bgCanvas || !fxCanvas || !goc || !playerEl || !stageEl) return;

    const bctx = bgCanvas.getContext('2d');
    const fctx = fxCanvas.getContext('2d');
    if (!bctx || !fctx) return;

    const asphaltTile = createAsphaltTile();

    const resize = () => {
      const L = layoutRef.current;
      L.VW = window.innerWidth;
      L.VH = window.innerHeight;
      L.dpr = Math.min(window.devicePixelRatio || 1, 2);
      L.W = clamp(Math.round(L.VH * 0.64), 320, Math.min(L.VW, 580));
      L.H = L.VH;
      L.offX = Math.round((L.VW - L.W) / 2);
      L.S = L.W / 360;

      bgCanvas.width = Math.round(L.VW * L.dpr);
      bgCanvas.height = Math.round(L.VH * L.dpr);
      fxCanvas.width = Math.round(L.W * L.dpr);
      fxCanvas.height = Math.round(L.H * L.dpr);
      goc.style.left = `${L.offX}px`;
      goc.style.width = `${L.W}px`;
      document.documentElement.style.setProperty('--W', `${L.W}px`);
      asphaltPatternRef.current = bctx.createPattern(asphaltTile, 'repeat');
    };

    resize();
    window.addEventListener('resize', resize);
    const onOrient = () => window.setTimeout(resize, 150);
    window.addEventListener('orientationchange', onOrient);

    applyPaintFilter();
    audioRef.current.applyVolume(initialSave.current.muted, initialSave.current.volume);

    const aspect = (key: string) => {
      const im = imagesRef.current[key];
      return im && im.naturalWidth ? im.naturalHeight / im.naturalWidth : 2.05;
    };

    const addPart = (p: Particle) => {
      if (worldRef.current.parts.length < 600) worldRef.current.parts.push(p);
    };

    const burst = (
      x: number,
      y: number,
      n: number,
      opt: {
        s0: number;
        s1: number;
        l0: number;
        l1: number;
        r0: number;
        r1: number;
        rEnd?: number;
        cols: string[];
        add?: boolean;
        a?: number;
        vy?: number;
        g?: number;
      }
    ) => {
      const S = layoutRef.current.S;
      for (let i = 0; i < n; i++) {
        const ang = rand(0, 6.283);
        const spd = rand(opt.s0, opt.s1);
        addPart({
          t: 'c',
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd + (opt.vy || 0),
          g: opt.g || 0,
          life: 0,
          max: rand(opt.l0, opt.l1),
          r0: rand(opt.r0, opt.r1) * S,
          r1: (opt.rEnd || 0) * S,
          col: pick(opt.cols),
          add: !!opt.add,
          a: opt.a || 1,
        });
      }
    };

    const floatText = (x: number, y: number, text: string, col: string) => {
      addPart({
        t: 'txt',
        x,
        y,
        vx: 0,
        vy: -70 * layoutRef.current.S,
        g: 0,
        life: 0,
        max: 0.85,
        text,
        col,
        a: 1,
      });
    };

    const explosion = (x: number, y: number, big: boolean) => {
      const S = layoutRef.current.S;
      burst(x, y, big ? 48 : 24, {
        s0: 80 * S,
        s1: 340 * S,
        l0: 0.35,
        l1: 0.85,
        r0: 3,
        r1: 8,
        rEnd: 0,
        cols: ['#ffe27a', '#ff9f1c', '#ff4a1a', '#fff'],
        add: true,
        g: 200 * S,
      });
      burst(x, y, big ? 16 : 8, {
        s0: 30 * S,
        s1: 120 * S,
        l0: 0.7,
        l1: 1.4,
        r0: 12,
        r1: 24,
        rEnd: 44,
        cols: ['#222', '#444', '#555'],
        a: 0.55,
        vy: -30 * S,
      });
      addPart({
        t: 'ring',
        x,
        y,
        life: 0,
        max: 0.45,
        r0: 10 * S,
        r1: (big ? 150 : 90) * S,
        col: '#ffd27a',
        a: 1,
      });
    };

    const addEl = <T extends HTMLElement>(el: T): T => {
      goc.insertBefore(el, fxCanvas);
      return el;
    };

    const spawnObstacleAt = (nx: number, type: number) => {
      const L = layoutRef.current;
      const spec = OBSTACLE_SPECS[type];
      const el = addEl(new Image());
      el.src = spec.src;
      el.className = 'obj obstacle';
      el.alt = spec.name;
      el.draggable = false;
      const ow = spec.wScale * L.W;
      const oh = ow * aspect(spec.key);
      el.style.width = `${ow.toFixed(1)}px`;
      el.style.height = `${oh.toFixed(1)}px`;
      const o: ObstacleEntity = {
        el,
        type,
        wScale: spec.wScale,
        nx,
        y: -oh / L.H - 0.03,
        rot: 0,
        smash: null,
      };
      worldRef.current.obstacles.push(o);
      return o;
    };

    const spawnCoin = (nx: number, y: number) => {
      const el = addEl(new Image());
      el.src = IMG_FILES.coin;
      el.className = 'obj coin';
      el.alt = 'Star coin';
      el.draggable = false;
      worldRef.current.coins.push({ el, nx, y });
    };

    const spawnPickup = (nx: number, y: number, kind: PowerUpKind) => {
      const el = addEl(document.createElement('div'));
      el.className = 'obj pickup';
      el.style.setProperty('--pc', POWER_UPS[kind].color);
      el.innerHTML = `<i><img src="${POWER_UPS[kind].icon}" alt="${POWER_UPS[kind].name}" draggable="false" /></i>`;
      worldRef.current.pickups.push({ el, nx, y, kind });
    };

    const hasObstacleInLane = (nx: number, yMin = -0.55, yMax = 0.25) =>
      worldRef.current.obstacles.some(
        o => !o.smash && o.y >= yMin && o.y <= yMax && Math.abs(o.nx - nx) < 0.145
      );

    const hasTopCollectibleNear = (yMax = 0.14) =>
      worldRef.current.coins.some(c => c.y < yMax) ||
      worldRef.current.pickups.some(p => p.y < yMax);

    const interval = () => {
      const sim = simRef.current;
      const d = DIFFICULTY_CONFIG[initialSave.current.diff];
      return Math.max(0.38, sim.spd * 0.54) * d.gap * (1 - Math.min(0.22, (sim.level - 1) * 0.025));
    };

    const pickObstacleType = (exclude = -1) => {
      let type: number;
      do {
        type = (Math.random() * OBSTACLE_SPECS.length) | 0;
      } while (type === exclude || type === simRef.current.lastOb);
      simRef.current.lastOb = type;
      return type;
    };

    const spawnObstacleRow = () => {
      const sim = simRef.current;
      if (hasTopCollectibleNear(0.1)) {
        sim.nextGap = 0.18;
        return;
      }
      const d = DIFFICULTY_CONFIG[initialSave.current.diff];
      const freeLanes = LANES.filter(lx => !hasObstacleInLane(lx, -0.55, 0.22));
      if (!freeLanes.length) {
        sim.nextGap = 0.2;
        return;
      }

      const maxSpawn = Math.min(freeLanes.length - 1, sim.level >= 5 && d.dbl > 1 ? 3 : 2);
      let count = 1;
      if (maxSpawn >= 2 && sim.level >= 2 && Math.random() < Math.min(0.42, 0.12 * (sim.level - 1)) * d.dbl) {
        count = maxSpawn >= 3 && Math.random() < 0.25 ? 3 : 2;
      }

      const pool = freeLanes.slice();
      for (let i = pool.length - 1; i > 0; i--) {
        const j = (Math.random() * (i + 1)) | 0;
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }

      let prevType = -1;
      for (let i = 0; i < count; i++) {
        const type = pickObstacleType(prevType);
        prevType = type;
        const laneX = clamp(pool[i] + rand(-0.012, 0.012), -STEER_LIMIT, STEER_LIMIT);
        spawnObstacleAt(laneX, type);
      }
      sim.nextGap = interval();
    };

    const spawnCoinPattern = () => {
      const L = layoutRef.current;
      const sim = simRef.current;
      const coinHalfH = (0.095 * L.W) / L.H;
      const n = 4 + ((Math.random() * 3) | 0);
      const style = pick(['line', 'zig', 'wave', 'arc'] as const);
      const step = Math.max(0.08, coinHalfH * 1.55);
      const base = pick(LANES) * 0.72;
      const startY = -n * step - coinHalfH;

      let withPU: PowerUpKind | null = null;
      if (sim.time - sim.lastPU > 11 && Math.random() < 0.46) {
        const kinds = (Object.keys(POWER_UPS) as PowerUpKind[]).filter(
          k => !(k === 'shield' && fxRef.current.shield)
        );
        withPU = pick(kinds);
        sim.lastPU = sim.time;
      }

      for (let i = 0; i < n; i++) {
        let x = base;
        if (style === 'zig') x = base + (i % 2 ? 0.085 : -0.085);
        if (style === 'wave') x = base + 0.12 * Math.sin(i * 1.15);
        if (style === 'arc') x = (-0.18 + 0.36 * (i / (n - 1))) * (base < 0 ? -1 : 1);
        x = clamp(x, -STEER_LIMIT, STEER_LIMIT);
        const cy = startY + i * step;
        if (!hasObstacleInLane(x, cy - 0.32, cy + 0.32)) {
          spawnCoin(x, cy);
        } else {
          const alt = LANES.find(lx => !hasObstacleInLane(lx, cy - 0.32, cy + 0.32));
          if (alt !== undefined) spawnCoin(alt, cy);
        }
      }

      if (withPU) {
        const px = clamp(base, -STEER_LIMIT, STEER_LIMIT);
        const py = startY - step * 1.3;
        if (!hasObstacleInLane(px, py - 0.32, py + 0.32)) {
          spawnPickup(px, py, withPU);
        }
      }
      sim.nextGap = n * step + coinHalfH + interval() * 0.55;
    };

    const spawnDirector = () => {
      if (Math.random() < 0.6) spawnObstacleRow();
      else spawnCoinPattern();
    };

    const givePickup = (kind: PowerUpKind) => {
      audioRef.current.sfx('power');
      showBanner(`${POWER_UPS[kind].name.toUpperCase()}!`, POWER_UPS[kind].color);
      const s = initialSave.current;
      if (!s.pus[kind]) {
        s.pus[kind] = 1;
        persistSave();
        if (Object.keys(s.pus).length >= 5) unlockAchievement('allpu');
      }
      // Mission hook: power-up picked up
      advanceMissions('powerups', 1, 'add');
      if (kind === 'shield') {
        fxRef.current.shield = true;
      } else {
        fxRef.current[kind] = POWER_UPS[kind].dur;
        if (kind === 'nitro') audioRef.current.sfx('nitro');
      }
      syncHudNow();
    };

    const smashObstacle = (o: ObstacleEntity, dirSign: number) => {
      if (o.smash) return;
      const L = layoutRef.current;
      const spec = OBSTACLE_SPECS[o.type];
      o.smash = {
        vx: (dirSign || 1) * rand(1.25, 1.95),
        vy: rand(0.5, 0.9),
        rot: (dirSign || 1) * rand(500, 880),
        life: 0.85,
      };
      const ow = o.wScale * L.W;
      const oh = ow * aspect(spec.key);
      const x = L.W / 2 + o.nx * L.W;
      const y = o.y * L.H + oh / 2;
      explosion(x, y, false);
      audioRef.current.sfx('smash');
      simRef.current.shake = Math.max(simRef.current.shake, 0.25);
      initialSave.current.smash++;
      simRef.current.smashRun++;
      if (initialSave.current.smash >= 5) unlockAchievement('smash5');
      // Mission hook: traffic car smashed
      advanceMissions('smash', 1, 'add', true);
      persistSave();
    };

    const crash = () => {
      const sim = simRef.current;
      if (sim.state !== 'playing') return;
      sim.state = 'gameOver';
      inputRef.current.inL = false;
      inputRef.current.inR = false;
      inputRef.current.dragId = null;
      playerStateRef.current.useTarget = false;
      setSteerActive({ left: false, right: false });

      audioRef.current.pause('engine', true);
      audioRef.current.play('hit', true);
      if (initialSave.current.vibration && navigator.vibrate) {
        try {
          navigator.vibrate([120, 60, 160]);
        } catch {
          // Ignore
        }
      }

      const L = layoutRef.current;
      const P = playerStateRef.current;
      explosion(L.W / 2 + P.nx * L.W, P.y + P.h * 0.45, true);
      playerEl.style.visibility = 'hidden';
      sim.shake = 0.72;
      sim.flash = 1;

      const s = initialSave.current;
      const metersRounded = Math.floor(sim.meters);
      s.games++;
      s.coins += sim.coins;
      const isNewBest = sim.score > s.best;
      if (isNewBest) s.best = sim.score;

      // Retention hook: XP, playerLevel, lastRun, topRuns, distance mission
      const earnedXp = Math.max(0, Math.round(sim.score + sim.meters / 10));
      s.xp += earnedXp;
      while (s.xp >= xpForNextLevel(s.playerLevel)) {
        s.xp -= xpForNextLevel(s.playerLevel);
        s.playerLevel += 1;
      }
      const runSummary = {
        score: sim.score,
        meters: metersRounded,
        coins: sim.coins,
        at: Date.now(),
      };
      s.lastRun = runSummary;
      if (sim.score > 0 || metersRounded > 0) {
        s.topRuns = [...s.topRuns, { ...runSummary, car: s.car }]
          .sort((a, b) => b.score - a.score || b.meters - a.meters)
          .slice(0, 5);
      }
      advanceMissions('meters', metersRounded, 'add', true);

      persistSave();

      syncHudNow({
        score: sim.score,
        coins: sim.coins,
        meters: metersRounded,
        best: s.best,
        isNewBest: isNewBest && sim.score > 0,
      });
    };

    const update = (dt: number) => {
      const L = layoutRef.current;
      const sim = simRef.current;
      const fx = fxRef.current;
      const P = playerStateRef.current;
      const w = worldRef.current;

      sim.time += dt;
      const st = sim.state;

      if (st === 'menu') {
        sim.spd += (0.26 - sim.spd) * Math.min(1, dt * 2);
      } else if (st === 'gameOver') {
        sim.spd += (0 - sim.spd) * Math.min(1, dt * 2.8);
      } else {
        const d = DIFFICULTY_CONFIG[initialSave.current.diff];
        let target = 0.46 * d.speed * (1 + Math.min(1.25, sim.meters / 2800));
        if (fx.nitro > 0) target *= 1.72;
        if (fx.slow > 0) target *= 0.6;
        sim.spd += (target - sim.spd) * Math.min(1, dt * (fx.nitro > 0 ? 5 : 2));
      }
      sim.scroll += sim.spd * L.H * dt;

      const nRaw = 0.5 - 0.5 * Math.cos((sim.meters / 1500) * Math.PI * 2);
      const nightT = st === 'menu' ? getMenuNightTarget() : clamp((nRaw - 0.35) / 0.5, 0, 1);
      sim.night += (nightT - sim.night) * Math.min(1, dt * 1.5);
      const rainT = st === 'playing' && sim.level >= 3 && Math.floor(sim.meters / 650) % 3 === 2 ? 1 : 0;
      sim.rain += (rainT - sim.rain) * Math.min(1, dt * 0.8);
      sim.weather = sim.rain > 0.5 ? 'rain' : sim.night > 0.5 ? 'night' : 'clear';

      if (st === 'playing') {
        let changed = false;
        (['magnet', 'nitro', 'double', 'slow'] as const).forEach(k => {
          if (fx[k] > 0) {
            fx[k] -= dt;
            if (fx[k] <= 0) {
              fx[k] = 0;
              changed = true;
            }
          }
        });
        if (fx.ghost > 0) fx.ghost = Math.max(0, fx.ghost - dt);

        sim.distH += sim.spd * dt;
        sim.meters = sim.distH * 40;
        const lv = 1 + Math.floor(sim.meters / 400);
        if (lv > sim.level) {
          sim.level = lv;
          showBanner(`LEVEL ${lv}`, '#4fd8ff');
          audioRef.current.sfx('level');
          sim.flash = 0.32;
          if (lv >= 5) unlockAchievement('lvl5');
          // Mission hook: level reached
          advanceMissions('level', lv, 'max');
        }

        if (sim.meters >= 1000) unlockAchievement('d1000');
        if (sim.rain > 0.6) {
          sim.rainRun += dt;
          if (sim.rainRun > 12) unlockAchievement('rain');
        }

        sim.hudTimer += dt;
        if (changed || sim.hudTimer >= 0.08) {
          sim.hudTimer = 0;
          syncHudNow();
        }

        sim.sinceSpawn += sim.spd * dt;
        if (sim.sinceSpawn >= sim.nextGap) {
          sim.sinceSpawn = 0;
          spawnDirector();
        }

        const MAXV = 1.38;
        const dir = (inputRef.current.inR ? 1 : 0) - (inputRef.current.inL ? 1 : 0);
        let want = dir * MAXV;
        if (P.useTarget) want = clamp((P.tx - P.nx) * 11, -MAXV, MAXV);
        P.vx += (want - P.vx) * Math.min(1, dt * 14);
        P.nx += P.vx * dt;
        if (P.nx > STEER_LIMIT) {
          P.nx = STEER_LIMIT;
          P.vx = 0;
        } else if (P.nx < -STEER_LIMIT) {
          P.nx = -STEER_LIMIT;
          P.vx = 0;
        }
        P.tilt += ((P.vx / MAXV) * 9 - P.tilt) * Math.min(1, dt * 12);
      }

      const activeCar = PLAYER_CARS[initialSave.current.car] || PLAYER_CARS[0];
      P.w = (activeCar.wScale || PLAYER_W_SCALE) * L.W;
      P.h = P.w * aspect(activeCar.key);
      P.y = L.H * 0.9 - P.h;
      playerEl.style.width = `${P.w.toFixed(1)}px`;
      playerEl.style.height = `${P.h.toFixed(1)}px`;

      const pcx = L.W / 2 + P.nx * L.W;
      const pcy = P.y + P.h / 2;
      const phw = (P.w * 0.74) / 2;
      const phh = (P.h * 0.8) / 2;
      const coinPx = 0.095 * L.W;

      if (st === 'playing' && Math.abs(P.tilt) > 5.8) {
        sim.skidTimer -= dt;
        if (sim.skidTimer <= 0) {
          sim.skidTimer = 0.03;
          const sy = P.y + P.h * 0.82;
          sim.skids.push({ x: pcx - P.w * 0.32, y: sy, a: 0.36 });
          sim.skids.push({ x: pcx + P.w * 0.32, y: sy, a: 0.36 });
          if (sim.skids.length > 80) sim.skids.splice(0, 2);
        }
      }
      for (let i = sim.skids.length - 1; i >= 0; i--) {
        sim.skids[i].y += sim.spd * L.H * dt;
        sim.skids[i].a -= dt * 0.22;
        if (sim.skids[i].y > L.H + 20 || sim.skids[i].a <= 0) sim.skids.splice(i, 1);
      }

      for (let i = w.obstacles.length - 1; i >= 0; i--) {
        const o = w.obstacles[i];
        const spec = OBSTACLE_SPECS[o.type];
        const ow = o.wScale * L.W;
        const oh = ow * aspect(spec.key);
        o.el.style.width = `${ow.toFixed(1)}px`;
        o.el.style.height = `${oh.toFixed(1)}px`;

        if (o.smash) {
          o.nx += o.smash.vx * dt;
          o.y += sim.spd * 0.85 * dt - o.smash.vy * dt * 0.4;
          o.rot += o.smash.rot * dt;
          o.smash.life -= dt;
          o.el.style.opacity = String(clamp(o.smash.life / 0.5, 0, 1));
          if (o.smash.life <= 0) {
            o.el.remove();
            w.obstacles.splice(i, 1);
            continue;
          }
        } else {
          o.y += sim.spd * 0.85 * dt;
          if (o.y > 1.15) {
            o.el.remove();
            w.obstacles.splice(i, 1);
            continue;
          }
          if (st === 'playing') {
            const ox = L.W / 2 + o.nx * L.W;
            const oy = o.y * L.H + oh / 2;
            const halfW = phw + (ow * 0.74) / 2;
            const halfH = phh + (oh * 0.8) / 2;
            const dx = Math.abs(ox - pcx);
            const dy = Math.abs(oy - pcy);
            const hit =
              dx < halfW &&
              dy < halfH &&
              (dx < halfW * 0.78 ||
                dy < halfH * 0.82 ||
                (dx / halfW) ** 2 + (dy / halfH) ** 2 < 1.38);

            if (hit) {
              if (fx.nitro > 0) {
                smashObstacle(o, ox < pcx ? -1 : 1);
              } else if (fx.shield) {
                fx.shield = false;
                audioRef.current.sfx('shield');
                showBanner('SHIELD BROKEN', '#4fd8ff');
                fx.ghost = 1.2;
                smashObstacle(o, ox < pcx ? -1 : 1);
                syncHudNow();
              } else if (fx.ghost <= 0) {
                crash();
              }
            }
          }
        }
        const ox = L.W / 2 + o.nx * L.W - ow / 2;
        const oy = o.y * L.H;
        o.el.style.transform = `translate(${ox.toFixed(1)}px,${oy.toFixed(1)}px) rotate(${o.rot.toFixed(1)}deg)`;
      }

      for (let i = w.coins.length - 1; i >= 0; i--) {
        const c = w.coins[i];
        c.y += sim.spd * dt;
        let cx = L.W / 2 + c.nx * L.W;
        let cy = c.y * L.H + coinPx / 2;
        if (st === 'playing' && fx.magnet > 0) {
          const dx = pcx - cx;
          const dy = pcy - cy;
          const dist = Math.hypot(dx, dy);
          if (dist < L.W * 0.6 && dist > 1) {
            const pull = Math.min(dist, (540 + (L.W * 0.6 - dist) * 3) * L.S * dt);
            c.nx += ((dx / dist) * pull) / L.W;
            c.y += ((dy / dist) * pull) / L.H;
            cx = L.W / 2 + c.nx * L.W;
            cy = c.y * L.H + coinPx / 2;
          }
        }
        if (
          st === 'playing' &&
          Math.abs(cx - pcx) < P.w * 0.55 + coinPx * 0.45 &&
          Math.abs(cy - pcy) < P.h * 0.46 + coinPx * 0.45
        ) {
          const pts = 5 * (fx.double > 0 ? 2 : 1);
          sim.score += pts;
          sim.coins++;
          audioRef.current.playCollect();
          floatText(cx, cy - 10, `+${pts}`, fx.double > 0 ? '#ffe27a' : '#fff');
          burst(cx, cy, 10, {
            s0: 60 * L.S,
            s1: 200 * L.S,
            l0: 0.25,
            l1: 0.55,
            r0: 2.5,
            r1: 5,
            cols: ['#ffd54a', '#fff2a8', '#ff9f1c'],
            add: true,
          });
          if (initialSave.current.coins + sim.coins >= 1) unlockAchievement('first');
          if (sim.coins >= 10) unlockAchievement('c10');
          if (sim.coins >= 30) unlockAchievement('c30');
          if (sim.score >= 100) unlockAchievement('s100');
          if (sim.score >= 300) unlockAchievement('s300');
          // Mission hook: coin collected
          advanceMissions('coins', 1, 'add');
          syncHudNow();
          c.el.remove();
          w.coins.splice(i, 1);
          continue;
        }
        if (c.y > 1.1) {
          c.el.remove();
          w.coins.splice(i, 1);
          continue;
        }
        c.el.style.transform = `translate(${(cx - coinPx / 2).toFixed(1)}px,${(c.y * L.H).toFixed(1)}px)`;
      }

      const puPx = 0.125 * L.W;
      for (let i = w.pickups.length - 1; i >= 0; i--) {
        const pu = w.pickups[i];
        pu.y += sim.spd * dt;
        const x = L.W / 2 + pu.nx * L.W;
        const y = pu.y * L.H + puPx / 2;
        if (
          st === 'playing' &&
          Math.abs(x - pcx) < (phw * 2 + puPx * 0.78) / 2 &&
          Math.abs(y - pcy) < (phh * 2 + puPx * 0.78) / 2
        ) {
          givePickup(pu.kind);
          burst(x, y, 16, {
            s0: 80 * L.S,
            s1: 260 * L.S,
            l0: 0.3,
            l1: 0.7,
            r0: 3,
            r1: 6,
            cols: [POWER_UPS[pu.kind].color, '#fff'],
            add: true,
          });
          pu.el.remove();
          w.pickups.splice(i, 1);
          continue;
        }
        if (pu.y > 1.1) {
          pu.el.remove();
          w.pickups.splice(i, 1);
          continue;
        }
        pu.el.style.transform = `translate(${(x - puPx / 2).toFixed(1)}px,${(pu.y * L.H).toFixed(1)}px)`;
      }

      if (st !== 'menu') {
        playerEl.style.transform = `translate(${(pcx - P.w / 2).toFixed(1)}px,${P.y.toFixed(1)}px) rotate(${P.tilt.toFixed(2)}deg)`;
        let op = 1;
        if (fx.ghost > 0 || (fx.nitro > 0 && fx.nitro < 1.2)) {
          op = Math.floor(sim.time * 14) % 2 ? 0.38 : 1;
        }
        playerEl.style.opacity = String(op);
        playerEl.style.filter =
          (P.paint ? `${P.paint} ` : '') +
          'drop-shadow(0 12px 9px rgba(0,0,0,.58)) drop-shadow(0 2px 3px rgba(0,0,0,.55))' +
          (fx.nitro > 0 ? ' drop-shadow(0 0 16px rgba(255,140,30,.95))' : '');
      }

      if (st === 'playing' && !sim.paused) {
        audioRef.current.setEnginePitch(sim.spd);
      }

      if (st === 'playing') {
        sim.smoked -= dt;
        if (sim.smoked <= 0) {
          sim.smoked = fx.nitro > 0 ? 0.016 : 0.065;
          const ry = P.y + P.h * 0.97;
          if (fx.nitro > 0) {
            [-0.14, 0.14].forEach(off =>
              addPart({
                t: 'c',
                x: pcx + off * P.w,
                y: ry - 3 * L.S,
                vx: rand(-18, 18) * L.S,
                vy: rand(260, 420) * L.S,
                g: 0,
                life: 0,
                max: rand(0.18, 0.32),
                r0: rand(6, 10) * L.S,
                r1: 1,
                col: pick(['#fff3a8', '#ffb12b', '#ff5a1a']),
                add: true,
                a: 0.9,
              })
            );
          } else {
            addPart({
              t: 'c',
              x: pcx + rand(-0.14, 0.14) * P.w,
              y: ry,
              vx: rand(-10, 10) * L.S,
              vy: rand(60, 115) * L.S * (sim.spd * 2),
              g: 0,
              life: 0,
              max: 0.45,
              r0: 2.8 * L.S,
              r1: 10 * L.S,
              col: '#cbd5e1',
              a: 0.22,
            });
          }
        }
      }

      const wantDrops = Math.round(sim.rain * 130);
      while (sim.rainDrops.length < wantDrops) {
        sim.rainDrops.push({
          x: rand(0, L.W),
          y: rand(-L.H, 0),
          l: rand(14, 26) * L.S,
          v: rand(900, 1300) * L.S,
        });
      }
      if (sim.rainDrops.length > wantDrops) sim.rainDrops.length = wantDrops;
      sim.rainDrops.forEach(d => {
        d.y += d.v * dt;
        d.x -= d.v * 0.12 * dt;
        if (d.y > L.H) {
          d.y = -d.l;
          d.x = rand(0, L.W + 40);
        }
      });

      if (fx.nitro > 0 && sim.speedLines.length < 16 && Math.random() < 0.6) {
        sim.speedLines.push({
          x: Math.random() < 0.5 ? rand(0, L.W * 0.24) : rand(L.W * 0.76, L.W),
          y: -40,
          l: rand(60, 160) * L.S,
        });
      }
      sim.speedLines.forEach(sl => {
        sl.y += 2200 * L.S * dt;
      });
      sim.speedLines = sim.speedLines.filter(sl => sl.y < L.H + 200);

      sim.shake = Math.max(0, sim.shake - dt * 1.6);
      sim.flash = Math.max(0, sim.flash - dt * 2.2);
      if (sim.shake > 0 && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
        const m = sim.shake * 14 * L.S;
        stageEl.style.transform = `translate(${rand(-m, m).toFixed(1)}px,${rand(-m, m).toFixed(1)}px)`;
      } else {
        stageEl.style.transform = '';
      }
    };

    let rafId = 0;
    let lastT = 0;
    const frame = (t: number) => {
      rafId = requestAnimationFrame(frame);
      let dt = (t - lastT) / 1000;
      lastT = t;
      if (!(dt > 0)) dt = 1 / 60;
      dt = Math.min(dt, 0.05);

      const sim = simRef.current;
      const L = layoutRef.current;
      const P = playerStateRef.current;

      if (sim.state === 'loading') return;
      if (sim.paused) {
        drawRoadCanvas({
          ctx: bctx,
          ...L,
          scroll: sim.scroll,
          meters: sim.meters,
          night: sim.night,
          rain: sim.rain,
          skids: sim.skids,
          fx: fxRef.current,
          state: sim.state,
          playerNx: P.nx,
          playerY: P.y,
          playerW: P.w,
          asphaltPattern: asphaltPatternRef.current,
        });
        return;
      }

      update(dt);
      drawRoadCanvas({
        ctx: bctx,
        ...L,
        scroll: sim.scroll,
        meters: sim.meters,
        night: sim.night,
        rain: sim.rain,
        skids: sim.skids,
        fx: fxRef.current,
        state: sim.state,
        playerNx: P.nx,
        playerY: P.y,
        playerW: P.w,
        asphaltPattern: asphaltPatternRef.current,
      });
      drawFxCanvas({
        ctx: fctx,
        dt,
        W: L.W,
        H: L.H,
        dpr: L.dpr,
        S: L.S,
        time: sim.time,
        state: sim.state,
        playerNx: P.nx,
        playerY: P.y,
        playerH: P.h,
        fx: fxRef.current,
        flash: sim.flash,
        speedLines: sim.speedLines,
        rainDrops: sim.rainDrops,
        parts: worldRef.current.parts,
      });

      if (sim.state === 'menu') playerEl.style.visibility = 'hidden';
    };

    rafId = requestAnimationFrame(frame);

    /* Asset preloader */
    let doneCount = 0;
    const imgEntries = Object.entries(IMG_FILES);
    const totalAssets = imgEntries.length + Object.keys(SND_FILES).length;
    let finishedPreload = false;
    let finishDelayId = 0;
    const finishPreload = () => {
      if (finishedPreload) return;
      finishedPreload = true;
      simRef.current.loadProgress = 100;
      finishDelayId = window.setTimeout(() => {
        toMenu();
      }, 220);
    };
    const tickAsset = () => {
      doneCount++;
      const pct = Math.min(100, Math.round((doneCount / totalAssets) * 100));
      simRef.current.loadProgress = pct;
      setHud(prev => ({ ...prev, loadProgress: pct }));
      if (doneCount >= totalAssets) finishPreload();
    };

    imgEntries.forEach(([k, src]) => {
      const im = new Image();
      imagesRef.current[k] = im;
      let done = false;
      const once = () => {
        if (done) return;
        done = true;
        tickAsset();
      };
      im.onload = once;
      im.onerror = once;
      im.src = src;
    });
    audioRef.current.initSounds(tickAsset);
    const timeoutId = window.setTimeout(finishPreload, 6000);

    /* Keyboard, blur & pointer drag handlers */
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key;
      const sim = simRef.current;
      if (sim.pendingOpening && sim.state === 'menu') {
        sim.pendingOpening = false;
        tryOpeningMusic();
      }
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') {
        if (sim.state === 'playing') {
          setSteerLeft(true);
          e.preventDefault();
        }
      } else if (k === 'ArrowRight' || k === 'd' || k === 'D') {
        if (sim.state === 'playing') {
          setSteerRight(true);
          e.preventDefault();
        }
      } else if (k === 'Escape' && modalOpenRef.current) {
        setGarageOpen(false);
        setAwardsOpen(false);
      } else if ((k === 'p' || k === 'P' || k === 'Escape') && !modalOpenRef.current) {
        if (sim.state === 'playing') {
          if (sim.paused) resumeGame();
          else pauseGame();
        }
      } else if (k === 'm' || k === 'M') {
        toggleMute();
      } else if ((k === 'Enter' || k === ' ') && sim.state === 'gameOver') {
        if ((document.activeElement as HTMLElement | null)?.tagName === 'BUTTON') return;
        e.preventDefault();
        audioRef.current.sfx('click');
        startGame();
      } else if ((k === 'Enter' || k === ' ') && sim.paused) {
        if ((document.activeElement as HTMLElement | null)?.tagName === 'BUTTON') return;
        e.preventDefault();
        resumeGame();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') setSteerLeft(false);
      if (k === 'ArrowRight' || k === 'd' || k === 'D') setSteerRight(false);
    };

    const onBlur = () => {
      setSteerLeft(false);
      setSteerRight(false);
      inputRef.current.dragId = null;
      playerStateRef.current.useTarget = false;
      if (simRef.current.state === 'playing') pauseGame();
    };

    const onVisChange = () => {
      if (document.hidden && simRef.current.state === 'playing') pauseGame();
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (simRef.current.pendingOpening && simRef.current.state === 'menu') {
        simRef.current.pendingOpening = false;
        if (!target?.closest('#startBtn')) tryOpeningMusic();
      }
      if (simRef.current.state !== 'playing' || simRef.current.paused) return;
      if (target?.closest('.ctrlBtn,.soundBar,button,input')) return;
      if (inputRef.current.inL || inputRef.current.inR) return;
      if (inputRef.current.dragId !== null) return;
      const L = layoutRef.current;
      inputRef.current.dragId = e.pointerId;
      playerStateRef.current.useTarget = true;
      playerStateRef.current.tx = clamp((e.clientX - L.offX - L.W / 2) / L.W, -STEER_LIMIT, STEER_LIMIT);
      try {
        stageEl.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (
        inputRef.current.dragId === e.pointerId &&
        simRef.current.state === 'playing' &&
        !simRef.current.paused
      ) {
        const L = layoutRef.current;
        playerStateRef.current.tx = clamp((e.clientX - L.offX - L.W / 2) / L.W, -STEER_LIMIT, STEER_LIMIT);
      }
    };

    const onPointerEnd = (e: PointerEvent) => {
      if (e.pointerId === inputRef.current.dragId) {
        inputRef.current.dragId = null;
        playerStateRef.current.useTarget = false;
        try {
          if (stageEl.hasPointerCapture(e.pointerId)) stageEl.releasePointerCapture(e.pointerId);
        } catch {
          // Ignore
        }
      }
    };

    const onContextMenu = (e: MouseEvent) => e.preventDefault();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisChange);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerEnd);
    window.addEventListener('pointercancel', onPointerEnd);
    document.addEventListener('contextmenu', onContextMenu);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timeoutId);
      clearTimeout(finishDelayId);
      clearToasts();
      window.removeEventListener('resize', resize);
      window.removeEventListener('orientationchange', onOrient);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisChange);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerEnd);
      window.removeEventListener('pointercancel', onPointerEnd);
      document.removeEventListener('contextmenu', onContextMenu);
      clearWorld();
      audioRef.current.pause('engine', true);
      audioRef.current.pause('opening', true);
    };
  }, [
    advanceMissions,
    applyPaintFilter,
    clearToasts,
    clearWorld,
    pauseGame,
    persistSave,
    refs.bgCanvasRef,
    refs.fxCanvasRef,
    refs.objectContainerRef,
    refs.playerRef,
    refs.stageRef,
    resumeGame,
    setSteerLeft,
    setSteerRight,
    showBanner,
    startGame,
    syncHudNow,
    toMenu,
    toggleMute,
    tryOpeningMusic,
    unlockAchievement,
  ]);

  return {
    hud,
    save: saveState,
    garageOpen,
    setGarageOpen,
    awardsOpen,
    setAwardsOpen,
    setExternalModalOpen,
    steerActive,
    actions: {
      startGame,
      pauseGame,
      resumeGame,
      toMenu,
      toggleMute,
      setVolume,
      setDifficulty,
      setCar,
      setColor,
      buyColor,
      setSteerLeft,
      setSteerRight,
      playClick,
      vibrateShort,
      triggerLaunchShake,
      playRev,
      toggleVibration,
      markSeen,
      claimDailyReward,
      claimMission,
      resetProgress,
    },
  };
}
