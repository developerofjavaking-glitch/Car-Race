import type {
  AchievementDef,
  BiomeConfig,
  Difficulty,
  DifficultySpec,
  ObstacleSpec,
  PaintColor,
  PlayerCarSpec,
  PowerUpKind,
  PowerUpSpec,
} from '../types/game';

export const IMG_FILES = {
  road: '/road.jpg',
  player: '/player_car.png',
  player2: '/vehicles/player-apex-gt.svg',
  player3: '/vehicles/player-lmp-proto.svg',
  player4: '/vehicles/player-muscle-v8.svg',
  player5: '/vehicles/player-volt-ev.svg',
  player6: '/vehicles/player-f1-apex.svg',
  player7: '/vehicles/player-gullwing.svg',
  player8: '/vehicles/player-drift-rx.svg',
  ob1: '/obstacle1.png',
  ob2: '/obstacle2.png',
  ob3: '/obstacle3.png',
  ob4: '/obstacle4.png',
  ob5: '/obstacle5.png',
  ob6: '/obstacle6.png',
  ob7: '/obstacle7.png',
  ob8: '/obstacle8.png',
  ob9: '/vehicles/ob-superbike.svg',
  ob10: '/vehicles/ob-ambulance.svg',
  ob11: '/vehicles/ob-box-truck.svg',
  ob12: '/vehicles/ob-hazard-truck.svg',
  ob13: '/vehicles/ob-armored-van.svg',
  ob14: '/vehicles/ob-sunset-muscle.svg',
  ob15: '/vehicles/ob-crimson-coupe.svg',
  ob16: '/vehicles/ob-cobalt-gt.svg',
  ob17: '/vehicles/ob-emerald-tuner.svg',
  ob18: '/vehicles/ob-titanium-sedan.svg',
  ob19: '/vehicles/ob-city-taxi.svg',
  ob20: '/vehicles/ob-highway-patrol.svg',
  ob21: '/vehicles/ob-violet-roadster.svg',
  ob22: '/vehicles/ob-charcoal-suv.svg',
  puShield: '/powerups/shield.gif',
  puMagnet: '/powerups/magnet.gif',
  puNitro: '/powerups/nitro.gif',
  puDouble: '/powerups/double.gif',
  puSlow: '/powerups/slow.gif',
  coin: '/star-coin.gif',
  logo: '/game-logo.png',
  awFirst: '/awards/first.gif',
  awC10: '/awards/c10.gif',
  awC30: '/awards/c30.gif',
  awS100: '/awards/s100.gif',
  awS300: '/awards/s300.gif',
  awD1000: '/awards/d1000.gif',
  awLvl5: '/awards/lvl5.gif',
  awSmash5: '/awards/smash5.gif',
  awAllpu: '/awards/allpu.gif',
  awRain: '/awards/rain.gif',
  awNewBest: '/awards/new-best.gif',
} as const;

export const SND_FILES = {
  engine: '/carsound.mp3',
  hit: '/carhit.mp3',
  collect: '/collect.wav',
  opening: '/opening.wav',
} as const;

export const PLAYER_CARS: PlayerCarSpec[] = [
  {
    key: 'player',
    src: IMG_FILES.player,
    name: 'Apex Hypercar',
    tagline: 'Original signature hypercar',
    wScale: 0.135,
  },
  {
    key: 'player2',
    src: IMG_FILES.player2,
    name: 'Apex GT-R',
    tagline: 'Twin-turbo V12 hypercar',
    wScale: 0.135,
  },
  {
    key: 'player3',
    src: IMG_FILES.player3,
    name: 'Valkyrie LMP',
    tagline: 'Aero endurance prototype',
    wScale: 0.136,
  },
  {
    key: 'player4',
    src: IMG_FILES.player4,
    name: 'Viper Muscle V8',
    tagline: 'Supercharged street dragster',
    wScale: 0.138,
  },
  {
    key: 'player5',
    src: IMG_FILES.player5,
    name: 'Volt Cyber-X',
    tagline: 'Electric laser-blade wedge',
    wScale: 0.135,
  },
  {
    key: 'player6',
    src: IMG_FILES.player6,
    name: 'Apex Formula X',
    tagline: 'Open-wheel grand prix racer',
    wScale: 0.142,
  },
  {
    key: 'player7',
    src: IMG_FILES.player7,
    name: 'Solstice GT-S',
    tagline: 'Mid-engine track barchetta',
    wScale: 0.136,
  },
  {
    key: 'player8',
    src: IMG_FILES.player8,
    name: 'Kuro Drift Spec',
    tagline: 'Widebody twin-rotor tuner',
    wScale: 0.138,
  },
];

