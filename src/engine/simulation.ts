import { world, nextId, type Enemy, type Shooter } from './world';
import { FIELD } from './field';
import { useGameStore } from '../store/gameStore';
import { archerFireRateMul, archerDamageMul, turretRangeMul } from './buffs';
import { stats } from './stats';

interface ShooterMult {
  fireRateMul?: number;
  damageMul?: number;
  rangeMul?: number;
}

const HIT_RADIUS = 0.45; // 弾が敵に命中したとみなす距離
const PROJECTILE_SPEED = 14;
const PROJECTILE_LIFE = 2.5;
const PLAYER_SPEED = 5.5;

function dist2(ax: number, az: number, bx: number, bz: number) {
  const dx = ax - bx;
  const dz = az - bz;
  return dx * dx + dz * dz;
}

/** 射程内（範囲倍率込み）の最も近い敵を返す（いなければ null）。 */
function nearestEnemyInRange(s: Shooter, range: number): Enemy | null {
  let target: Enemy | null = null;
  let best = range * range;
  for (const e of world.enemies) {
    if (e.dead) continue;
    const d = dist2(s.pos.x, s.pos.z, e.pos.x, e.pos.z);
    if (d <= best) {
      best = d;
      target = e;
    }
  }
  return target;
}

/** 敵を撃破：コインを落として消去（拠点ダメージは無い）。 */
function killEnemy(e: Enemy) {
  if (e.dead) return;
  e.dead = true;
  stats.kills++;
  world.markEnemiesDirty();
  world.addCoin({
    id: nextId(),
    pos: { x: e.pos.x, z: e.pos.z },
    value: e.coinValue,
    age: 0,
    dead: false,
  });
}

/** 敵移動：拠点(+Z方向)へ前進。到達したら拠点にダメージを与えて消える。 */
function updateEnemies(dt: number) {
  const damageBase = useGameStore.getState().damageBase;
  for (const e of world.enemies) {
    if (e.dead) continue;
    e.pos.z += e.speed * dt;
    if (e.pos.z >= FIELD.baseContactZ) {
      damageBase(e.contactDmg);
      e.dead = true;
      world.markEnemiesDirty();
    }
  }
}

/** 遠距離シューター（弓兵・タレット）：最近敵を狙い、矢を発射。倍率(mult)を適用。 */
function updateShooters(shooters: Shooter[], dt: number, mult: ShooterMult = {}) {
  const fireRateMul = mult.fireRateMul ?? 1;
  const damageMul = mult.damageMul ?? 1;
  const rangeMul = mult.rangeMul ?? 1;
  for (const s of shooters) {
    s.cooldown -= dt;
    const target = nearestEnemyInRange(s, s.range * rangeMul);
    if (!target) continue;
    s.aimAngle = Math.atan2(target.pos.x - s.pos.x, target.pos.z - s.pos.z);
    if (s.cooldown <= 0) {
      s.cooldown = 1 / (s.fireRate * fireRateMul);
      const dx = target.pos.x - s.pos.x;
      const dz = target.pos.z - s.pos.z;
      const len = Math.hypot(dx, dz) || 1;
      world.addProjectile({
        id: nextId(),
        pos: { x: s.pos.x, z: s.pos.z },
        dir: { x: dx / len, z: dz / len },
        speed: PROJECTILE_SPEED,
        damage: s.damage * damageMul,
        targetId: target.id,
        life: PROJECTILE_LIFE,
        dead: false,
      });
    }
  }
}

/** 近接シューター（槍兵）：射程内の最近敵に即時ダメージ（弾なし）。 */
function updateMelee(shooters: Shooter[], dt: number) {
  for (const s of shooters) {
    s.cooldown -= dt;
    const target = nearestEnemyInRange(s, s.range);
    if (!target) continue;
    s.aimAngle = Math.atan2(target.pos.x - s.pos.x, target.pos.z - s.pos.z);
    if (s.cooldown <= 0) {
      s.cooldown = 1 / s.fireRate;
      target.hp -= s.damage;
      if (target.hp <= 0) killEnemy(target);
    }
  }
}

/** 弾の移動・追尾・命中判定。 */
function updateProjectiles(dt: number) {
  for (const p of world.projectiles) {
    if (p.dead) continue;
    p.life -= dt;
    if (p.life <= 0) {
      p.dead = true;
      world.markProjectilesDirty();
      continue;
    }

    const target = world.enemies.find((e) => e.id === p.targetId && !e.dead);
    if (target) {
      const dx = target.pos.x - p.pos.x;
      const dz = target.pos.z - p.pos.z;
      const len = Math.hypot(dx, dz) || 1;
      p.dir.x = dx / len;
      p.dir.z = dz / len;
    }

    p.pos.x += p.dir.x * p.speed * dt;
    p.pos.z += p.dir.z * p.speed * dt;

    const hit =
      target && dist2(p.pos.x, p.pos.z, target.pos.x, target.pos.z) <= HIT_RADIUS * HIT_RADIUS
        ? target
        : null;
    if (hit) {
      hit.hp -= p.damage;
      p.dead = true;
      world.markProjectilesDirty();
      if (hit.hp <= 0) killEnemy(hit);
    }
  }
}

/** コイン：集約点へ吸引し、十分近づいたら回収（coins加算）して消去。 */
function updateCoins(dt: number) {
  const addCoin = useGameStore.getState().addCoin;
  const { collectPoint, collectRadius } = FIELD;
  const magnetSpeed = 8;
  for (const c of world.coins) {
    if (c.dead) continue;
    c.age += dt;
    const dx = collectPoint.x - c.pos.x;
    const dz = collectPoint.z - c.pos.z;
    const len = Math.hypot(dx, dz) || 1;
    c.pos.x += (dx / len) * magnetSpeed * dt;
    c.pos.z += (dz / len) * magnetSpeed * dt;
    if (len <= collectRadius) {
      addCoin(c.value);
      c.dead = true;
      world.markCoinsDirty();
    }
  }
}

/** プレイヤー（青棒人間）：target へ向かって移動。 */
function updatePlayer(dt: number) {
  const p = world.player;
  const dx = p.target.x - p.pos.x;
  const dz = p.target.z - p.pos.z;
  const len = Math.hypot(dx, dz);
  if (len < 0.05) return;
  const step = Math.min(len, PLAYER_SPEED * dt);
  p.pos.x += (dx / len) * step;
  p.pos.z += (dz / len) * step;
}

/** 1固定ステップの全システム更新。 */
export function stepWorld(dt: number) {
  updatePlayer(dt);
  updateEnemies(dt);
  updateShooters([world.player], dt); // 操作キャラも自動射撃
  const archerMult = { fireRateMul: archerFireRateMul(), damageMul: archerDamageMul() };
  updateShooters(world.archers, dt, archerMult);
  updateShooters(world.captains, dt, archerMult);
  updateShooters(world.turrets, dt, { rangeMul: turretRangeMul() });
  updateMelee(world.spearmen, dt);
  updateProjectiles(dt);
  updateCoins(dt);
}
