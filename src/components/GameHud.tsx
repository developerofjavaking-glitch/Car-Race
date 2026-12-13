import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, CloudRain, Moon, Pause, Play, Sun } from 'lucide-react';
import { IMG_FILES, POWER_UPS } from '../data/gameConfig';
import type { HudSnapshot, PowerUpKind } from '../types/game';
import { SoundBar } from './SoundBar';

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  volume: number;
  steerActive: { left: boolean; right: boolean };
  onToggleMute: () => void;
  onChangeVolume: (pct: number) => void;
  onTogglePause: () => void;
  onSteerLeft: (down: boolean) => void;
  onSteerRight: (down: boolean) => void;
}

const TIMED_POWERUPS: Array<Exclude<PowerUpKind, 'shield'>> = ['magnet', 'nitro', 'double', 'slow'];

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  muted,
  volume,
  steerActive,
  onToggleMute,
  onChangeVolume,
  onTogglePause,
  onSteerLeft,
  onSteerRight,
}) => {
  const visible = hud.state === 'playing' || hud.state === 'gameOver';
  const [scoreBump, setScoreBump] = useState(false);
  const leftPointersRef = useRef<Set<number>>(new Set());
  const rightPointersRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    if (hud.score <= 0) return;
    setScoreBump(true);
    const id = window.setTimeout(() => setScoreBump(false), 220);
    return () => window.clearTimeout(id);
  }, [hud.score]);

  useEffect(() => {
    if (hud.state !== 'playing' || hud.paused) {
      leftPointersRef.current.clear();
      rightPointersRef.current.clear();
      return;
    }
    const releasePointer = (e: PointerEvent) => {
      if (leftPointersRef.current.delete(e.pointerId) && leftPointersRef.current.size === 0) {
        onSteerLeft(false);
      }
      if (rightPointersRef.current.delete(e.pointerId) && rightPointersRef.current.size === 0) {
        onSteerRight(false);
      }
    };
    window.addEventListener('pointerup', releasePointer);
    window.addEventListener('pointercancel', releasePointer);
    return () => {
      window.removeEventListener('pointerup', releasePointer);
      window.removeEventListener('pointercancel', releasePointer);
    };
  }, [hud.state, hud.paused, onSteerLeft, onSteerRight]);

  const bindSteer = (pointersRef: React.MutableRefObject<Set<number>>, setter: (down: boolean) => void) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      pointersRef.current.add(e.pointerId);
      setter(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture unsupported
      }
    },
    onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      pointersRef.current.delete(e.pointerId);
      if (pointersRef.current.size === 0) setter(false);
    },
    onPointerCancel: (e: React.PointerEvent<HTMLButtonElement>) => {
      pointersRef.current.delete(e.pointerId);
      if (pointersRef.current.size === 0) setter(false);
    },
    onLostPointerCapture: (e: React.PointerEvent<HTMLButtonElement>) => {
      pointersRef.current.delete(e.pointerId);
      if (pointersRef.current.size === 0) setter(false);
    },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

  if (!visible) return null;

  return (
    <>
      <div className="fixed inset-0 z-20 pointer-events-none">
        {/* TOP LEFT: SCORE CARD + ACTIVE POWER-UPS */}
        <div className="absolute left-[max(0.625rem,env(safe-area-inset-left))] sm:left-4 top-[max(0.625rem,env(safe-area-inset-top))] sm:top-4 flex flex-col items-start gap-2.5 max-w-[calc(50vw-14px)]">
          <div className="w-full min-w-[132px] sm:min-w-[184px] px-3 py-2 sm:px-4 sm:py-2.5 rounded-2xl bg-slate-950/85 border border-white/15 shadow-xl backdrop-blur-md">
            <div className="text-[10px] sm:text-[11px] font-bold tracking-[0.14em] text-slate-400">
              SCORE
            </div>
            <div
              className={`font-display text-3xl sm:text-[42px] font-extrabold leading-none text-amber-300 tabular-nums drop-shadow-sm ${
                scoreBump ? 'animate-bump' : ''
              }`}
            >
              {hud.score}
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs font-semibold text-slate-300 tabular-nums">
              <span className="inline-flex items-center gap-1">
                <img src={IMG_FILES.coin} alt="" className="w-3.5 h-3.5 object-contain" />
                <b className="text-white">{hud.coins}</b>
              </span>
              <span className="text-slate-500" aria-hidden="true">
                ·
              </span>
              <span>
                <b className="text-white">{hud.meters}</b>m
              </span>
              <span className="text-slate-500" aria-hidden="true">
                ·
              </span>
              <span>
                Best <b className="text-white">{hud.best}</b>
              </span>
            </div>
          </div>

          {/* ACTIVE POWER-UP TIMERS */}
          <div className="flex flex-col gap-1.5">
            {hud.activePowerUps.shield && (
              <div
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-950/85 border text-xs font-bold shadow-md backdrop-blur-md"
                style={{ borderColor: POWER_UPS.shield.color }}
              >
                <img
                  src={POWER_UPS.shield.icon}
                  alt={POWER_UPS.shield.name}
                  className="w-5 h-5 object-contain shrink-0"
                />
                <span>{POWER_UPS.shield.name}</span>
              </div>
            )}
            {TIMED_POWERUPS.map(k => {
              const rem = hud.activePowerUps[k];
              if (rem <= 0) return null;
              const spec = POWER_UPS[k];
              const pct = Math.max(0, Math.min(100, (rem / spec.dur) * 100));
              return (
                <div
                  key={k}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-950/85 border text-xs font-bold shadow-md backdrop-blur-md"
                  style={{ borderColor: spec.color }}
                >
                  <img
                    src={spec.icon}
                    alt={spec.name}
                    className="w-5 h-5 object-contain shrink-0"
                  />
                  <span>{spec.name}</span>
                  <span className="w-12 h-1.5 rounded-full bg-white/15 overflow-hidden">
                    <span
                      className="block h-full"
                      style={{ width: `${pct}%`, backgroundColor: spec.color }}
                    />
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* TOP RIGHT: SOUND BAR + PAUSE + SPEED BAR & TELEMETRY */}
        <div className="absolute right-[max(0.625rem,env(safe-area-inset-right))] sm:right-4 top-[max(0.625rem,env(safe-area-inset-top))] sm:top-4 flex flex-col items-end gap-2.5 max-w-[calc(50vw-14px)]">
          <div className="flex items-center gap-2 pointer-events-auto">
            <SoundBar
              muted={muted}
              volume={volume}
              onToggleMute={onToggleMute}
              onChangeVolume={onChangeVolume}
              compactMobile
              ariaLabel="Race sound controls"
            />
            <button
              type="button"
              onClick={onTogglePause}
              aria-label={hud.paused ? 'Resume race' : 'Pause race'}
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center bg-slate-950/85 border border-white/15 text-slate-100 shadow-lg backdrop-blur-md hover:bg-slate-800/90 active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-amber-400"
            >
              {hud.paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
          </div>

          <div className="w-[144px] sm:w-[196px] px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-2xl bg-slate-950/85 border border-white/15 shadow-xl backdrop-blur-md text-right">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[10px] font-bold tracking-[0.14em] text-slate-400">SPEED</span>
              <div className="flex items-baseline gap-1 tabular-nums">
                <b className="font-display text-2xl sm:text-[32px] leading-none text-white">
                  {hud.kmh}
                </b>
                <small className="text-[11px] font-bold text-slate-400">km/h</small>
              </div>
            </div>

            <div className="h-2 rounded-full bg-white/12 overflow-hidden mt-1.5 mb-2.5 border border-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 via-emerald-400 via-70% to-orange-500 transition-[width] duration-75 linear"
                style={{ width: `${hud.speedPct}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-sm sm:text-base font-extrabold tracking-wide text-slate-100 whitespace-nowrap">
                LEVEL {hud.level}
              </span>
              <span className="text-[11px] font-semibold text-slate-400 truncate">
                {hud.biomeName}
              </span>
            </div>

            <div className="h-1.5 rounded-full bg-white/12 overflow-hidden mt-1">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-[width] duration-100 linear"
                style={{ width: `${hud.levelPct}%` }}
              />
            </div>

            <div className="mt-1.5 flex items-center justify-end gap-1.5 text-[11px] font-semibold text-slate-300">
              {hud.weather === 'rain' ? (
                <>
                  <CloudRain className="w-3.5 h-3.5 text-sky-400" />
                  <span>Rain</span>
                </>
              ) : hud.weather === 'night' ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-indigo-300" />
                  <span>Night</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-300" />
                  <span>Clear</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* CENTER CALLOUT BANNER */}
        {hud.banner && (
          <div
            key={hud.banner.id}
            style={{ color: hud.banner.color }}
            className="animate-banner absolute inset-x-0 top-[24%] text-center font-display text-4xl sm:text-6xl font-black italic tracking-wider whitespace-nowrap drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]"
          >
            {hud.banner.text}
          </div>
        )}

        {/* ACHIEVEMENT TOAST */}
        <div
          className={`fixed left-1/2 bottom-[max(6.5rem,calc(env(safe-area-inset-bottom)+5.5rem))] -translate-x-1/2 z-30 inline-flex items-center gap-2 max-w-[min(340px,90vw)] px-3.5 py-2 rounded-2xl bg-slate-950/95 border border-amber-400/80 shadow-2xl text-xs sm:text-sm font-bold text-slate-100 transition-all duration-300 ${
            hud.toast ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0 pointer-events-none'
          }`}
        >
          {hud.toast?.icon && (
            <img
              src={hud.toast.icon}
              alt=""
              draggable={false}
              className="w-6 h-6 object-contain shrink-0"
            />
          )}
          <span className="truncate">{hud.toast?.text}</span>
        </div>
      </div>

      {/* TOUCH STEERING BUTTONS */}
      {hud.state === 'playing' && (
        <>
          <button
            type="button"
            aria-label="Steer left"
            {...bindSteer(leftPointersRef, onSteerLeft)}
            className={`ctrlBtn fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] z-25 w-[72px] h-[72px] sm:w-20 sm:h-20 rounded-full flex items-center justify-center border-2 backdrop-blur-md shadow-xl transition-transform ${
              steerActive.left
                ? 'bg-amber-500/80 border-white scale-92'
                : 'bg-slate-950/65 border-white/45 hover:bg-slate-900/75'
            }`}
          >
            <ChevronLeft className="w-9 h-9 text-white" />
          </button>
          <button
            type="button"
            aria-label="Steer right"
            {...bindSteer(rightPointersRef, onSteerRight)}
            className={`ctrlBtn fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-25 w-[72px] h-[72px] sm:w-20 sm:h-20 rounded-full flex items-center justify-center border-2 backdrop-blur-md shadow-xl transition-transform ${
              steerActive.right
                ? 'bg-amber-500/80 border-white scale-92'
                : 'bg-slate-950/65 border-white/45 hover:bg-slate-900/75'
            }`}
          >
            <ChevronRight className="w-9 h-9 text-white" />
          </button>
        </>
      )}
    </>
  );
};
