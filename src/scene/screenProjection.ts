import { create } from 'zustand';

/** ワールド座標→スクリーン画素の射影結果（カメラ固定なのでリサイズ時のみ更新）。 */
export type ScreenPos = Record<string, { x: number; y: number }>;

interface ProjectionState {
  pos: ScreenPos;
  setPos: (p: ScreenPos) => void;
}

export const useProjection = create<ProjectionState>((set) => ({
  pos: {},
  setPos: (pos) => set({ pos }),
}));
