/** フィールドの座標定数（XZ平面で2Dロジックを完結させる）。 */
export const FIELD = {
  /** 敵のスポーンZ（画面奥） */
  spawnZ: -10,
  /** 敵スポーンのX範囲 */
  spawnXMin: -4,
  spawnXMax: 4,
  /** 拠点の中心Z（Base.tsx の group position と一致させる） */
  baseZ: 6,
  /** 敵がここまで到達すると拠点に接触ダメージを与えて消える */
  baseContactZ: 4.3,
  /** コインを回収する集約点（拠点前） */
  collectPoint: { x: 0, z: 4.6 },
  /** コイン回収半径 */
  collectRadius: 0.7,
};
