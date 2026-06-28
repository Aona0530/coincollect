import { useGameStore } from '../store/gameStore';

/**
 * グローバル強化（upgrades.json）と射手長(captain)バフから、戦闘に効く倍率を算出する。
 * combat（updateShooters）が毎フレーム参照する。
 */

/** 弓兵の攻撃速度倍率：射手長 +10%/体 × 強化 archer_speed +10%/Lv。 */
export function archerFireRateMul(): number {
  const s = useGameStore.getState();
  const captain = s.units.captain;
  const lvl = s.upgrades.archer_speed ?? 0;
  return (1 + 0.1 * captain) * (1 + 0.1 * lvl);
}

/** 弓兵のダメージ倍率：強化 archer_damage +10%/Lv。 */
export function archerDamageMul(): number {
  const lvl = useGameStore.getState().upgrades.archer_damage ?? 0;
  return 1 + 0.1 * lvl;
}

/** タレットの射程倍率：強化 turret_range +20%/Lv。 */
export function turretRangeMul(): number {
  const lvl = useGameStore.getState().upgrades.turret_range ?? 0;
  return 1 + 0.2 * lvl;
}
