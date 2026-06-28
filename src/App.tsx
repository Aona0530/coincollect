import { GameCanvas } from './scene/GameCanvas';
import { HUD } from './ui/HUD';
import { IntervalTimer } from './ui/IntervalTimer';
import { ToastLayer } from './ui/ToastLayer';
import { ZoneLabels } from './ui/ZoneLabels';
import { TurretUpgradePanel } from './ui/TurretUpgradePanel';
import { UpgradePanel } from './ui/UpgradePanel';
import { StatusPanel } from './ui/StatusPanel';
import { GameOverOverlay } from './ui/GameOverOverlay';
import { StageClearOverlay } from './ui/StageClearOverlay';

export function App() {
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <GameCanvas />
      <ZoneLabels />
      <HUD />
      <StatusPanel />
      <IntervalTimer />
      <ToastLayer />
      <TurretUpgradePanel />
      <UpgradePanel />
      <GameOverOverlay />
      <StageClearOverlay />
    </div>
  );
}
