import { useRef } from 'react';
import { AwardsModal } from './components/AwardsModal';
import { GameHud } from './components/GameHud';
import { GameOverModal } from './components/GameOverModal';
import { GarageModal } from './components/GarageModal';
import { LoadingScreen } from './components/LoadingScreen';
import { MainMenu } from './components/MainMenu';
import { PauseOverlay } from './components/PauseOverlay';
import { PLAYER_CARS } from './data/gameConfig';
import { useRaceEngine } from './engine/useRaceEngine';

export function App() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const objectContainerRef = useRef<HTMLDivElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const playerRef = useRef<HTMLImageElement | null>(null);

  const {
    hud,
    save,
    garageOpen,
    setGarageOpen,
    awardsOpen,
    setAwardsOpen,
    setExternalModalOpen,
    steerActive,
    actions,
  } = useRaceEngine({
    stageRef,
    bgCanvasRef,
    objectContainerRef,
    fxCanvasRef,
    playerRef,
  });

  const activeCar = PLAYER_CARS[save.car] || PLAYER_CARS[0];

  return (
    <main className="relative w-screen h-dvh overflow-hidden bg-[#090c12]">
      {/* GAME STAGE */}
      <div ref={stageRef} id="gameContainer" className="fixed inset-0 overflow-hidden bg-[#090c12]">
        <canvas ref={bgCanvasRef} className="absolute inset-0 w-full h-full block" />
        <div ref={objectContainerRef} className="absolute top-0 bottom-0 overflow-hidden">
          <img
            ref={playerRef}
            src={activeCar.src}
            alt={activeCar.name}
            draggable={false}
            className="obj z-[4] invisible"
            style={{ width: `calc(var(--W) * ${activeCar.wScale})`, height: 'auto' }}
          />
          <canvas
            ref={fxCanvasRef}
            className="absolute inset-0 w-full h-full z-[6] pointer-events-none"
          />
        </div>
      </div>

      {/* COCKPIT HUD & TOUCH CONTROLS */}
      <GameHud
        hud={hud}
        muted={save.muted}
        volume={save.volume}
        steerActive={steerActive}
        onToggleMute={actions.toggleMute}
        onChangeVolume={actions.setVolume}
        onTogglePause={() => (hud.paused ? actions.resumeGame() : actions.pauseGame())}
        onSteerLeft={actions.setSteerLeft}
        onSteerRight={actions.setSteerRight}
      />

      {/* MAIN MENU */}
      <MainMenu
        visible={hud.state === 'menu'}
        save={save}
        onStart={() => {
          actions.playClick();
          actions.startGame();
        }}
        onSelectDifficulty={actions.setDifficulty}
        onOpenGarage={() => {
          actions.playClick();
          setGarageOpen(true);
        }}
        onOpenAwards={() => {
          actions.playClick();
          setAwardsOpen(true);
        }}
        onToggleMute={actions.toggleMute}
        onChangeVolume={actions.setVolume}
        onSelectCar={actions.setCar}
        onSelectColor={actions.setColor}
        onBuyColor={actions.buyColor}
        onToggleVibration={actions.toggleVibration}
        onResetProgress={actions.resetProgress}
        onClaimDaily={actions.claimDailyReward}
        onClaimMission={actions.claimMission}
        onModalOpenChange={setExternalModalOpen}
        onFeedback={() => {
          actions.playClick();
          actions.vibrateShort(10);
        }}
        onLaunchShake={actions.triggerLaunchShake}
        onIdleRev={actions.playRev}
        onMarkSeen={actions.markSeen}
        externalModalOpen={garageOpen || awardsOpen}
      />

      {/* PAUSE OVERLAY */}
      <PauseOverlay
        visible={hud.state === 'playing' && hud.paused}
        onResume={actions.resumeGame}
        onQuit={actions.toMenu}
      />

      {/* GAME OVER MODAL */}
      <GameOverModal
        data={hud.state === 'gameOver' ? hud.gameOver : null}
        onPlayAgain={() => {
          actions.playClick();
          actions.startGame();
        }}
        onMenu={() => {
          actions.playClick();
          actions.toMenu();
        }}
      />

      {/* GARAGE & AWARDS MODALS */}
      <GarageModal
        open={garageOpen}
        selectedCar={save.car}
        selectedColor={save.color}
        unlockedColors={save.unlockedColors}
        coins={save.coins}
        onSelectCar={actions.setCar}
        onSelectColor={actions.setColor}
        onBuyColor={actions.buyColor}
        onClose={() => {
          actions.playClick();
          setGarageOpen(false);
        }}
      />

      <AwardsModal
        open={awardsOpen}
        unlocked={save.ach}
        onClose={() => {
          actions.playClick();
          setAwardsOpen(false);
        }}
      />

      {/* ASSET PRELOADER */}
      <LoadingScreen progress={hud.loadProgress} visible={hud.state === 'loading'} />
    </main>
  );
}

export default App;