export const OBSTACLE_SPECS: ObstacleSpec[] = [
  { key: 'ob1', src: IMG_FILES.ob1, name: 'Crimson Coupe', wScale: 0.132 },
  { key: 'ob2', src: IMG_FILES.ob2, name: 'Cobalt GT', wScale: 0.130 },
  { key: 'ob3', src: IMG_FILES.ob3, name: 'Emerald Tuner', wScale: 0.132 },
  { key: 'ob4', src: IMG_FILES.ob4, name: 'Titanium Sedan', wScale: 0.132 },
  { key: 'ob5', src: IMG_FILES.ob5, name: 'City Taxi', wScale: 0.134 },
  { key: 'ob6', src: IMG_FILES.ob6, name: 'Highway Patrol', wScale: 0.132 },
  { key: 'ob7', src: IMG_FILES.ob7, name: 'Violet Roadster', wScale: 0.136 },
  { key: 'ob8', src: IMG_FILES.ob8, name: 'Charcoal SUV', wScale: 0.146 },
  { key: 'ob9', src: IMG_FILES.ob9, name: 'Apex Superbike', wScale: 0.088 },
  { key: 'ob10', src: IMG_FILES.ob10, name: 'EMS Ambulance', wScale: 0.154 },
  { key: 'ob11', src: IMG_FILES.ob11, name: 'Freight Box Truck', wScale: 0.162 },
  { key: 'ob12', src: IMG_FILES.ob12, name: 'Hazard Utility', wScale: 0.150 },
  { key: 'ob13', src: IMG_FILES.ob13, name: 'Armored Bullion Van', wScale: 0.152 },
  { key: 'ob14', src: IMG_FILES.ob14, name: 'Sunset Muscle', wScale: 0.135 },
  { key: 'ob15', src: IMG_FILES.ob15, name: 'Crimson GT-R', wScale: 0.132 },
  { key: 'ob16', src: IMG_FILES.ob16, name: 'Cobalt Stripe GT', wScale: 0.130 },
  { key: 'ob17', src: IMG_FILES.ob17, name: 'Emerald Carbon', wScale: 0.132 },
  { key: 'ob18', src: IMG_FILES.ob18, name: 'Executive Sedan', wScale: 0.132 },
  { key: 'ob19', src: IMG_FILES.ob19, name: 'Metro Cab', wScale: 0.134 },
  { key: 'ob20', src: IMG_FILES.ob20, name: 'State Interceptor', wScale: 0.134 },
  { key: 'ob21', src: IMG_FILES.ob21, name: 'Violet Spyder', wScale: 0.134 },
  { key: 'ob22', src: IMG_FILES.ob22, name: 'Tactical SUV', wScale: 0.146 },
];

export const DIFFICULTY_CONFIG: Record<Difficulty, DifficultySpec> = {
  easy: { label: 'Easy', speed: 0.84, gap: 1.24, dbl: 0.55 },
  normal: { label: 'Normal', speed: 1.0, gap: 1.0, dbl: 1.0 },
  hard: { label: 'Hard', speed: 1.16, gap: 0.88, dbl: 1.45 },
};

