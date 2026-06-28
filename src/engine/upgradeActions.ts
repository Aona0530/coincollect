import { world } from './world';
import { useGameStore } from '../store/gameStore';
import { nextCost } from './cost';
import upgradesData from '../data/upgrades.json';
import turretsData from '../data/turrets.json';

const TURRETS_BASE = turretsData as Record<
  string,
  { fireRate: number; damage: number; range: number }
>;

/**
 * 設置済みタレットのアップグレード と グローバル強化の購入アクション。
 * UI（TurretUpgradePanel / UpgradePanel）から呼ばれる。
 */

type UpgradeKind = 'speed' | 'damage' | 'range';

// タレットアップグレードの基本コストと倍率（Lvごとに 1.6 倍）
const TURRET_UPGRADE: Record<UpgradeKind, { base: number; effect: number }> = {
  speed: { base: 50, effect: 1.25 }, // 攻撃間隔-20% ≒ fireRate×1.25
  damage: { base: 60, effect: 1.3 }, // ダメージ +30%
  range: { base: 40, effect: 1.25 }, // 射程 +25%
};
const TURRET_UPGRADE_MUL = 1.6;

export function turretUpgradeCost(kind: UpgradeKind, level: number): number {
  return nextCost(TURRET_UPGRADE[kind].base, TURRET_UPGRADE_MUL, level);
}

/** ベース性能 + アップグレードレベルから、タレットの実効性能を算出（セーブ復元用）。 */
export function turretStatsWithUpgrade(
  turretType: string,
  upgrade: { speed: number; damage: number; range: number },
): { fireRate: number; damage: number; range: number } {
  const base = TURRETS_BASE[turretType];
  return {
    fireRate: base.fireRate * Math.pow(TURRET_UPGRADE.speed.effect, upgrade.speed),
    damage: base.damage * Math.pow(TURRET_UPGRADE.damage.effect, upgrade.damage),
    range: base.range * Math.pow(TURRET_UPGRADE.range.effect, upgrade.range),
  };
}

/** 指定スロットのタレットを1段階アップグレード。成功で true。 */
export function upgradeTurret(slotId: string, kind: UpgradeKind): boolean {
  const store = useGameStore.getState();
  const slot = store.slots[slotId];
  if (!slot || slot.status !== 'placed' || !slot.upgrade) return false;

  const level = slot.upgrade[kind];
  const cost = turretUpgradeCost(kind, level);
  if (!store.spendCoin(cost)) return false;

  const turret = world.turrets.find((t) => t.slotId === slotId);
  if (turret) {
    const eff = TURRET_UPGRADE[kind].effect;
    if (kind === 'speed') turret.fireRate *= eff;
    else if (kind === 'damage') turret.damage *= eff;
    else if (kind === 'range') turret.range *= eff;
  }
  store.incSlotUpgrade(slotId, kind);
  return true;
}

type UpgradeDef = { id: string; name: string; baseCost: number; costMul: number; icon: string };
const UPGRADES = upgradesData as UpgradeDef[];

export function globalUpgradeCost(id: string): number {
  const def = UPGRADES.find((u) => u.id === id);
  if (!def) return Infinity;
  const level = useGameStore.getState().upgrades[id] ?? 0;
  return nextCost(def.baseCost, def.costMul, level);
}

/** グローバル強化を1段階購入。成功で true。効果は buffs/combat が level から自動算出。 */
export function buyGlobalUpgrade(id: string): boolean {
  const store = useGameStore.getState();
  const cost = globalUpgradeCost(id);
  if (!store.spendCoin(cost)) return false;
  store.incUpgrade(id);
  if (id === 'base_hp') store.addMaxHP(500);
  return true;
}
