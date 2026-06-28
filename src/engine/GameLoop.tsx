import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { world } from './world';
import { stepWorld } from './simulation';
import { updateWaves } from './waveManager';
import { updateInteraction } from './interaction';
import { updateGrowth } from './growth';
import { stats } from './stats';
import { loadOrSeed } from './seed';
import { saveGame } from '../persist/save';
import { useGameStore, type Phase } from '../store/gameStore';

const STEP = 1 / 60; // 固定タイムステップ
const MAX_FRAME = 0.25; // スパイク時の上限（スローダウン優先）

/**
 * 固定タイムステップでワールドを更新する駆動コンポーネント（描画はしない）。
 * 勝敗（gameover/clear）に遷移した瞬間に一度だけセーブする。
 */
export function GameLoop() {
  const acc = useRef(0);
  const prevPhase = useRef<Phase>('playing');

  useEffect(() => {
    loadOrSeed();
    prevPhase.current = useGameStore.getState().phase;
  }, []);

  useFrame((_, delta) => {
    const phase = useGameStore.getState().phase;

    // 勝敗に入った瞬間に一度だけセーブ
    if (phase !== prevPhase.current) {
      if (phase === 'gameover' || phase === 'clear') {
        saveGame(new Date().toISOString());
      }
      prevPhase.current = phase;
    }

    if (phase === 'gameover' || phase === 'clear') return;

    acc.current += Math.min(delta, MAX_FRAME);
    while (acc.current >= STEP) {
      updateWaves(STEP);
      updateInteraction(STEP);
      updateGrowth();
      stepWorld(STEP);
      stats.elapsed += STEP;
      acc.current -= STEP;
    }
    world.commit(); // 構造変化の通知は1フレーム1回
  });

  return null;
}