export const PAINT_COLORS: PaintColor[] = [
  // 7 Free Classic Wraps
  { name: 'Sunburst', hue: 0, css: '#ff9f1c' },
  { name: 'Crimson', hue: -32, css: '#ff3b3b' },
  { name: 'Lime', hue: 85, css: '#7dff3b' },
  { name: 'Ocean', hue: 185, css: '#2b8cff' },
  { name: 'Violet', hue: 245, css: '#9b5cff' },
  { name: 'Magenta', hue: 292, css: '#ff4fd8' },
  { name: 'Stealth', hue: 0, gray: true, brightness: 1.22, contrast: 1.06, css: '#cbd5e1' },

  // 10 Unlockable Premium Wraps (1,000 coins each)
  {
    name: 'Gold Rush',
    hue: 12,
    saturate: 1.45,
    brightness: 1.16,
    contrast: 1.08,
    price: 1000,
    css: '#fbbf24',
  },
  {
    name: 'Emerald',
    hue: 125,
    saturate: 1.15,
    brightness: 0.96,
    contrast: 1.08,
    price: 1000,
    css: '#10b981',
  },
  {
    name: 'Cyan Ice',
    hue: 158,
    saturate: 1.35,
    brightness: 1.12,
    contrast: 1.05,
    price: 1000,
    css: '#22d3ee',
  },
  {
    name: 'Royal Blue',
    hue: 205,
    saturate: 1.35,
    brightness: 0.98,
    contrast: 1.1,
    price: 1000,
    css: '#3b82f6',
  },
  {
    name: 'Plasma Pink',
    hue: 315,
    saturate: 1.4,
    brightness: 1.04,
    contrast: 1.08,
    price: 1000,
    css: '#f43f5e',
  },
  {
    name: 'Obsidian',
    hue: 0,
    gray: true,
    brightness: 0.62,
    contrast: 1.38,
    price: 1000,
    css: '#334155',
  },
  {
    name: 'Pearl White',
    hue: 0,
    gray: true,
    brightness: 1.52,
    contrast: 1.1,
    price: 1000,
    css: '#f8fafc',
  },
  {
    name: 'Bronze',
    hue: -8,
    saturate: 0.72,
    brightness: 0.82,
    contrast: 1.18,
    price: 1000,
    css: '#b45309',
  },
  {
    name: 'Acid Mint',
    hue: 105,
    saturate: 1.5,
    brightness: 1.15,
    contrast: 1.06,
    price: 1000,
    css: '#4ade80',
  },
  {
    name: 'Ruby Fire',
    hue: -42,
    saturate: 1.55,
    brightness: 0.94,
    contrast: 1.18,
    price: 1000,
    css: '#dc2626',
  },
];

export function isPaintUnlocked(paint: PaintColor, unlockedColors: string[] = []): boolean {
  return !paint.price || paint.price <= 0 || unlockedColors.includes(paint.name);
}

export function getPaintFilter(paint?: PaintColor): string {
  if (!paint) return '';
  const parts: string[] = [];
  if (paint.gray) parts.push('grayscale(1)');
  else if (paint.hue) parts.push(`hue-rotate(${paint.hue}deg)`);
  if (paint.saturate && paint.saturate !== 1) parts.push(`saturate(${paint.saturate})`);
  if (paint.brightness && paint.brightness !== 1) parts.push(`brightness(${paint.brightness})`);
  if (paint.contrast && paint.contrast !== 1) parts.push(`contrast(${paint.contrast})`);
  return parts.join(' ');
}

export const POWER_UPS: Record<PowerUpKind, PowerUpSpec> = {
  shield: { icon: IMG_FILES.puShield, color: '#4fd8ff', name: 'Shield', desc: 'Absorbs one collision', dur: 0 },
  magnet: { icon: IMG_FILES.puMagnet, color: '#ff5fa8', name: 'Magnet', desc: 'Pulls nearby coins toward you', dur: 9 },
  nitro: { icon: IMG_FILES.puNitro, color: '#ff7a1a', name: 'Nitro', desc: 'Hyper speed and smash traffic', dur: 5 },
  double: { icon: IMG_FILES.puDouble, color: '#ffd54a', name: 'Double', desc: 'Doubles coin point value', dur: 12 },
  slow: { icon: IMG_FILES.puSlow, color: '#b07bff', name: 'Slow-Mo', desc: 'Slows traffic speed', dur: 7 },
};

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first', icon: IMG_FILES.awFirst, name: 'First Coin', desc: 'Collect your first coin' },
  { id: 'c10', icon: IMG_FILES.awC10, name: 'Coin Hunter', desc: 'Collect 10 coins in one race' },
  { id: 'c30', icon: IMG_FILES.awC30, name: 'Treasure Trove', desc: 'Collect 30 coins in one race' },
  { id: 's100', icon: IMG_FILES.awS100, name: 'Rising Star', desc: 'Score 100 points in one race' },
  { id: 's300', icon: IMG_FILES.awS300, name: 'Road Legend', desc: 'Score 300 points in one race' },
  { id: 'd1000', icon: IMG_FILES.awD1000, name: 'Long Hauler', desc: 'Drive 1,000 m in one race' },
  { id: 'lvl5', icon: IMG_FILES.awLvl5, name: 'Speed Demon', desc: 'Reach Level 5' },
  { id: 'smash5', icon: IMG_FILES.awSmash5, name: 'Wrecking Ball', desc: 'Smash 5 cars with Nitro or Shield' },
  { id: 'allpu', icon: IMG_FILES.awAllpu, name: 'Collector', desc: 'Pick up every power-up type' },
  { id: 'rain', icon: IMG_FILES.awRain, name: 'Rain Rider', desc: 'Survive a rainstorm' },
];

