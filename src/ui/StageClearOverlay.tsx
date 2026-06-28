import { useGameStore } from '../store/gameStore';
import { restartGame } from '../engine/seed';
import { stats } from '../engine/stats';

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/** Wave5ボス撃破で表示。明転＋リザルト＋もう一度。 */
export function StageClearOverlay() {
  const phase = useGameStore((s) => s.phase);
  const totalCoins = useGameStore((s) => s.totalCoinsEarned);
  if (phase !== 'clear') return null;

  return (
    <div style={styles.root}>
      <div style={styles.title}>STAGE CLEAR!</div>
      <div style={styles.result}>
        <Row label="撃破数" value={`${stats.kills} 体`} />
        <Row label="獲得コイン" value={`🪙 ${totalCoins.toLocaleString()}`} />
        <Row label="クリアタイム" value={formatTime(stats.elapsed)} />
      </div>
      <button style={styles.btn} onClick={() => restartGame()}>
        もう一度プレイ
      </button>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={styles.row}>
      <span style={{ opacity: 0.85 }}>{label}</span>
      <span style={{ fontWeight: 700 }}>{value}</span>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  root: {
    position: 'absolute',
    inset: 0,
    background: 'rgba(250,250,255,0.86)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    color: '#1a1f2e',
    userSelect: 'none',
  },
  title: { fontSize: 52, fontWeight: 900, color: '#f59e0b', letterSpacing: 3 },
  result: {
    background: 'rgba(255,255,255,0.9)',
    border: '1px solid rgba(0,0,0,0.1)',
    borderRadius: 14,
    padding: '16px 24px',
    minWidth: 240,
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
  },
  row: { display: 'flex', justifyContent: 'space-between', gap: 24, fontSize: 16 },
  btn: {
    marginTop: 8,
    padding: '14px 36px',
    fontSize: 18,
    fontWeight: 700,
    borderRadius: 12,
    border: 'none',
    background: '#f59e0b',
    color: '#fff',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
};
