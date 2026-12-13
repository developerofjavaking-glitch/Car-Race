export type GameState = 'loading' | 'menu' | 'playing' | 'gameOver';

export type Difficulty = 'easy' | 'normal' | 'hard';

export type PowerUpKind = 'shield' | 'magnet' | 'nitro' | 'double' | 'slow';

export type BiomeKind = 'canyon' | 'coast' | 'alpine' | 'metro';

export type WeatherKind = 'clear' | 'night' | 'rain';

export interface PaintColor {
  name: string;
  hue: number;
  gray?: boolean;
  saturate?: number;
  brightness?: number;
  contrast?: number;
  price?: number;
  css: string;
}

export interface ObstacleSpec {
  key: string;
  src: string;
  name: string;
  wScale: number;
}

export interface PlayerCarSpec {
  key: string;
  src: string;
  name: string;
  tagline: string;
  wScale: number;
}

export interface DifficultySpec {
  label: string;
  speed: number;
  gap: number;
  dbl: number;
}

export interface PowerUpSpec {
  icon: string;
  color: string;
  name: string;
  desc: string;
  dur: number;
}

export interface AchievementDef {
  id: string;
  icon: string;
  name: string;
  desc: string;
}

export interface BiomeConfig {
  name: string;
  kind: BiomeKind;
  ground: [number, number, number];
  shoulder: [number, number, number];
  asphalt: [number, number, number];
  curbA: [number, number, number];
  curbB: [number, number, number];
  accent: [number, number, number];
  foliage: [number, number, number];
  rock: [number, number, number];
}

export type MissionKind = 'coins' | 'meters' | 'smash' | 'powerups' | 'level';

export interface DailyMission {
  id: string;
  kind: MissionKind;
  text: string;
  target: number;
  progress: number;
  reward: number;
  claimed: boolean;
}

export interface RunSummary {
  score: number;
  meters: number;
  coins: number;
  at: number;
}

export interface TopRun extends RunSummary {
  car: number;
}

export interface DailyRewardState {
  lastClaim: string;
  streak: number;
}

export interface SaveData {
  best: number;
  coins: number;
  games: number;
  diff: Difficulty;
  car: number;
  color: number;
  unlockedColors: string[];
  muted: boolean;
  volume: number;
  vibration: boolean;
  xp: number;
  playerLevel: number;
  lastRun: RunSummary | null;
  topRuns: TopRun[];
  daily: DailyRewardState;
  missions: DailyMission[];
  missionDate: string;
  seen: Record<string, boolean>;
  ach: Record<string, number>;
  smash: number;
  pus: Record<string, number>;
  rain: number;
}

export interface ActivePowerUps {
  shield: boolean;
  magnet: number;
  nitro: number;
  double: number;
  slow: number;
  ghost: number;
}

export interface SmashMotion {
  vx: number;
  vy: number;
  rot: number;
  life: number;
}

export interface ObstacleEntity {
  el: HTMLImageElement;
  type: number;
  wScale: number;
  nx: number;
  y: number;
  rot: number;
  smash: SmashMotion | null;
}

export interface CoinEntity {
  el: HTMLImageElement;
  nx: number;
  y: number;
}

export interface PickupEntity {
  el: HTMLDivElement;
  nx: number;
  y: number;
  kind: PowerUpKind;
}

export interface Particle {
  t: 'c' | 'txt' | 'ring';
  x: number;
  y: number;
  vx?: number;
  vy?: number;
  g?: number;
  life: number;
  max: number;
  r0?: number;
  r1?: number;
  col: string;
  add?: boolean;
  a: number;
  text?: string;
}

export interface RainDrop {
  x: number;
  y: number;
  l: number;
  v: number;
}

export interface SpeedLine {
  x: number;
  y: number;
  l: number;
}

export interface SkidMark {
  x: number;
  y: number;
  a: number;
}

export interface HudSnapshot {
  state: GameState;
  paused: boolean;
  loadProgress: number;
  score: number;
  coins: number;
  meters: number;
  best: number;
  kmh: number;
  speedPct: number;
  level: number;
  levelPct: number;
  biomeName: string;
  weather: WeatherKind;
  activePowerUps: {
    shield: boolean;
    magnet: number;
    nitro: number;
    double: number;
    slow: number;
  };
  banner: {
    id: number;
    text: string;
    color: string;
  } | null;
  toast: {
    text: string;
    icon?: string;
  } | null;
  gameOver: {
    score: number;
    coins: number;
    meters: number;
    best: number;
    isNewBest: boolean;
  } | null;
}
