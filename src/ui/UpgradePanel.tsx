import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { buyGlobalUpgrade, globalUpgradeCost } from '../engine/upgradeActions';
import upgradesData from '../data/upgrades.json';

type UpgradeDef = { id: string; name: string; baseCost: number; costMul: number; icon: string };
const UPGRADES = upgradesData as UpgradeDef[];

/** グローバル強化パネル（右下のトグルボタンで開閉）。 */
export function UpgradePanel() {
  const [open, setOpen] = useState(false);
  const coins = useGameStore((s) => s.coins);
  const upgrades = useGameStore((s) => s.upgrades);

  return (
    <div style={styles.root}>
      {open && (
        <div style={styles.panel}>
          <div style={styles.title}>強化</div>
          {UPGRADES.map((u) => {
            const level = upgrades[u.id] ?? 0;
            const cost = globalUpgradeCost(u.id);
            const afford = coins >= cost;
            return (
              <button
                key={u.id}
                onClick={() => buyGlobalUpgrade(u.id)}
                disabled={!afford}
                style={{ ...styles.item, opacity: afford ? 1 : 0.5 }}
              >
                <span style={{ fontSize: 18, width: 24 }}>{u.icon}</span>
                <span style={{ flex: 1, textAlign: 'left', fontSize: 12 }}>
                  {u.name}
                  <span style={{ opacity: 0.7 }}> (Lv{level})</span>
                </span>
                <span style={{ color: '#fde047', fontSize: 12 }}>🪙{cost.toLocaleString()}</span>
              </button>
            );
          })}
        </div>
      )}
      <button style={styles.toggle} onClick={() => setOpen((o) => !o)}>
        {open ? '✕' : '⚙️'}
      </button>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  root: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: 8,
    userSelect: 'none',
  },
  panel: {
    background: 'rgba(15,20,30,0.92)',
    border: '1px solid rgba(255,255,255,0.2)',
    borderRadius: 14,
    padding: 10,
    width: 230,
    color: '#fff',
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  title: { fontSize: 13, fontWeight: 700, marginBottom: 2 },
  item: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '7px 8px',
    borderRadius: 9,
    border: '1px solid rgba(255,255,255,0.2)',
    background: 'rgba(255,255,255,0.08)',
    color: '#fff',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  toggle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    border: '1px solid rgba(255,255,255,0.25)',
    background: 'rgba(15,20,30,0.92)',
    color: '#fff',
    fontSize: 20,
    cursor: 'pointer',
  },
};
