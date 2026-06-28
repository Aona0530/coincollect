import { world, nextId, type EnemyType } from './world';
import { FIELD } from './field';

/**
 * 敵の生成。タイプ固有の静的属性（速度・接触ダメージ・サイズ）は ENEMY_DEF、
 * HPとコイン量は Wave データ側で上書きする（同じ minion でも Wave で硬さが変わるため）。
 */

const ENEMY_DEF: Record<
  EnemyType,
  { speed: number; contactDmg: number; radius: number }
> = {
  minion: { speed: 1.2, contactDmg: 5, radius: 0.9 },
  shield: { speed: 0.8, contactDmg: 20, radius: 1.1 },
  rush: { speed: 2.6, contactDmg: 3, radius: 0.75 },
  boss: { speed: 0.6, contactDmg: 50, radius: 2.2 },
};

export function spawnEnemy(type: EnemyType, hp: number, coinRange: [number, number]) {
  const def = ENEMY_DEF[type];
  const x = FIELD.spawnXMin + Math.random() * (FIELD.spawnXMax - FIELD.spawnXMin);
  const coinValue =
    coinRange[0] + Math.floor(Math.random() * (coinRange[1] - coinRange[0] + 1));
  world.addEnemy({
    id: nextId(),
    type,
    pos: { x, z: FIELD.spawnZ },
    hp,
    maxHp: hp,
    speed: def.speed,
    coinValue,
    contactDmg: def.contactDmg,
    radius: def.radius,
    dead: false,
  });
}
