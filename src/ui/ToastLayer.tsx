import { useToastStore } from './toastStore';

/** 「コイン不足」などの一時メッセージを画面中央下に表示する。 */
export function ToastLayer() {
  const toasts = useToastStore((s) => s.toasts);
  return (
    <div style={styles.root}>
      {toasts.map((t) => (
        <div key={t.id} style={{ ...styles.toast, color: t.color }}>
          {t.text}
        </div>
      ))}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  root: {
    position: 'absolute',
    bottom: '22%',
    left: 0,
    right: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 6,
    pointerEvents: 'none',
    userSelect: 'none',
  },
  toast: {
    background: 'rgba(0,0,0,0.6)',
    padding: '6px 14px',
    borderRadius: 10,
    fontSize: 15,
    fontWeight: 700,
    textShadow: '0 1px 2px rgba(0,0,0,0.8)',
    animation: 'none',
  },
};
