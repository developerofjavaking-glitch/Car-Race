import { BIOMES, ROAD_HALF } from '../data/gameConfig';
import type {
  ActivePowerUps,
  BiomeKind,
  GameState,
  Particle,
  RainDrop,
  SkidMark,
  SpeedLine,
} from '../types/game';

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const hash2 = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
};

function mixRgb(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number
): [number, number, number] {
  return [
    Math.round(lerp(c1[0], c2[0], t)),
    Math.round(lerp(c1[1], c2[1], t)),
    Math.round(lerp(c1[2], c2[2], t)),
  ];
}

function rgbStr(c: [number, number, number], a = 1): string {
  return a < 1 ? `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})` : `rgb(${c[0]},${c[1]},${c[2]})`;
}

export function createAsphaltTile(): HTMLCanvasElement {
  const tile = document.createElement('canvas');
  tile.width = 128;
  tile.height = 128;
  const ctx = tile.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(128, 128);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 110 + ((Math.random() * 44) | 0);
      img.data[i] = v;
      img.data[i + 1] = v + 2;
      img.data[i + 2] = v + 6;
      img.data[i + 3] = 24;
    }
    ctx.putImageData(img, 0, 0);
  }
  return tile;
}

export function getBiomeState(meters: number) {
  const seg = 500;
  const idx = Math.floor(meters / seg) % BIOMES.length;
  const nextIdx = (idx + 1) % BIOMES.length;
  const pos = (meters % seg) / seg;
  const blend = pos > 0.84 ? (pos - 0.84) / 0.16 : 0;
  return { idx, nextIdx, blend };
}

function drawSceneryProp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  kind: BiomeKind,
  seed: number,
  S: number,
  foliageCol: [number, number, number],
  rockCol: [number, number, number],
  accentCol: [number, number, number]
): void {
  const s = (0.78 + hash2(seed, 9) * 0.52) * S;
  if (kind === 'canyon') {
    if (hash2(seed, 3) < 0.52) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(6 * s, 8 * s, 26 * s, 18 * s, 0, 0, 6.283);
      ctx.fill();
      ctx.fillStyle = rgbStr(rockCol);
      ctx.beginPath();
      ctx.moveTo(-24 * s, -6 * s);
      ctx.lineTo(-10 * s, -22 * s);
      ctx.lineTo(16 * s, -18 * s);
      ctx.lineTo(25 * s, 4 * s);
      ctx.lineTo(10 * s, 20 * s);
      ctx.lineTo(-18 * s, 16 * s);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,220,175,0.25)';
      ctx.beginPath();
      ctx.moveTo(-16 * s, -10 * s);
      ctx.lineTo(-6 * s, -18 * s);
      ctx.lineTo(10 * s, -14 * s);
      ctx.lineTo(4 * s, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.beginPath();
      ctx.arc(x + 4 * s, y + 5 * s, 14 * s, 0, 6.283);
      ctx.fill();
      ctx.fillStyle = rgbStr(foliageCol);
      ctx.beginPath();
      ctx.arc(x, y, 13 * s, 0, 6.283);
      ctx.fill();
      ctx.fillStyle = 'rgba(190,245,140,0.3)';
      ctx.beginPath();
      ctx.arc(x - 3 * s, y - 3 * s, 6 * s, 0, 6.283);
      ctx.fill();
    }
  } else if (kind === 'coast') {
    ctx.strokeStyle = 'rgba(224,247,255,0.34)';
    ctx.lineWidth = 2.2 * S;
    ctx.beginPath();
    ctx.arc(x, y, 18 * s, 0.2, 2.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 12 * s, y + 18 * s, 12 * s, 0.3, 2.0);
    ctx.stroke();
  } else if (kind === 'alpine') {
    ctx.fillStyle = 'rgba(0,0,0,0.26)';
    ctx.beginPath();
    ctx.ellipse(x + 6 * s, y + 7 * s, 18 * s, 14 * s, 0, 0, 6.283);
    ctx.fill();
    ctx.fillStyle = rgbStr(foliageCol);
    ctx.beginPath();
    ctx.arc(x, y, 17 * s, 0, 6.283);
    ctx.fill();
    ctx.fillStyle = 'rgba(110,231,183,0.24)';
    ctx.beginPath();
    ctx.arc(x - 4 * s, y - 4 * s, 10 * s, 0, 6.283);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.arc(x - 5 * s, y - 6 * s, 4 * s, 0, 6.283);
    ctx.fill();
  } else {
    const bw = (28 + hash2(seed, 4) * 26) * S;
    const bh = (36 + hash2(seed, 5) * 38) * S;
    ctx.fillStyle = 'rgba(9,13,24,0.92)';
    ctx.fillRect(x - bw / 2, y - bh / 2, bw, bh);
    ctx.strokeStyle = rgbStr(accentCol, 0.28);
    ctx.lineWidth = 1.4 * S;
    ctx.strokeRect(x - bw / 2, y - bh / 2, bw, bh);
    ctx.fillStyle = rgbStr(accentCol, 0.55);
    ctx.fillRect(x - bw * 0.28, y - bh * 0.25, bw * 0.56, 3 * S);
  }
}

