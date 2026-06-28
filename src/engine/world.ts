/**
 * World: 毎フレーム更新されるエンティティの置き場（React非依存）。
 *
 * 設計方針:
 *  - 敵/弾/コインの「座標」は entity.pos を直接ミューテートして更新する
 *    （Zustandに入れると再レンダリング爆発を起こすため）。
 *  - 「構造変化（追加・削除）」が起きたときだけ配列の参照を作り直し、
 *    subscribe しているビュー層に notify する。
 *  - ビュー層は useSyncExternalStore で配列を購読し、要素の追加・削除時のみ
 *    React再レンダ。各要素の位置は useFrame で entity.pos を読んで更新する。
 */

export interface Vec2 {
  x: number;
  z: number;
}

export type EnemyType = 'minion' | 'shield' | 'rush' | 'boss';

export interface Enemy {
  id: number;
  type: EnemyType;
  pos: Vec2;
  hp: number;
  maxHp: number;
  speed: number; // units/sec
  coinValue: number; // 撃破時に落とすコイン
  contactDmg: number; // 拠点接触ダメージ
  radius: number; // 見た目スケール兼当たり判定半径
  dead: boolean;
}

/** 射撃/攻撃する味方の共通形（弓兵・タレット・槍兵）。 */
export interface Shooter {
  pos: Vec2;
  range: number;
  fireRate: number; // attacks/sec
  damage: number;
  cooldown: number; // 次の攻撃までの残り秒
  aimAngle: number; // 向いている方向（描画用, ラジアン）
}

export interface Archer extends Shooter {
  id: number;
}

export interface Turret extends Shooter {
  id: number;
  slotId: string;
  turretType: string;
}

export interface Spearman extends Shooter {
  id: number;
}

export interface Captain extends Shooter {
  id: number;
}

export interface Projectile {
  id: number;
  pos: Vec2;
  dir: Vec2; // 正規化済み進行方向
  speed: number;
  damage: number;
  targetId: number; // 追尾対象の敵id（-1で対象消失）
  life: number; // 残り生存秒
  dead: boolean;
}

export interface Coin {
  id: number;
  pos: Vec2;
  value: number;
  age: number; // 出現からの経過秒（ポップ演出用）
  dead: boolean;
}

export interface Player extends Shooter {
  target: Vec2;
}

/** プレイヤー（操作キャラ）の初期性能。移動しつつ自動で矢を撃つ。 */
function makePlayer(): Player {
  return {
    pos: { x: 0, z: 4 },
    target: { x: 0, z: 4 },
    range: 7,
    fireRate: 1.5,
    damage: 8,
    cooldown: 0,
    aimAngle: Math.PI,
  };
}

let _idSeq = 1;
export const nextId = () => _idSeq++;

type Listener = () => void;

class World {
  enemies: Enemy[] = [];
  archers: Archer[] = [];
  turrets: Turret[] = [];
  spearmen: Spearman[] = [];
  captains: Captain[] = [];
  projectiles: Projectile[] = [];
  coins: Coin[] = [];
  player: Player = makePlayer();

  private dirtyE = false;
  private dirtyA = false;
  private dirtyT = false;
  private dirtyS = false;
  private dirtyK = false;
  private dirtyP = false;
  private dirtyC = false;
  private listeners = new Set<Listener>();

  subscribe = (l: Listener): (() => void) => {
    this.listeners.add(l);
    return () => {
      this.listeners.delete(l);
    };
  };

  private notify() {
    this.listeners.forEach((l) => l());
  }

  addEnemy(e: Enemy) {
    this.enemies.push(e);
    this.dirtyE = true;
  }
  addArcher(a: Archer) {
    this.archers.push(a);
    this.dirtyA = true;
  }
  addTurret(t: Turret) {
    this.turrets.push(t);
    this.dirtyT = true;
  }
  addSpearman(s: Spearman) {
    this.spearmen.push(s);
    this.dirtyS = true;
  }
  addCaptain(c: Captain) {
    this.captains.push(c);
    this.dirtyK = true;
  }
  addProjectile(p: Projectile) {
    this.projectiles.push(p);
    this.dirtyP = true;
  }
  addCoin(c: Coin) {
    this.coins.push(c);
    this.dirtyC = true;
  }

  markEnemiesDirty() {
    this.dirtyE = true;
  }
  markProjectilesDirty() {
    this.dirtyP = true;
  }
  markCoinsDirty() {
    this.dirtyC = true;
  }

  /** 1フレーム分のステップが終わったあとに呼ぶ。死亡要素を除去し、変化があれば1回だけ通知。 */
  commit() {
    let any = false;
    if (this.dirtyE) {
      this.enemies = this.enemies.filter((e) => !e.dead);
      this.dirtyE = false;
      any = true;
    }
    if (this.dirtyA) {
      this.archers = this.archers.slice();
      this.dirtyA = false;
      any = true;
    }
    if (this.dirtyT) {
      this.turrets = this.turrets.slice();
      this.dirtyT = false;
      any = true;
    }
    if (this.dirtyS) {
      this.spearmen = this.spearmen.slice();
      this.dirtyS = false;
      any = true;
    }
    if (this.dirtyK) {
      this.captains = this.captains.slice();
      this.dirtyK = false;
      any = true;
    }
    if (this.dirtyP) {
      this.projectiles = this.projectiles.filter((p) => !p.dead);
      this.dirtyP = false;
      any = true;
    }
    if (this.dirtyC) {
      this.coins = this.coins.filter((c) => !c.dead);
      this.dirtyC = false;
      any = true;
    }
    if (any) this.notify();
  }

  /** 完全リセット（ゲームオーバー/クリア時のやり直し用）。 */
  clear() {
    this.enemies = [];
    this.archers = [];
    this.turrets = [];
    this.spearmen = [];
    this.captains = [];
    this.projectiles = [];
    this.coins = [];
    this.player = makePlayer();
    this.dirtyE = this.dirtyA = this.dirtyT = this.dirtyS = this.dirtyK = this.dirtyP = this.dirtyC = true;
    this.commit();
  }
}

export const world = new World();
