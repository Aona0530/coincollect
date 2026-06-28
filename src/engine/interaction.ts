import { world, nextId, type Vec2 } from './world';
import { useGameStore, type UnitCounts } from '../store/gameStore';
import { useToastStore } from '../ui/toastStore';
import { nextCost } from './cost';
import slotDefs from '../data/slots.json';
import zoneDefs from '../data/refillZones.json';
import turretsData from '../data/turrets.json';
import unitsData from '../data/units.json';

/**
 * プレイヤーの「重なり」によるインタラクション：
 *  - 設置スロットに重なる → コイン充足ならホールド(1.5s)でタレット設置
 *  - 補充ゾーンに重なる → コイン充足なら一定間隔でユニット追加
 *  - コイン不足なら「コイン不足」トーストを表示
 *
 * スロット/ゾーンの「重なり中・進捗」状態は *Runtime に毎フレーム書き込み、
 * 描画層（SlotLayer / RefillZoneLayer）が useFrame で読んでハイライトする。
 */

type TurretsData = Record<string, { name: string; cost: number; fireRate: number; damage: number; range: number }>;
type UnitsData = Record<string, { name: string; baseCost: number; costMul: number; range: number; fireRate: number; damage: number }>;

const TURRETS = turretsData as TurretsData;
// captain は range/fireRate/damage を持たない（支援ユニット）ため unknown 経由でキャスト
const UNITS = unitsData as unknown as UnitsData;

const SLOT_RADIUS = 1.25;
const ZONE_RADIUS = 1.25;
const HOLD_TIME = 1.5; // タレット設置のホールド秒数
const REFILL_INTERVAL = 0.6; // 補充ゾーン滞在中の追加間隔
const TOAST_COOLDOWN = 0.9;

export interface SlotRuntime {
  overlap: boolean;
  progress: number; // 0..1（ホールド進捗）
}
export interface ZoneRuntime {
  overlap: boolean;
}

export const slotRuntime: Record<string, SlotRuntime> = {};
export const zoneRuntime: Record<string, ZoneRuntime> = {};
const refillCooldown: Record<string, number> = {};

let toastTimer = 0;

function dist(a: Vec2, b: Vec2 | { x: number; z: number }) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

function toast(text: string) {
  if (toastTimer > 0) return;
  toastTimer = TOAST_COOLDOWN;
  useToastStore.getState().push(text);
}

/** 追加された弓兵の配置（拠点側の後列に並べる）。 */
export function archerSpot(index: number): Vec2 {
  const col = index % 7;
  const row = Math.floor(index / 7);
  return { x: (col - 3) * 0.8, z: 5.0 - row * 0.8 };
}

/** 追加された槍兵の配置（敵側の前列に並べる＝壁役）。 */
export function spearmanSpot(index: number): Vec2 {
  const col = index % 7;
  const row = Math.floor(index / 7);
  return { x: (col - 3) * 0.8, z: 2.6 + row * 0.8 };
}

/** 追加された射手長の配置（拠点後方に並べる）。 */
export function captainSpot(index: number): Vec2 {
  const col = index % 5;
  const row = Math.floor(index / 5);
  return { x: (col - 2) * 1.0, z: 6.0 + row * 0.8 };
}

function placeTurret(slotId: string, turretType: string, pos: [number, number]) {
  const t = TURRETS[turretType];
  world.addTurret({
    id: nextId(),
    slotId,
    turretType,
    pos: { x: pos[0], z: pos[1] },
    range: t.range,
    fireRate: t.fireRate,
    damage: t.damage,
    cooldown: 0,
    aimAngle: Math.PI,
  });
  useGameStore.getState().setSlotPlaced(slotId, turretType);
}

