import { create } from 'zustand';

/**
 * UIに表示されるゲーム状態のみをZustandで持つ。
 * 敵・弾・コインの毎フレーム座標は engine 側の配列(ref)で管理し、ここには入れない
 * （再レンダリング爆発を避けるため）。
 */

export type Phase = 'playing' | 'interval' | 'gameover' | 'clear';

export type SlotStatus = 'locked' | 'empty' | 'placed';

export interface SlotState {
  status: SlotStatus;
  turretType?: string;
  upgrade?: { speed: number; damage: number; range: number };
}

export interface UnitCounts {
  archer: number;
  spearman: number;
  captain: number;
}

export interface GameState {
  // 経済
  coins: number;
  totalCoinsEarned: number;

  // 拠点
  baseHP: number;
  maxBaseHP: number;
  baseStage: number; // 1..5

  // 進行
  phase: Phase;
  currentWave: number;
  totalWaves: number;
  intervalRemaining: number;

  // ユニット数（座標は engine 側）
  units: UnitCounts;

  // スロット
  slots: Record<string, SlotState>;

  // 強化レベル
  upgrades: Record<string, number>;

  // 再重なり中の設置済みスロット（アップグレードUI表示用）
  activeUpgradeSlot: string | null;

  // --- actions ---
  addCoin: (amount: number) => void;
  spendCoin: (amount: number) => boolean;
  damageBase: (amount: number) => void;
  setPhase: (phase: Phase) => void;
  setCurrentWave: (n: number) => void;
  setIntervalRemaining: (sec: number) => void;
  initSlots: (defs: Array<{ slotId: string; unlockPhase: number }>) => void;
  setSlotPlaced: (slotId: string, turretType: string) => void;
  addUnit: (unitId: keyof UnitCounts) => void;
  setBaseStage: (stage: number) => void;
  unlockSlots: (defs: Array<{ slotId: string; unlockPhase: number }>) => void;
  setActiveUpgradeSlot: (slotId: string | null) => void;
  incSlotUpgrade: (slotId: string, kind: 'speed' | 'damage' | 'range') => void;
  incUpgrade: (id: string) => void;
  addMaxHP: (amount: number) => void;
  hydrate: (data: Partial<GameState>) => void;
  reset: () => void;
}

const INITIAL: Pick<
  GameState,
  | 'coins'
  | 'totalCoinsEarned'
  | 'baseHP'
  | 'maxBaseHP'
  | 'baseStage'
  | 'phase'
  | 'currentWave'
  | 'totalWaves'
  | 'intervalRemaining'
  | 'units'
  | 'slots'
  | 'upgrades'
  | 'activeUpgradeSlot'
> = {
  coins: 0,
  totalCoinsEarned: 0,
  baseHP: 200,
  maxBaseHP: 200,
  baseStage: 1,
  phase: 'playing',
  currentWave: 1,
  totalWaves: 5,
  intervalRemaining: 0,
  units: { archer: 0, spearman: 0, captain: 0 },
  slots: {},
  upgrades: {},
  activeUpgradeSlot: null,
};

export const useGameStore = create<GameState>((set, get) => ({
  ...INITIAL,

  addCoin: (amount) =>
    set((s) => ({
      coins: s.coins + amount,
      totalCoinsEarned: s.totalCoinsEarned + amount,
    })),

  spendCoin: (amount) => {
    if (get().coins < amount) return false;
    set((s) => ({ coins: s.coins - amount }));
    return true;
  },

  damageBase: (amount) =>
    set((s) => {
      const hp = Math.max(0, s.baseHP - amount);
      return { baseHP: hp, phase: hp <= 0 ? 'gameover' : s.phase };
    }),

  setPhase: (phase) => set({ phase }),

  setCurrentWave: (n) => set({ currentWave: n }),

  setIntervalRemaining: (sec) => set({ intervalRemaining: sec }),

  initSlots: (defs) =>
    set((s) => {
      const slots: Record<string, SlotState> = {};
      for (const d of defs) {
        slots[d.slotId] = {
          status: d.unlockPhase <= s.baseStage ? 'empty' : 'locked',
        };
      }
      return { slots };
    }),

  setSlotPlaced: (slotId, turretType) =>
    set((s) => ({
      slots: {
        ...s.slots,
        [slotId]: { status: 'placed', turretType, upgrade: { speed: 0, damage: 0, range: 0 } },
      },
    })),

  addUnit: (unitId) =>
    set((s) => ({ units: { ...s.units, [unitId]: s.units[unitId] + 1 } })),

  setBaseStage: (stage) => set({ baseStage: stage }),

  unlockSlots: (defs) =>
    set((s) => {
      const slots = { ...s.slots };
      for (const d of defs) {
        const cur = slots[d.slotId];
        if (cur && cur.status === 'locked' && d.unlockPhase <= s.baseStage) {
          slots[d.slotId] = { status: 'empty' };
        }
      }
      return { slots };
    }),

  setActiveUpgradeSlot: (slotId) =>
    set((s) => (s.activeUpgradeSlot === slotId ? s : { activeUpgradeSlot: slotId })),

  incSlotUpgrade: (slotId, kind) =>
    set((s) => {
      const cur = s.slots[slotId];
      if (!cur || cur.status !== 'placed' || !cur.upgrade) return s;
      const upgrade = { ...cur.upgrade, [kind]: cur.upgrade[kind] + 1 };
      return { slots: { ...s.slots, [slotId]: { ...cur, upgrade } } };
    }),

  incUpgrade: (id) =>
    set((s) => ({ upgrades: { ...s.upgrades, [id]: (s.upgrades[id] ?? 0) + 1 } })),

  addMaxHP: (amount) =>
    set((s) => ({ maxBaseHP: s.maxBaseHP + amount, baseHP: s.baseHP + amount })),

  hydrate: (data) => set((s) => ({ ...s, ...data })),

  reset: () => set({ ...INITIAL }),
}));
