import { useGameStore } from '../store/gameStore';
import { turretUpgradeCost, upgradeTurret } from '../engine/upgradeActions';
import turretsData from '../data/turrets.json';

const TURRETS = turretsData as Record<string, { name: string }>;

type Kind = 'speed' | 'damage' | 'range';
const KINDS: Array<{ kind: Kind; label: string; icon: string }> = [
  { kind: 'speed', label: '連射速度', icon: '⚡' },
  { kind: 'damage', label: 'ダメージ', icon: '💥' },
  { kind: 'range', label: '射程', icon: '🎯' },
];

/** 設置済みスロットに重なっている間だけ表示するアップグレードUI。 */
export function TurretUpgradePanel() {
  const slotId = useGameStore((s) => s.activeUpgradeSlot);
  const slot = useGameStore((s) => (slotId ? s.slots[slotId] : null));
  const coins = useGameStore((s) => s.coins);

  if (!slotId || !slot || slot.status !== 'placed' || !slot.upgrade) return null;
  const turretName = slot.turretType ? TURRETS[slot.turretType]?.name ?? 'タレット' : 'タレット';

  return (
    <div style={styles.root}>
      <div style={styles.title}>{turretName} のアップグレード</div>
      <div style={styles.row}>
        {KINDS.map(({ kind, label, icon }) => {
          const level = slot.upgrade![kind];
          const cost = turretUpgradeCost(kind, level);
          const afford = coins >= cost;
          return (
            <button
              key={kind}
              onClick={() => upgradeTurret(slotId, kind)}
              disabled={!afford}
              style={{ ...styles.btn, opacity: afford ? 1 : 0.5 }}
            >
              <div style={{ fontSize: 18 }}>{icon}</div>
              <div style={{ fontSize: 12 }}>{label}</div>
              <div style={{ fontSize: 11, opacity: 0.85 }}>Lv{level}</div>
              <div style={{ fontSize: 12, color: '#fde047' }}>🪙{cost.toLocaleString()}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  root: {
    position: 'absolute',
    bottom: 16,
    left: '50%',
    transform: 'translateX(-50%)',
    background: 'rgba(15,20,30,0.92)',
    border: '1px solid rgba(255,255,255,0.2)',
    borderRadius: 14,
    padding: '10px 14px',
    color: '#fff',
    userSelect: 'none',
    textAlign: 'center',
  },
  title: { fontSize: 13, fontWeight: 700, marginBottom: 8 },
  row: { display: 'flex', gap: 8 },
  btn: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 2,
    minWidth: 72,
    padding: '8px 6px',
    borderRadius: 10,
    border: '1px solid rgba(255,255,255,0.25)',
    background: 'rgba(255,255,255,0.08)',
    color: '#fff',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
};
