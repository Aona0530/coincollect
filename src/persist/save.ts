import { useGameStore } from '../store/gameStore';
import { stats } from '../engine/stats';

/**
 * ローカル永続化（localStorage）。MVPではセーブはステージクリア時・ゲームオーバー時のみ。
 * 将来的に AsyncStorage（React Native）へ差し替える際は、この層だけ置き換える。
 */

const KEY = 'coincollect_save_v1';

export interface SaveData {
  coins: number;
  totalCoinsEarned: number;
  baseHP: number;
  maxBaseHP: number;
  baseStage: number;
  currentWave: number;
  phase: string;
  units: { archer: number; spearman: number; captain: number };
  slots: Record<string, { status: string; turretType?: string; upgrade?: { speed: number; damage: number; range: number } }>;
  upgrades: Record<string, number>;
  kills: number;
  elapsedSec: number;
  savedAt: string;
}

export function saveGame(savedAtISO: string) {
  const s = useGameStore.getState();
  const data: SaveData = {
    coins: s.coins,
    totalCoinsEarned: s.totalCoinsEarned,
    baseHP: s.baseHP,
    maxBaseHP: s.maxBaseHP,
    baseStage: s.baseStage,
    currentWave: s.currentWave,
    phase: s.phase,
    units: s.units,
    slots: s.slots,
    upgrades: s.upgrades,
    kills: stats.kills,
    elapsedSec: stats.elapsed,
    savedAt: savedAtISO,
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // 容量制限などは無視（MVP）
  }
}

export function loadGame(): SaveData | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SaveData;
  } catch {
    return null;
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // 無視
  }
}
