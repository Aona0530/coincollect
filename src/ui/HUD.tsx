import { useGameStore } from '../store/gameStore';
import { nextThreshold } from '../engine/growth';

const STAGE_NAMES = ['野営地', '木の砦', '石の要塞', '城', '帝国城塞'];

/**
 * HUD：HPバー・コイン・Wave・拠点段階（次の解放までの進捗）を表示する。
 */
export function HUD() {
  const baseHP = useGameStore((s) => s.baseHP);
  const maxBaseHP = useGameStore((s) => s.maxBaseHP);
  const coins = useGameStore((s) => s.coins);
  const wave = useGameStore((s) => s.currentWave);
  const totalWaves = useGameStore((s) => s.totalWaves);
  const baseStage = useGameStore((s) => s.baseStage);
  const totalEarned = useGameStore((s) => s.totalCoinsEarned);

  const hpRatio = Math.max(0, baseHP) / maxBaseHP;
  const hpColor = hpRatio > 0.5 ? '#4ade80' : hpRatio > 0.25 ? '#facc15' : '#ef4444';

  const next = nextThreshold(baseStage);
  const stageName = STAGE_NAMES[baseStage - 1] ?? '';

  return (
    <div style={styles.root}>
      <div style={styles.hpBarOuter}>
        <div style={{ ...styles.hpBarInner, width: `${hpRatio * 100}%`, background: hpColor }} />
        <span style={styles.hpText}>
          HP {Math.max(0, baseHP)} / {maxBaseHP}
        </span>
      </div>
      <div style={styles.infoRow}>
        <span style={styles.coin}>🪙 {coins.toLocaleString()}</span>
        <span style={styles.wave}>
          Wave {wave} / {totalWaves}
        </span>
      </div>
      <div style={styles.stageRow}>
        <span style={styles.stageBadge}>🏰 {stageName}</span>
        {next !== null ? (
          <span style={styles.stageNext}>
            次の解放まで 累計 {totalEarned.toLocaleString()} / {next.toLocaleString()}
          </span>
        ) : (
          <span style={styles.stageNext}>最終段階</span>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  root: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    padding: 12,
    pointerEvents: 'none',
    color: '#fff',
    userSelect: 'none',
  },
  hpBarOuter: {
    position: 'relative',
    height: 22,
    borderRadius: 11,
    background: 'rgba(0,0,0,0.45)',
    border: '1px solid rgba(255,255,255,0.25)',
    overflow: 'hidden',
  },
  hpBarInner: {
    height: '100%',
    transition: 'width 0.2s ease, background 0.2s ease',
  },
  hpText: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 13,
    fontWeight: 700,
    textShadow: '0 1px 2px rgba(0,0,0,0.8)',
  },
  infoRow: {
    marginTop: 8,
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: 16,
    fontWeight: 700,
    textShadow: '0 1px 3px rgba(0,0,0,0.9)',
  },
  coin: { color: '#fde047' },
  wave: { color: '#fff' },
  stageRow: {
    marginTop: 6,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: 12,
    textShadow: '0 1px 2px rgba(0,0,0,0.9)',
  },
  stageBadge: { fontWeight: 700, color: '#fcd34d' },
  stageNext: { opacity: 0.85 },
};
