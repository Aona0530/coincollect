import { useGameStore } from '../store/gameStore';
import { restartGame } from '../engine/seed';

/** 拠点HP0で表示。全体を暗転し、やり直しボタンで完全リセット。 */
export function GameOverOverlay() {
  const phase = useGameStore((s) => s.phase);
  if (phase !== 'gameover') return null;

  return (
    <div style={styles.root}>
      <div style={styles.title}>GAME OVER</div>
      <div style={styles.sub}>拠点が陥落した…</div>
      <button style={styles.btn} onClick={() => restartGame()}>
        やり直す
      </button>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  root: {
    position: 'absolute',
    inset: 0,
    background: 'rgba(0,0,0,0.78)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    color: '#fff',
    userSelect: 'none',
  },
  title: { fontSize: 56, fontWeight: 900, color: '#ef4444', letterSpacing: 4 },
  sub: { fontSize: 16, opacity: 0.85 },
  btn: {
    marginTop: 12,
    padding: '14px 36px',
    fontSize: 18,
    fontWeight: 700,
    borderRadius: 12,
    border: 'none',
    background: '#ef4444',
    color: '#fff',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
};
