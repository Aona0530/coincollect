import { useProjection } from '../scene/screenProjection';
import { useGameStore, type UnitCounts } from '../store/gameStore';
import { nextCost } from '../engine/cost';
import zoneDefs from '../data/refillZones.json';
import unitsData from '../data/units.json';

type ZoneDef = { zoneId: string; unitId: string; pos: [number, number]; unlockPhase: number };
const UNITS = unitsData as Record<string, { name: string; baseCost: number; costMul: number }>;

/** 補充ゾーンの「ユニット名 N体 / 次X」ラベルをスクリーン座標で重ねて表示する。 */
export function ZoneLabels() {
  const pos = useProjection((s) => s.pos);
  const units = useGameStore((s) => s.units);
  const baseStage = useGameStore((s) => s.baseStage);

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {(zoneDefs as ZoneDef[]).map((def) => {
        const p = pos[def.zoneId];
        if (!p) return null;
        const unlocked = def.unlockPhase <= baseStage;
        const u = UNITS[def.unitId];
        const count = units[def.unitId as keyof UnitCounts];
        const cost = nextCost(u.baseCost, u.costMul, count);
        return (
          <div
            key={def.zoneId}
            style={{
              position: 'absolute',
              left: p.x,
              top: p.y,
              transform: 'translate(-50%, -50%)',
              ...labelStyle,
            }}
          >
            {unlocked ? (
              <>
                <div style={{ fontWeight: 700 }}>
                  {u.name} {count}体
                </div>
                <div style={{ color: '#fde047', fontSize: 11 }}>次: 🪙{cost.toLocaleString()}</div>
              </>
            ) : (
              <div style={{ opacity: 0.85 }}>🔒 {u.name}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  background: 'rgba(0,0,0,0.55)',
  color: '#fff',
  padding: '3px 8px',
  borderRadius: 8,
  fontSize: 12,
  whiteSpace: 'nowrap',
  textAlign: 'center',
  userSelect: 'none',
};