export interface RoadRenderParams {
  ctx: CanvasRenderingContext2D;
  VW: number;
  VH: number;
  W: number;
  H: number;
  offX: number;
  dpr: number;
  S: number;
  scroll: number;
  meters: number;
  night: number;
  rain: number;
  skids: SkidMark[];
  fx: ActivePowerUps;
  state: GameState;
  playerNx: number;
  playerY: number;
  playerW: number;
  asphaltPattern: CanvasPattern | null;
}

export function drawRoadCanvas(p: RoadRenderParams): void {
  const { ctx, VW, VH, W, H, offX, dpr, S } = p;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const { idx, nextIdx, blend } = getBiomeState(p.meters);
  const b1 = BIOMES[idx];
  const b2 = BIOMES[nextIdx];
  const groundCol = mixRgb(b1.ground, b2.ground, blend);
  const shoulderCol = mixRgb(b1.shoulder, b2.shoulder, blend);
  const asphaltCol = mixRgb(b1.asphalt, b2.asphalt, blend);
  const curbACol = mixRgb(b1.curbA, b2.curbA, blend);
  const curbBCol = mixRgb(b1.curbB, b2.curbB, blend);
  const accentCol = mixRgb(b1.accent, b2.accent, blend);
  const foliageCol = mixRgb(b1.foliage, b2.foliage, blend);
  const rockCol = mixRgb(b1.rock, b2.rock, blend);

  ctx.fillStyle = rgbStr(groundCol);
  ctx.fillRect(0, 0, VW, VH);

  const roadW = W * ROAD_HALF * 2;
  const roadLeft = offX + W / 2 - roadW / 2;
  const roadRight = roadLeft + roadW;
  const shoulderW = 24 * S;

  const cellH = 140 * S;
  const baseRow = Math.floor(p.scroll / cellH);
  const subY = ((p.scroll % cellH) + cellH) % cellH;
  const sideBands = [
    { x0: 8 * S, x1: roadLeft - shoulderW - 22 * S },
    { x0: roadRight + shoulderW + 22 * S, x1: VW - 8 * S },
  ];

  for (let row = -1; row <= Math.ceil(VH / cellH) + 1; row++) {
    const worldRow = baseRow - row;
    const py = row * cellH + subY;
    sideBands.forEach((band, bi) => {
      const span = band.x1 - band.x0;
      if (span < 16 * S) return;
      const count = Math.max(1, Math.floor(span / (115 * S)));
      for (let c = 0; c < count; c++) {
        const seed = worldRow * 31 + bi * 17 + c * 7;
        const px = band.x0 + ((c + 0.2 + hash2(seed, 1) * 0.6) / count) * span;
        const oy = py + (hash2(seed, 2) - 0.5) * cellH * 0.55;
        drawSceneryProp(ctx, px, oy, b1.kind, seed, S, foliageCol, rockCol, accentCol);
      }
    });
  }

  ctx.fillStyle = rgbStr(shoulderCol);
  ctx.fillRect(roadLeft - shoulderW, 0, roadW + shoulderW * 2, VH);

  ctx.fillStyle = rgbStr(asphaltCol);
  ctx.fillRect(roadLeft, 0, roadW, VH);
  if (p.asphaltPattern) {
    ctx.save();
    ctx.translate(0, p.scroll % 128);
    ctx.fillStyle = p.asphaltPattern;
    ctx.fillRect(roadLeft, -(p.scroll % 128) - 128, roadW, VH + 256);
    ctx.restore();
  }

  if (p.rain > 0.05) {
    const rg = ctx.createLinearGradient(roadLeft, 0, roadRight, 0);
    rg.addColorStop(0, 'rgba(148,197,255,0)');
    rg.addColorStop(0.5, `rgba(148,197,255,${(p.rain * 0.14).toFixed(3)})`);
    rg.addColorStop(1, 'rgba(148,197,255,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(roadLeft, 0, roadW, VH);
  }

  const curbH = 36 * S;
  const curbOffset = ((p.scroll % (curbH * 2)) + curbH * 2) % (curbH * 2);
  const curbW = 9 * S;
  for (let y = curbOffset - curbH * 2; y < VH + curbH; y += curbH) {
    const idxCurb = Math.floor((y - curbOffset) / curbH) & 1;
    ctx.fillStyle = idxCurb ? rgbStr(curbACol) : rgbStr(curbBCol);
    ctx.fillRect(roadLeft - curbW, y, curbW, curbH + 1);
    ctx.fillRect(roadRight, y, curbW, curbH + 1);
  }

  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(roadLeft - shoulderW + 2 * S, 0, 5 * S, VH);
  ctx.fillRect(roadRight + shoulderW - 7 * S, 0, 5 * S, VH);
  const postStep = 72 * S;
  const postOff = ((p.scroll % postStep) + postStep) % postStep;
  ctx.fillStyle = '#475569';
  for (let y = postOff - postStep; y < VH; y += postStep) {
    ctx.fillRect(roadLeft - shoulderW, y, 9 * S, 7 * S);
    ctx.fillRect(roadRight + shoulderW - 9 * S, y, 9 * S, 7 * S);
  }

  ctx.fillStyle = 'rgba(248,250,252,0.86)';
  ctx.fillRect(roadLeft + 6 * S, 0, 3.5 * S, VH);
  ctx.fillRect(roadRight - 9.5 * S, 0, 3.5 * S, VH);

  const cx = offX + W / 2;
  ctx.fillStyle = 'rgba(250,204,21,0.92)';
  ctx.fillRect(cx - 4.5 * S, 0, 3 * S, VH);
  ctx.fillRect(cx + 1.5 * S, 0, 3 * S, VH);

  const dashStep = 64 * S;
  const dashOff = ((p.scroll % dashStep) + dashStep) % dashStep;
  ctx.fillStyle = 'rgba(248,250,252,0.78)';
  const laneOffsets = [-roadW * 0.25, roadW * 0.25];
  for (let y = dashOff - dashStep; y < VH; y += dashStep) {
    for (const lx of laneOffsets) {
      ctx.fillRect(cx + lx - 2 * S, y, 4 * S, 34 * S);
    }
  }

  if (p.skids.length) {
    ctx.fillStyle = 'rgba(12,14,18,0.45)';
    for (const sk of p.skids) {
      ctx.globalAlpha = clamp(sk.a, 0, 0.5);
      ctx.fillRect(offX + sk.x - 2.5 * S, sk.y, 5 * S, 10 * S);
    }
    ctx.globalAlpha = 1;
  }

  const lampStep = 240 * S;
  const lampOff = ((p.scroll % lampStep) + lampStep) % lampStep;
  for (let y = lampOff - lampStep; y < VH + 40; y += lampStep) {
    ctx.fillStyle = '#64748b';
    ctx.fillRect(roadLeft - shoulderW - 4 * S, y, 16 * S, 3 * S);
    ctx.fillRect(roadRight + shoulderW - 12 * S, y, 16 * S, 3 * S);
    if (p.night > 0.12 || b1.kind === 'metro') {
      const glowA = Math.max(p.night * 0.35, b1.kind === 'metro' ? 0.24 : 0);
      [roadLeft + 12 * S, roadRight - 12 * S].forEach(lx => {
        const lg = ctx.createRadialGradient(lx, y, 2 * S, lx, y, 56 * S);
        lg.addColorStop(0, `rgba(255,215,120,${glowA.toFixed(3)})`);
        lg.addColorStop(1, 'rgba(255,215,120,0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lx, y, 56 * S, 0, 6.283);
        ctx.fill();
      });
    }
  }

  const vg = ctx.createLinearGradient(0, 0, 0, VH);
  vg.addColorStop(0, 'rgba(0,0,0,0.12)');
  vg.addColorStop(0.5, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, VW, VH);

  if (p.night > 0.01) {
    ctx.fillStyle = `rgba(6,12,44,${(p.night * 0.56).toFixed(3)})`;
    ctx.fillRect(0, 0, VW, VH);
  }
  if (p.rain > 0.01) {
    ctx.fillStyle = `rgba(25,40,70,${(p.rain * 0.22).toFixed(3)})`;
    ctx.fillRect(0, 0, VW, VH);
  }
  if (p.fx.slow > 0) {
    ctx.fillStyle = 'rgba(120,70,255,.14)';
    ctx.fillRect(0, 0, VW, VH);
  }

  const lightIntensity = Math.max(p.night, b1.kind === 'metro' ? 0.45 : 0);
  if (lightIntensity > 0.15 && p.state !== 'menu' && p.state !== 'gameOver') {
    const px = offX + W / 2 + p.playerNx * W;
    const py = p.playerY + 8;
    const lg = ctx.createLinearGradient(0, py, 0, py - H * 0.56);
    const a = lightIntensity * 0.48;
    lg.addColorStop(0, `rgba(255,244,195,${a.toFixed(3)})`);
    lg.addColorStop(1, 'rgba(255,244,195,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(px - p.playerW * 0.28, py);
    ctx.lineTo(px - W * 0.28, py - H * 0.56);
    ctx.lineTo(px + W * 0.28, py - H * 0.56);
    ctx.lineTo(px + p.playerW * 0.28, py);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  if (p.fx.nitro > 0) {
    const eg = ctx.createRadialGradient(VW / 2, VH * 0.7, VH * 0.2, VW / 2, VH * 0.7, VH * 0.85);
    eg.addColorStop(0, 'rgba(255,120,0,0)');
    eg.addColorStop(1, 'rgba(255,120,0,.26)');
    ctx.fillStyle = eg;
    ctx.fillRect(0, 0, VW, VH);
  }
}

export interface FxRenderParams {
  ctx: CanvasRenderingContext2D;
  dt: number;
  W: number;
  H: number;
  dpr: number;
  S: number;
  time: number;
  state: GameState;
  playerNx: number;
  playerY: number;
  playerH: number;
  fx: ActivePowerUps;
  flash: number;
  speedLines: SpeedLine[];
  rainDrops: RainDrop[];
  parts: Particle[];
}

export function drawFxCanvas(p: FxRenderParams): void {
  const { ctx, dt, W, H, dpr, S } = p;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const pcx = W / 2 + p.playerNx * W;
  const pcy = p.playerY + p.playerH / 2;

  if (p.speedLines.length) {
    ctx.strokeStyle = 'rgba(255,255,255,.42)';
    ctx.lineWidth = 2 * S;
    ctx.beginPath();
    p.speedLines.forEach(s => {
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x, s.y - s.l);
    });
    ctx.stroke();
  }

  if (p.rainDrops.length) {
    ctx.strokeStyle = 'rgba(205,225,255,.52)';
    ctx.lineWidth = 1.4 * S;
    ctx.beginPath();
    p.rainDrops.forEach(d => {
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - d.l * 0.12, d.y + d.l);
    });
    ctx.stroke();
  }

  if (p.state === 'playing') {
    if (p.fx.shield) {
      const r = p.playerH * 0.6;
      const pulse = 0.75 + 0.25 * Math.sin(p.time * 8);
      const g = ctx.createRadialGradient(pcx, pcy, r * 0.55, pcx, pcy, r);
      g.addColorStop(0, 'rgba(79,216,255,0)');
      g.addColorStop(1, `rgba(79,216,255,${(0.48 * pulse).toFixed(2)})`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(pcx, pcy, r, 0, 6.283);
      ctx.fill();
      ctx.strokeStyle = `rgba(190,240,255,${(0.82 * pulse).toFixed(2)})`;
      ctx.lineWidth = 3 * S;
      ctx.stroke();
    }
    if (p.fx.magnet > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,95,168,.55)';
      ctx.lineWidth = 2.5 * S;
      ctx.setLineDash([10 * S, 12 * S]);
      ctx.lineDashOffset = -p.time * 60;
      ctx.beginPath();
      ctx.arc(pcx, pcy, W * 0.6, 0, 6.283);
      ctx.stroke();
      ctx.restore();
    }
  }

  for (let i = p.parts.length - 1; i >= 0; i--) {
    const pt = p.parts[i];
    pt.life += dt;
    if (pt.life >= pt.max) {
      p.parts.splice(i, 1);
      continue;
    }
    const k = pt.life / pt.max;
    if (pt.t === 'ring') {
      const r0 = pt.r0 ?? 10;
      const r1 = pt.r1 ?? 100;
      ctx.strokeStyle = pt.col;
      ctx.globalAlpha = (1 - k) * 0.8;
      ctx.lineWidth = 6 * S * (1 - k) + 1;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, r0 + (r1 - r0) * k, 0, 6.283);
      ctx.stroke();
      ctx.globalAlpha = 1;
      continue;
    }
    pt.x += (pt.vx ?? 0) * dt;
    pt.y += (pt.vy ?? 0) * dt;
    pt.vy = (pt.vy ?? 0) + (pt.g ?? 0) * dt;
    if (pt.t === 'txt') {
      ctx.globalAlpha = 1 - k * k;
      ctx.font = `800 ${Math.round(24 * S)}px "Barlow Condensed",sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 4.5 * S;
      ctx.strokeStyle = 'rgba(0,0,0,.78)';
      ctx.strokeText(pt.text ?? '', pt.x, pt.y);
      ctx.fillStyle = pt.col;
      ctx.fillText(pt.text ?? '', pt.x, pt.y);
      ctx.globalAlpha = 1;
      continue;
    }
    const r0 = pt.r0 ?? 4;
    const r1 = pt.r1 ?? 0;
    const r = r0 + (r1 - r0) * k;
    ctx.globalCompositeOperation = pt.add ? 'lighter' : 'source-over';
    ctx.globalAlpha = Math.max(0, pt.a * (1 - k));
    ctx.fillStyle = pt.col;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, Math.max(0.3, r), 0, 6.283);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';

  if (p.flash > 0.01) {
    ctx.fillStyle = `rgba(255,255,255,${(p.flash * 0.52).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
  }
}
