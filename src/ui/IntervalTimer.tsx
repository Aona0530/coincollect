import { useGameStore } from '../store/gameStore';

/**
 * インターバル中のカウントダウンを強調表示する。
 * Wave全滅後の「設置・補充タイム」を知らせる（設置操作の実装は P3）。
 */
export function IntervalTimer() {
  const phase = useGameStore((s) => s.phase);
  const remaining = useGameStore((s) => s.intervalRemaining);
  const nextWave = useGameStore((s) => s.currentWave + 1);

  if (phase !== 'interval') return null;

  return (
    <div style={styles.root}>
      <div style={styles.label}>インターバル</div>
      <div style={styles.time}>{remaining}</div>
      <div style={styles.sub}>次の Wave {nextWave} まで・設置/補充タイム</div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  root: {
    position: 'absolute',
    top: '38%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    textAlign: 'center',
    color: '#fff',
    pointerEvents: 'none',
    userSelect: 'none',
    background: 'rgba(0,0,0,0.4)',
    padding: '16px 28px',
    borderRadius: 16,
    border: '1px solid rgba(255,255,255,0.2)',
  },
  label: {
    fontSize: 14,
    letterSpacing: 2,
    opacity: 0.85,
    fontWeight: 700,
  },
  time: {
    fontSize: 64,
    fontWeight: 900,
    lineHeight: 1,
    color: '#fde047',
    textShadow: '0 2px 8px rgba(0,0,0,0.7)',
  },
  sub: {
    marginTop: 6,
    fontSize: 13,
    opacity: 0.85,
  },
};
