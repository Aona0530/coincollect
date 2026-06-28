import { useGameStore, type UnitCounts } from '../store/gameStore';
import { nextCost } from '../engine/cost';
import unitsData from '../data/units.json';

const UNITS = unitsData as Record<
  string,
  { name: string; baseCost: number; costMul: number; unlockPhase?: number }
>;
const UNIT_ORDER: Array<keyof UnitCounts> = ['archer', 'spearman', 'captain'];

/** 画面左下のステータスパネル：各ユニットの人数と次コスト・タレット基数。 */
export function StatusPanel() {
  const units = useGameStore((s) => s.units);
  const slots = useGameStore((s) => s.slots);
  const baseStage = useGameStore((s) => s.baseStage);

  const turretCount = Object.values(slots).filter((s) => s.status === 'placed').length;

  return (
    <div style={styles.root}>
      {UNIT_ORDER.map((id) => {
        const u = UNITS[id];
        if (u.unlockPhase && u.unlockPhase > baseStage) return null;
        const count = units[id];
        const cost = nextCost(u.baseCost, u.costMul, count);
        return (
          <div key={id} style={styles.row}>
            <span style={styles.name}>{u.name}</span>
            <span style={styles.count}>{count}人</span>
            <span style={styles.cost}>次: 🪙{cost.toLocaleString()}</span>
          </div>
        );
      })}
      <div style={styles.row}>
        <span style={styles.name}>タレット</span>
        <span style={styles.count}>{turretCount}基</span>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  root: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    background: 'rgba(15,20,30,0.82)',
    border: '1px solid rgba(255,255,255,0.18)',
    borderRadius: 12,
    padding: '8px 12px',
    color: '#fff',
    userSelect: 'none',
    fontSize: 13,
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    minWidth: 168,
  },
  row: { display: 'flex', alignItems: 'baseline', gap: 8 },
  name: { fontWeight: 700, minWidth: 52 },
  count: { minWidth: 36, color: '#93c5fd' },
  cost: { color: '#fde047', fontSize: 12 },
};
