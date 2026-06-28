/** ユニット補充のコスト計算：base * mul^count（切り上げ）。 */
export function nextCost(base: number, mul: number, count: number): number {
  return Math.ceil(base * Math.pow(mul, count));
}
