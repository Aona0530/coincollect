import { useSyncExternalStore } from 'react';
import { world } from '../engine/world';

/**
 * ワールドの配列（enemies/archers/projectiles/coins）を購読する。
 * 構造変化（追加・削除）でのみ新しい配列参照が返り、Reactが再レンダする。
 * 各要素の位置は子コンポーネントが useFrame で entity.pos を読んで更新する。
 */
export function useEnemies() {
  return useSyncExternalStore(world.subscribe, () => world.enemies);
}
export function useArchers() {
  return useSyncExternalStore(world.subscribe, () => world.archers);
}
export function useSpearmen() {
  return useSyncExternalStore(world.subscribe, () => world.spearmen);
}
export function useCaptains() {
  return useSyncExternalStore(world.subscribe, () => world.captains);
}
export function useProjectiles() {
  return useSyncExternalStore(world.subscribe, () => world.projectiles);
}
export function useCoins() {
  return useSyncExternalStore(world.subscribe, () => world.coins);
}
