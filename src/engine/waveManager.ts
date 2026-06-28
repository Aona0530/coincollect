import { world, type EnemyType } from './world';
import { spawnEnemy } from './spawner';
import { useGameStore } from '../store/gameStore';
import stageData from '../data/stage_01.json';

/**
 * Wave進行の状態機械。stage_01.json を読み、各Waveの敵を時間差で出現させ、
 * 全滅したらインターバル → 次Wave。最終Wave(ボス)全滅でステージクリア。
 *
 *   spawning → fighting → interval → spawning → ... → done(clear)
 */

type StageGroup = { type: string; count: number; hp: number; coin: [number, number] };
type StageWave = { wave: number; spawnInterval: number; groups: StageGroup[] };
type StageData = { intervalSec: number; baseHP: number; totalWaves: number; waves: StageWave[] };

const stage = stageData as StageData;

type WaveState = 'spawning' | 'fighting' | 'interval' | 'done';

/** 出現待ちの敵1体分。 */
interface PendingSpawn {
  type: EnemyType;
  hp: number;
  coin: [number, number];
}

let waveState: WaveState = 'spawning';
let waveIndex = 0; // 0始まり（waveIndex 0 = Wave 1）
let spawnQueue: PendingSpawn[] = [];
let spawnTimer = 0;
let spawnInterval = 0.6;
let intervalTimer = 0;

/** Waveデータから出現キューを構築する（グループ順に敵を並べる）。 */
function buildQueue(wave: StageWave): PendingSpawn[] {
  const q: PendingSpawn[] = [];
  for (const g of wave.groups) {
    for (let i = 0; i < g.count; i++) {
      q.push({ type: g.type as EnemyType, hp: g.hp, coin: g.coin });
    }
  }
  return q;
}

/** 指定インデックスのWaveを開始する。 */
function startWave(index: number) {
  const wave = stage.waves[index];
  waveIndex = index;
  spawnQueue = buildQueue(wave);
  spawnInterval = wave.spawnInterval;
  spawnTimer = 0;
  waveState = 'spawning';
  const store = useGameStore.getState();
  store.setCurrentWave(wave.wave);
  store.setPhase('playing');
}

/** ステージ最初から（やり直し含む）。 */
export function resetWaves() {
  startWave(0);
}

export function updateWaves(dt: number) {
  const store = useGameStore.getState();

  switch (waveState) {
    case 'spawning': {
      spawnTimer -= dt;
      while (spawnTimer <= 0 && spawnQueue.length > 0) {
        const s = spawnQueue.shift()!;
        spawnEnemy(s.type, s.hp, s.coin);
        spawnTimer += spawnInterval;
      }
      if (spawnQueue.length === 0) waveState = 'fighting';
      break;
    }

    case 'fighting': {
      if (world.enemies.length === 0) {
        // このWaveを制圧
        if (waveIndex >= stage.totalWaves - 1) {
          // 最終Wave（ボス）撃破 → クリア
          store.setPhase('clear');
          waveState = 'done';
        } else {
          // インターバルへ
          intervalTimer = stage.intervalSec;
          store.setIntervalRemaining(stage.intervalSec);
          store.setPhase('interval');
          waveState = 'interval';
        }
      }
      break;
    }

    case 'interval': {
      intervalTimer -= dt;
      store.setIntervalRemaining(Math.max(0, Math.ceil(intervalTimer)));
      if (intervalTimer <= 0) {
        startWave(waveIndex + 1);
      }
      break;
    }

    case 'done':
      break;
  }
}
