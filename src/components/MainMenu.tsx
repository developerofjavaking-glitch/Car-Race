import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CarFront,
  Gift,
  Palette,
  Play,
  Settings,
  Target,
  Trophy,
  User,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  IMG_FILES,
  LOBBY_TIPS,
  PLAYER_CARS,
  getLocalDateKey,
  xpForNextLevel,
} from '../data/gameConfig';
import type { Difficulty, SaveData } from '../types/game';
import { CountdownOverlay } from './lobby/CountdownOverlay';
import { DailyRewardModal } from './lobby/DailyRewardModal';
import { LastRunCard } from './lobby/LastRunCard';
import { LeaderboardModal } from './lobby/LeaderboardModal';
import { LobbyCar } from './lobby/LobbyCar';
import { MissionsModal } from './lobby/MissionsModal';
import { SettingsSheet } from './lobby/SettingsSheet';
import { ShopModal } from './lobby/ShopModal';

const COUNTDOWN_STEPS = ['3', '2', '1', 'GO!'] as const;

interface MainMenuProps {
  visible: boolean;
  save: SaveData;
  onStart: () => void;
  onSelectDifficulty: (d: Difficulty) => void;
  onOpenGarage: () => void;
  onOpenAwards: () => void;
  onToggleMute: () => void;
  onChangeVolume: (pct: number) => void;
  onSelectCar?: (idx: number) => void;
  onSelectColor?: (idx: number) => void;
  onBuyColor?: (idx: number) => boolean;
  onToggleVibration?: () => void;
  onResetProgress?: () => void;
  onClaimDaily?: () => number;
  onClaimMission?: (id: string) => number;
  onModalOpenChange?: (open: boolean) => void;
  onFeedback?: () => void;
  onLaunchShake?: () => void;
  onIdleRev?: () => void;
  onMarkSeen?: (key: string) => void;
  externalModalOpen?: boolean;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  visible,
  save,
  onStart,
  onSelectDifficulty,
  onOpenGarage,
  onOpenAwards,
  onToggleMute,
  onChangeVolume,
  onSelectCar,
  onSelectColor,
  onBuyColor,
  onToggleVibration,
  onResetProgress,
  onClaimDaily,
  onClaimMission,
  onModalOpenChange,
  onFeedback,
  onLaunchShake,
  onIdleRev,
  onMarkSeen,
  externalModalOpen = false,
}) => {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [dailyOpen, setDailyOpen] = useState(false);
  const [missionsOpen, setMissionsOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [headlightFlashKey, setHeadlightFlashKey] = useState(0);
  const [launchPhase, setLaunchPhase] = useState<'idle' | 'launching' | 'countdown'>('idle');
  const [countdownIdx, setCountdownIdx] = useState(0);

  const anyLobbyModalOpen =
    settingsOpen ||
    dailyOpen ||
    missionsOpen ||
    shopOpen ||
    leaderboardOpen ||
    externalModalOpen ||
    launchPhase !== 'idle';

  useEffect(() => {
    onModalOpenChange?.(
      settingsOpen ||
        dailyOpen ||
        missionsOpen ||
        shopOpen ||
        leaderboardOpen ||
        launchPhase !== 'idle'
    );
  }, [settingsOpen, dailyOpen, missionsOpen, shopOpen, leaderboardOpen, launchPhase, onModalOpenChange]);

  useEffect(() => {
    if (!visible) {
      setLaunchPhase('idle');
      setCountdownIdx(0);
    }
  }, [visible]);

  const finishLaunch = React.useCallback(() => {
    setLaunchPhase('idle');
    setCountdownIdx(0);
    onStart();
  }, [onStart]);

  const beginLaunch = React.useCallback(() => {
    if (launchPhase !== 'idle') return;
    onFeedback?.();
    onLaunchShake?.();
    setLaunchPhase('launching');
  }, [launchPhase, onFeedback, onLaunchShake]);

  useEffect(() => {
    if (launchPhase === 'launching') {
      const t = window.setTimeout(() => {
        setCountdownIdx(0);
        setLaunchPhase('countdown');
      }, 320);
      return () => window.clearTimeout(t);
    }
    if (launchPhase === 'countdown') {
      const t = window.setTimeout(() => {
        if (countdownIdx + 1 >= COUNTDOWN_STEPS.length) {
          finishLaunch();
        } else {
          setCountdownIdx(prev => prev + 1);
        }
      }, 780);
      return () => window.clearTimeout(t);
    }
  }, [launchPhase, countdownIdx, finishLaunch]);

  const totalCars = PLAYER_CARS.length;
  const handlePrevCar = () => {
    onFeedback?.();
    onSelectCar?.((save.car - 1 + totalCars) % totalCars);
  };
  const handleNextCar = () => {
    onFeedback?.();
    onSelectCar?.((save.car + 1) % totalCars);
  };
  const handlePickCar = (idx: number) => {
    onFeedback?.();
    onSelectCar?.(idx);
  };

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (settingsOpen || dailyOpen || missionsOpen || shopOpen || leaderboardOpen) {
          setSettingsOpen(false);
          setDailyOpen(false);
          setMissionsOpen(false);
          setShopOpen(false);
          setLeaderboardOpen(false);
          e.preventDefault();
        }
        return;
      }
      if (launchPhase === 'countdown') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          finishLaunch();
        }
        return;
      }
      if (anyLobbyModalOpen) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onFeedback?.();
        onSelectCar?.((save.car - 1 + totalCars) % totalCars);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onFeedback?.();
        onSelectCar?.((save.car + 1) % totalCars);
      } else if (e.key === 'Enter' || e.key === ' ') {
        const activeTag = (document.activeElement as HTMLElement | null)?.tagName;
        if (activeTag === 'BUTTON' || activeTag === 'INPUT') return;
        e.preventDefault();
        beginLaunch();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    visible,
    launchPhase,
    anyLobbyModalOpen,
    settingsOpen,
    dailyOpen,
    missionsOpen,
    shopOpen,
    leaderboardOpen,
    save.car,
    totalCars,
    onSelectCar,
    beginLaunch,
    finishLaunch,
    onFeedback,
  ]);

  useEffect(() => {
    if (!visible || anyLobbyModalOpen || launchPhase !== 'idle') return;
    let timerId = 0;
    const armIdle = () => {
      window.clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        setHeadlightFlashKey(k => k + 1);
        onIdleRev?.();
        armIdle();
      }, 10000);
    };
    armIdle();
    const bump = () => armIdle();
    window.addEventListener('pointerdown', bump);
    window.addEventListener('keydown', bump);
    return () => {
      window.clearTimeout(timerId);
      window.removeEventListener('pointerdown', bump);
      window.removeEventListener('keydown', bump);
    };
  }, [visible, anyLobbyModalOpen, launchPhase, save.car, onIdleRev]);

  if (!visible) return null;

  const isFirstRun = save.games === 0;
  const isLeaving = launchPhase !== 'idle';
  const unlockedCount = Object.keys(save.ach).length;
  const nextXp = xpForNextLevel(save.playerLevel);
  const xpPct = Math.min(100, Math.round((save.xp / Math.max(1, nextXp)) * 100));
  const dailyClaimable = save.daily.lastClaim !== getLocalDateKey();
  const hasReadyMission = save.missions.some(m => m.progress >= m.target && !m.claimed);
  const daySeed = Math.floor(Date.now() / 86400000);
  const tipText = LOBBY_TIPS[(daySeed + save.games) % LOBBY_TIPS.length];

  return (
    <>
      <div className="fixed inset-0 z-30 overflow-y-auto scroll-panel bg-[radial-gradient(ellipse_at_50%_46%,rgba(9,12,18,0.12),rgba(9,12,18,0.68))] pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))]">
        <div className="min-h-full flex flex-col justify-between gap-2">
          {/* TOP ROW: Player Badge + Daily Gift (Left) + Coins & Settings Gear (Right) */}
          <header
            className={`flex items-start justify-between gap-2 w-full transition-all duration-250 ease-in ${
              isLeaving ? '-translate-y-24 opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
            }`}
          >
            {/* Top-Left: Player Badge + Daily Reward anchored below */}
            <div className="flex flex-col items-start gap-2">
              <div className="flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-slate-950/80 border border-white/15 backdrop-blur-md shadow-lg min-w-[144px] max-w-[196px]">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center text-slate-950 shrink-0 shadow">
                  <User className="w-5 h-5 stroke-[2.4]" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-xs font-extrabold text-white truncate">Racer</span>
                    <span className="text-[11px] font-extrabold text-amber-300 tabular-nums shrink-0">
                      Lv.{save.playerLevel}
                    </span>
                  </div>
                  <div
                    className="mt-1 h-1.5 w-full rounded-full bg-white/15 overflow-hidden"
                    aria-label={`XP ${save.xp} of ${nextXp}`}
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-300 to-amber-500 transition-[width] duration-300"
                      style={{ width: `${xpPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {!isFirstRun && (
                <button
                  type="button"
                  onClick={() => {
                    onFeedback?.();
                    onMarkSeen?.('daily');
                    setDailyOpen(true);
                  }}
                  aria-label={dailyClaimable ? 'Daily Reward ready to claim' : 'Daily Reward calendar'}
                  className="relative w-12 h-12 rounded-2xl bg-slate-950/85 border border-amber-400/45 hover:border-amber-300 hover:scale-105 active:scale-95 text-amber-300 flex flex-col items-center justify-center backdrop-blur-md shadow-xl transition-all focus-visible:outline-2 focus-visible:outline-amber-400"
                >
                  <Gift className="w-5 h-5" />
                  <span className="text-[9px] font-extrabold uppercase tracking-wider leading-none mt-0.5 text-slate-100">
                    Daily
                  </span>
                  {dailyClaimable && (
                    <span
                      aria-hidden="true"
                      className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-rose-500 border-2 border-slate-950"
                    />
                  )}
                </button>
              )}
            </div>

            {/* Top-Right: Coin Counter + Settings Gear */}
            <div className="flex items-center gap-2">
              <div
                className="inline-flex items-center gap-1.5 h-11 px-3 rounded-2xl bg-slate-950/80 border border-amber-400/35 backdrop-blur-md shadow-lg tabular-nums"
                aria-label={`Coins: ${save.coins}`}
              >
                <img src={IMG_FILES.coin} alt="" draggable={false} className="w-5 h-5 object-contain" />
                <span className="text-sm font-extrabold text-amber-300">{save.coins}</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  onFeedback?.();
                  setSettingsOpen(true);
                }}
                aria-label="Open settings"
                className="w-11 h-11 rounded-2xl bg-slate-950/80 border border-white/15 hover:bg-slate-900 hover:border-amber-400/50 active:scale-95 text-slate-100 flex items-center justify-center backdrop-blur-md shadow-lg transition-all focus-visible:outline-2 focus-visible:outline-amber-400"
              >
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </header>

          {/* CENTER SHOWCASE: Compact Title + Large Hero Car (+ LastRunCard right on desktop) */}
          <section className="flex-1 flex flex-col items-center justify-center min-h-0 px-2 relative">
            <div
              className={`text-center mb-1 sm:mb-2 transition-all duration-250 ${
                isLeaving ? '-translate-y-8 opacity-0' : 'translate-y-0 opacity-100'
              }`}
            >
              <h1 className="font-display text-3xl sm:text-4xl font-black italic tracking-wider leading-none text-white drop-shadow-[0_2px_0_#c2410c]">
                APEX HIGHWAY
              </h1>
            </div>

            <div
              className={`transition-opacity duration-200 ${
                launchPhase === 'countdown' ? 'opacity-30' : 'opacity-100'
              }`}
            >
              <LobbyCar
                carIndex={save.car}
                colorIndex={save.color}
                launching={launchPhase !== 'idle'}
                headlightFlashKey={headlightFlashKey}
                onPrevCar={handlePrevCar}
                onNextCar={handleNextCar}
                onSelectCar={handlePickCar}
              />
            </div>

            {/* Desktop Right-of-Car Last Run Card */}
            {!isFirstRun && save.lastRun && !isLeaving && (
              <div className="hidden lg:block absolute right-[max(1rem,env(safe-area-inset-right))] top-1/2 -translate-y-1/2">
                <LastRunCard lastRun={save.lastRun} best={save.best} />
              </div>
            )}

            {/* Mobile/Tablet Compact Last Run Card */}
            {!isFirstRun && save.lastRun && !isLeaving && (
              <div className="lg:hidden mt-1.5 w-full flex justify-center">
                <LastRunCard lastRun={save.lastRun} best={save.best} />
              </div>
            )}

            {isFirstRun && !isLeaving && (
              <p className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-950/75 border border-white/15 text-xs font-semibold text-amber-200 text-center backdrop-blur-md">
                <span>Drag or hold</span>
                <ArrowLeft className="w-3.5 h-3.5 inline text-amber-300" aria-hidden="true" />
                <ArrowRight className="w-3.5 h-3.5 inline text-amber-300" aria-hidden="true" />
                <span>to change lanes</span>
              </p>
            )}

            {!isFirstRun && !isLeaving && (
              <p className="hidden sm:block mt-1.5 px-3 py-1 rounded-xl bg-slate-950/65 border border-white/10 text-[11px] font-medium text-slate-300 text-center max-w-md backdrop-blur-sm">
                <span className="font-bold text-amber-300">Tip:</span> {tipText}
              </p>
            )}
          </section>

        {/* BOTTOM DOCK: PLAY (center) + Garage/Shop (left) + Missions/Awards/Leaderboard (right) */}
        <footer
          className={`pointer-events-auto w-full transition-all duration-250 ease-in ${
            isLeaving ? 'translate-y-28 opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
          }`}
        >
          <div
            className={
              isFirstRun
                ? 'flex justify-center pb-1'
                : 'flex flex-col items-center gap-2.5 md:grid md:grid-cols-[1fr_auto_1fr] md:items-end md:gap-4'
            }
          >
            {/* Bottom-Left: Garage & Shop */}
            {!isFirstRun && (
              <div className="hidden md:flex items-center justify-start gap-2">
                <LobbyDockButton
                  icon={<CarFront className="w-5 h-5 text-amber-300" />}
                  label="Garage"
                  isNew={!save.seen.garage}
                  onClick={() => {
                    onFeedback?.();
                    onMarkSeen?.('garage');
                    onOpenGarage();
                  }}
                />
                <LobbyDockButton
                  icon={<Palette className="w-5 h-5 text-cyan-300" />}
                  label="Shop"
                  isNew={!save.seen.shop}
                  onClick={() => {
                    onFeedback?.();
                    onMarkSeen?.('shop');
                    setShopOpen(true);
                  }}
                />
              </div>
            )}

            {/* Center: Huge Breathing PLAY Button */}
            <div className="flex justify-center">
              <button
                id="startBtn"
                type="button"
                onClick={beginLaunch}
                className="animate-play-breathe inline-flex items-center justify-center gap-3 px-12 sm:px-14 py-3.5 sm:py-4 rounded-2xl font-display text-3xl sm:text-4xl font-black italic tracking-wider text-amber-950 bg-gradient-to-b from-yellow-200 via-amber-400 to-amber-500 border-2 border-yellow-100 hover:brightness-105 active:translate-y-1 transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-white"
              >
                <Play className="w-7 h-7 fill-amber-950" />
                PLAY
              </button>
            </div>

            {/* Bottom-Right (Desktop): Missions, Awards, Leaderboard */}
            {!isFirstRun && (
              <div className="hidden md:flex items-center justify-end gap-2">
                <LobbyDockButton
                  icon={<Target className="w-5 h-5 text-emerald-300" />}
                  label="Missions"
                  isNew={!save.seen.missions}
                  readyDot={hasReadyMission}
                  onClick={() => {
                    onFeedback?.();
                    onMarkSeen?.('missions');
                    setMissionsOpen(true);
                  }}
                />
                <LobbyDockButton
                  icon={<Trophy className="w-5 h-5 text-amber-300" />}
                  label={`Awards`}
                  subBadge={`${unlockedCount}/${ACHIEVEMENTS.length}`}
                  onClick={() => {
                    onFeedback?.();
                    onMarkSeen?.('awards');
                    onOpenAwards();
                  }}
                />
                <LobbyDockButton
                  icon={<Award className="w-5 h-5 text-violet-300" />}
                  label="Leaders"
                  isNew={!save.seen.leaderboard}
                  onClick={() => {
                    onFeedback?.();
                    onMarkSeen?.('leaderboard');
                    setLeaderboardOpen(true);
                  }}
                />
              </div>
            )}

            {/* Mobile Portrait Bottom Row: Left = Garage/Shop, Right = Missions/Awards/Leaders */}
            {!isFirstRun && (
              <div className="flex md:hidden items-center justify-between w-full gap-1">
                <div className="flex items-center gap-1">
                  <LobbyDockButton
                    icon={<CarFront className="w-4 h-4 text-amber-300" />}
                    label="Garage"
                    compact
                    isNew={!save.seen.garage}
                    onClick={() => {
                      onFeedback?.();
                      onMarkSeen?.('garage');
                      onOpenGarage();
                    }}
                  />
                  <LobbyDockButton
                    icon={<Palette className="w-4 h-4 text-cyan-300" />}
                    label="Shop"
                    compact
                    isNew={!save.seen.shop}
                    onClick={() => {
                      onFeedback?.();
                      onMarkSeen?.('shop');
                      setShopOpen(true);
                    }}
                  />
                </div>

                <div className="flex items-center gap-1">
                  <LobbyDockButton
                    icon={<Target className="w-4 h-4 text-emerald-300" />}
                    label="Missions"
                    compact
                    isNew={!save.seen.missions}
                    readyDot={hasReadyMission}
                    onClick={() => {
                      onFeedback?.();
                      onMarkSeen?.('missions');
                      setMissionsOpen(true);
                    }}
                  />
                  <LobbyDockButton
                    icon={<Trophy className="w-4 h-4 text-amber-300" />}
                    label="Awards"
                    compact
                    onClick={() => {
                      onFeedback?.();
                      onMarkSeen?.('awards');
                      onOpenAwards();
                    }}
                  />
                  <LobbyDockButton
                    icon={<Award className="w-4 h-4 text-violet-300" />}
                    label="Ranks"
                    compact
                    isNew={!save.seen.leaderboard}
                    onClick={() => {
                      onFeedback?.();
                      onMarkSeen?.('leaderboard');
                      setLeaderboardOpen(true);
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </footer>
        </div>
      </div>

      <ShopModal
        open={shopOpen}
        coins={save.coins}
        selectedCar={save.car}
        selectedColor={save.color}
        unlockedColors={save.unlockedColors}
        onSelectCar={idx => {
          onFeedback?.();
          onSelectCar?.(idx);
        }}
        onSelectColor={idx => {
          onFeedback?.();
          onSelectColor?.(idx);
        }}
        onBuyColor={onBuyColor}
        onClose={() => {
          onFeedback?.();
          setShopOpen(false);
        }}
      />

      <LeaderboardModal
        open={leaderboardOpen}
        topRuns={save.topRuns}
        bestScore={save.best}
        onClose={() => {
          onFeedback?.();
          setLeaderboardOpen(false);
        }}
      />

      <SettingsSheet
        open={settingsOpen}
        muted={save.muted}
        volume={save.volume}
        difficulty={save.diff}
        vibration={save.vibration}
        onToggleMute={onToggleMute}
        onChangeVolume={onChangeVolume}
        onSelectDifficulty={d => {
          onFeedback?.();
          onSelectDifficulty(d);
        }}
        onToggleVibration={() => {
          onFeedback?.();
          onToggleVibration?.();
        }}
        onResetProgress={() => {
          onFeedback?.();
          onResetProgress?.();
        }}
        onClose={() => {
          onFeedback?.();
          setSettingsOpen(false);
        }}
      />

      <DailyRewardModal
        open={dailyOpen}
        daily={save.daily}
        onClaim={() => {
          onFeedback?.();
          return onClaimDaily ? onClaimDaily() : 0;
        }}
        onClose={() => {
          onFeedback?.();
          setDailyOpen(false);
        }}
      />

      <MissionsModal
        open={missionsOpen}
        missions={save.missions}
        onClaimMission={id => {
          onFeedback?.();
          onClaimMission?.(id);
        }}
        onClose={() => {
          onFeedback?.();
          setMissionsOpen(false);
        }}
      />

      <CountdownOverlay
        stepText={launchPhase === 'countdown' ? COUNTDOWN_STEPS[countdownIdx] ?? null : null}
        onSkip={finishLaunch}
      />
    </>
  );
};

interface LobbyDockButtonProps {
  icon: React.ReactNode;
  label: string;
  subBadge?: string;
  isNew?: boolean;
  readyDot?: boolean;
  compact?: boolean;
  onClick: () => void;
}

const LobbyDockButton: React.FC<LobbyDockButtonProps> = ({
  icon,
  label,
  subBadge,
  isNew,
  readyDot,
  compact = false,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`relative inline-flex flex-col items-center justify-center gap-0.5 rounded-2xl bg-slate-950/80 border border-white/15 hover:bg-slate-900 hover:border-amber-400/50 active:scale-95 text-slate-100 backdrop-blur-md shadow-lg transition-all focus-visible:outline-2 focus-visible:outline-amber-400 ${
      compact ? 'min-w-[54px] min-h-[48px] px-1.5 py-1.5' : 'min-w-[68px] min-h-[54px] px-3 py-2'
    }`}
  >
    {icon}
    <span className="text-[10px] sm:text-[11px] font-bold leading-none whitespace-nowrap">
      {label}
    </span>
    {subBadge && (
      <span className="text-[9px] font-extrabold text-amber-300 leading-none tabular-nums">
        {subBadge}
      </span>
    )}
    {readyDot ? (
      <span
        aria-hidden="true"
        className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 border-2 border-slate-950"
      />
    ) : isNew ? (
      <span className="absolute -top-1.5 -right-1 px-1 py-0.5 rounded bg-rose-500 text-[8px] font-black uppercase leading-none text-white shadow">
        NEW
      </span>
    ) : null}
  </button>
);