function addUnitEntity(unitId: keyof UnitCounts) {
  const store = useGameStore.getState();
  const u = UNITS[unitId];
  if (unitId === 'archer') {
    const spot = archerSpot(store.units.archer);
    world.addArcher({
      id: nextId(),
      pos: spot,
      range: u.range,
      fireRate: u.fireRate,
      damage: u.damage,
      cooldown: Math.random(),
      aimAngle: Math.PI,
    });
  } else if (unitId === 'spearman') {
    const spot = spearmanSpot(store.units.spearman);
    world.addSpearman({
      id: nextId(),
      pos: spot,
      range: u.range,
      fireRate: u.fireRate,
      damage: u.damage,
      cooldown: 0,
      aimAngle: Math.PI,
    });
  } else if (unitId === 'captain') {
    const spot = captainSpot(store.units.captain);
    world.addCaptain({
      id: nextId(),
      pos: spot,
      range: u.range,
      fireRate: u.fireRate,
      damage: u.damage,
      cooldown: Math.random(),
      aimAngle: Math.PI,
    });
    // 弓兵全体の攻撃速度バフは buffs.archerFireRateMul が store.units.captain を参照して自動適用
  }
  store.addUnit(unitId);
}

export function resetInteraction() {
  for (const k of Object.keys(slotRuntime)) delete slotRuntime[k];
  for (const k of Object.keys(zoneRuntime)) delete zoneRuntime[k];
  for (const k of Object.keys(refillCooldown)) delete refillCooldown[k];
  toastTimer = 0;
}

export function updateInteraction(dt: number) {
  if (toastTimer > 0) toastTimer -= dt;
  const store = useGameStore.getState();
  const player = world.player;

  // --- 設置スロット ---
  let placedOverlap: string | null = null;
  for (const def of slotDefs) {
    const rt = (slotRuntime[def.slotId] ??= { overlap: false, progress: 0 });
    const slot = store.slots[def.slotId];

    // 設置済みスロットに重なる → アップグレードUI対象にする
    if (slot && slot.status === 'placed') {
      const d = dist(player.pos, { x: def.pos[0], z: def.pos[1] });
      if (d <= SLOT_RADIUS) placedOverlap = def.slotId;
      rt.overlap = false;
      rt.progress = 0;
      continue;
    }

    if (!slot || slot.status !== 'empty') {
      rt.overlap = false;
      rt.progress = 0;
      continue;
    }
    const d = dist(player.pos, { x: def.pos[0], z: def.pos[1] });
    if (d <= SLOT_RADIUS) {
      rt.overlap = true;
      const cost = TURRETS[def.allowedTurret].cost;
      if (store.coins >= cost) {
        rt.progress += dt / HOLD_TIME;
        if (rt.progress >= 1) {
          if (store.spendCoin(cost)) {
            placeTurret(def.slotId, def.allowedTurret, def.pos as [number, number]);
          }
          rt.progress = 0;
        }
      } else {
        rt.progress = 0;
        toast(`コイン不足（${cost}）`);
      }
    } else {
      rt.overlap = false;
      rt.progress = 0;
    }
  }

  store.setActiveUpgradeSlot(placedOverlap);

  // --- 補充ゾーン ---
  for (const def of zoneDefs) {
    const rt = (zoneRuntime[def.zoneId] ??= { overlap: false });
    const cd = (refillCooldown[def.zoneId] ??= 0);
    refillCooldown[def.zoneId] = Math.max(0, cd - dt);

    const unlocked = def.unlockPhase <= store.baseStage;
    if (!unlocked) {
      rt.overlap = false;
      continue;
    }

    const d = dist(player.pos, { x: def.pos[0], z: def.pos[1] });
    if (d <= ZONE_RADIUS) {
      rt.overlap = true;
      if (refillCooldown[def.zoneId] <= 0) {
        const unitId = def.unitId as keyof UnitCounts;
        const u = UNITS[unitId];
        const cost = nextCost(u.baseCost, u.costMul, store.units[unitId]);
        if (store.coins >= cost) {
          if (store.spendCoin(cost)) {
            addUnitEntity(unitId);
            refillCooldown[def.zoneId] = REFILL_INTERVAL;
          }
        } else {
          toast(`コイン不足（${cost}）`);
          refillCooldown[def.zoneId] = TOAST_COOLDOWN;
        }
      }
    } else {
      rt.overlap = false;
    }
  }
}