export const BIOMES: BiomeConfig[] = [
  {
    name: 'Sunburst Canyon',
    kind: 'canyon',
    ground: [222, 178, 122],
    shoulder: [189, 140, 86],
    asphalt: [44, 48, 58],
    curbA: [224, 64, 52],
    curbB: [244, 244, 246],
    accent: [217, 119, 6],
    foliage: [64, 145, 76],
    rock: [148, 96, 62],
  },
  {
    name: 'Pacific Bridge',
    kind: 'coast',
    ground: [18, 114, 148],
    shoulder: [130, 144, 162],
    asphalt: [50, 56, 68],
    curbA: [56, 189, 248],
    curbB: [241, 245, 249],
    accent: [14, 165, 233],
    foliage: [34, 168, 98],
    rock: [100, 116, 139],
  },
  {
    name: 'Alpine Pass',
    kind: 'alpine',
    ground: [56, 108, 68],
    shoulder: [122, 118, 106],
    asphalt: [42, 46, 54],
    curbA: [239, 68, 68],
    curbB: [248, 250, 252],
    accent: [16, 185, 129],
    foliage: [28, 92, 54],
    rock: [110, 118, 128],
  },
  {
    name: 'Midnight Metro',
    kind: 'metro',
    ground: [17, 23, 38],
    shoulder: [38, 46, 66],
    asphalt: [28, 32, 44],
    curbA: [245, 158, 11],
    curbB: [56, 189, 248],
    accent: [250, 204, 21],
    foliage: [30, 41, 59],
    rock: [51, 65, 85],
  },
];

export const ROAD_HALF = 0.36;
export const LANES = [-0.27, -0.09, 0.09, 0.27] as const;
export const STEER_LIMIT = 0.27;
export const PLAYER_W_SCALE = 0.135;

export const DAILY_REWARDS = [50, 75, 100, 125, 150, 200, 400] as const;

export const LOBBY_TIPS: string[] = [
  'Collect Star Coins in arcs to chain quick score streaks.',
  'Nitro lets you smash straight through oncoming highway traffic.',
  'Watch for wider box trucks and ambulances—switch lanes early!',
  'Shield absorbs one crash and blasts traffic out of your path.',
  'Magnet pulls nearby coins across lanes right to your bumper.',
  'Hold left or right anywhere on the road to steer smoothly.',
  'Rainstorms begin from Level 3 onward—keep your eyes ahead!',
];

export function xpForNextLevel(level: number): number {
  return Math.round(100 * Math.pow(Math.max(1, level), 1.3));
}

export function getLocalDateKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getPreviousDateKey(dateKey: string): string {
  const [y, m, day] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, day || 1);
  dt.setDate(dt.getDate() - 1);
  return getLocalDateKey(dt);
}

interface MissionTemplate {
  kind: 'coins' | 'meters' | 'smash' | 'powerups' | 'level';
  text: string;
  target: number;
  reward: number;
}

const MISSION_POOL: MissionTemplate[] = [
  { kind: 'coins', text: 'Collect 25 Star Coins', target: 25, reward: 60 },
  { kind: 'coins', text: 'Collect 50 Star Coins', target: 50, reward: 110 },
  { kind: 'meters', text: 'Drive 1,200 m total', target: 1200, reward: 75 },
  { kind: 'meters', text: 'Drive 2,500 m total', target: 2500, reward: 130 },
  { kind: 'smash', text: 'Smash 3 traffic cars', target: 3, reward: 90 },
  { kind: 'powerups', text: 'Pick up 4 power-ups', target: 4, reward: 70 },
  { kind: 'level', text: 'Reach Level 4 in a run', target: 4, reward: 100 },
];

export function generateDailyMissions(dateKey: string) {
  let seed = 0;
  for (let i = 0; i < dateKey.length; i++) {
    seed = (seed * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  const pool = MISSION_POOL.slice();
  const picked: Array<{
    id: string;
    kind: MissionTemplate['kind'];
    text: string;
    target: number;
    progress: number;
    reward: number;
    claimed: boolean;
  }> = [];
  const usedKinds = new Set<string>();
  while (picked.length < 3 && pool.length > 0) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const idx = seed % pool.length;
    const item = pool.splice(idx, 1)[0];
    if (usedKinds.has(item.kind) && pool.length >= 3 - picked.length) continue;
    usedKinds.add(item.kind);
    picked.push({
      id: `${dateKey}-${item.kind}-${picked.length}`,
      kind: item.kind,
      text: item.text,
      target: item.target,
      progress: 0,
      reward: item.reward,
      claimed: false,
    });
  }
  return picked;
}
