import { useGameStore } from '../store/gameStore';
import slotDefs from '../data/slots.json';

/**
 * 拠点成長：累計コイン(totalCoinsEarned)に応じて baseStage を 1→5 に自動更新し、
 * 新フェーズのスロットを解放する。補充ゾーンは unlockPhase を動的参照するため自動解放。
 */

// index = stage-1 の解放しきい値（累計コイン）
const STAGE_THRESHOLDS = [0, 500, 5000, 50000, 500000];

export function stageForTotal(total: number): number {
  let stage = 1;
  for (let i = 0; i < STAGE_THRESHOLDS.length; i++) {
    if (total >= STAGE_THRESHOLDS[i]) stage = i + 1;
  }
  return stage;
}

/** 次フェーズ解放までの累計コインしきい値（最終段階なら null）。 */
export function nextThreshold(stage: number): number | null {
  return stage < STAGE_THRESHOLDS.length ? STAGE_THRESHOLDS[stage] : null;
}

export function updateGrowth() {
  const store = useGameStore.getState();
  const target = stageForTotal(store.totalCoinsEarned);
  if (target > store.baseStage) {
    store.setBaseStage(target);
    store.unlockSlots(slotDefs);
  }
}
