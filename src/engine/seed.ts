import { world, nextId } from './world';
import { resetWaves } from './waveManager';
import { resetInteraction, archerSpot, spearmanSpot, captainSpot } from './interaction';
import { resetStats, stats } from './stats';
import { turretStatsWithUpgrade } from './upgradeActions';
import { useGameStore } from '../store/gameStore';
import { loadGame, clearSave, type SaveData } from '../persist/save';
import unitsData from '../data/units.json';
import slotDefs from '../data/slots.json';

type UnitStats = Record<string, { range: number; fireRate: number; damage: number }>;
const UNITS = unitsData as unknown as UnitStats;

/** 野営地の初期弓兵3体（無償）。 */
const STARTING_ARCHERS = 3;
const ARCHER_SPOTS: Array<[number, number]> = [
  [-1.2, 5.0],
  [0, 4.8],
  [1.2, 5.0],
];

function addArcherAt(pos: { x: number; z: number }) {
  const u = UNITS.archer;
  world.addArcher({
    id: nextId(),
    pos,
    range: u.range,
    fireRate: u.fireRate,
    damage: u.damage,
    cooldown: Math.random(),
    aimAngle: Math.PI,
  });
}

/** 新規スタート（完全リセット）。 */
export function seedWorld() {
  const store = useGameStore.getState();
  store.reset();
  world.clear();
  resetStats();
  store.initSlots(slotDefs);

  for (let i = 0; i < STARTING_ARCHERS; i++) {
    addArcherAt({ x: ARCHER_SPOTS[i][0], z: ARCHER_SPOTS[i][1] });
    store.addUnit('archer');
  }

  resetWaves();
  resetInteraction();
  world.commit();
}

/** セーブデータからストアとワールドを復元する（味方・タレットのみ。敵は出さない）。 */
function restoreFromSave(save: SaveData) {
  const store = useGameStore.getState();
  store.reset();
  world.clear();
  resetStats();

  store.hydrate({
    coins: save.coins,
    totalCoinsEarned: save.totalCoinsEarned,
    baseHP: save.baseHP,
    maxBaseHP: save.maxBaseHP,
    baseStage: save.baseStage,
    currentWave: save.currentWave,
    phase: save.phase as never,
    units: save.units,
    slots: save.slots as never,
    upgrades: save.upgrades,
  });
  stats.kills = save.kills;
  stats.elapsed = save.elapsedSec;

  // 味方ユニットを人数ぶん再配置
  for (let i = 0; i < save.units.archer; i++) addArcherAt(archerSpot(i));
  for (let i = 0; i < save.units.spearman; i++) {
    const u = UNITS.spearman;
    world.addSpearman({ id: nextId(), pos: spearmanSpot(i), range: u.range, fireRate: u.fireRate, damage: u.damage, cooldown: 0, aimAngle: Math.PI });
  }
  for (let i = 0; i < save.units.captain; i++) {
    const u = UNITS.captain;
    world.addCaptain({ id: nextId(), pos: captainSpot(i), range: u.range, fireRate: u.fireRate, damage: u.damage, cooldown: Math.random(), aimAngle: Math.PI });
  }

  // 設置済みタレットを復元（アップグレード反映）
  for (const def of slotDefs as Array<{ slotId: string; pos: number[] }>) {
    const slot = save.slots[def.slotId];
    if (slot?.status === 'placed' && slot.turretType && slot.upgrade) {
      const st = turretStatsWithUpgrade(slot.turretType, slot.upgrade);
      world.addTurret({
        id: nextId(),
        slotId: def.slotId,
        turretType: slot.turretType,
        pos: { x: def.pos[0], z: def.pos[1] },
        range: st.range,
        fireRate: st.fireRate,
        damage: st.damage,
        cooldown: 0,
        aimAngle: Math.PI,
      });
    }
  }

  resetInteraction();
  world.commit();
}

/** アプリ起動時：セーブがあれば復元、無ければ新規スタート。 */
export function loadOrSeed() {
  const save = loadGame();
  if (save) {
    restoreFromSave(save);
  } else {
    seedWorld();
  }
}

/** 「やり直す / もう一度」：セーブを消して新規スタート。 */
export function restartGame() {
  clearSave();
  seedWorld();
}
