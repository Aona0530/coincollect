/**
 * リザルト用の戦績（撃破数・経過秒）。
 * Zustand に毎フレーム書くと再レンダが増えるため、エンジン側のプレーンオブジェクトで保持し、
 * リザルト表示時（phase変化で再レンダ）に読み出す。
 */
export const stats = {
  kills: 0,
  elapsed: 0,
};

export function resetStats() {
  stats.kills = 0;
  stats.elapsed = 0;
}
