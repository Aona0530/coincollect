import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../store/gameStore';
import { slotRuntime } from '../engine/interaction';
import slotDefs from '../data/slots.json';
import type { SlotStatus } from '../store/gameStore';

type SlotDef = { slotId: string; pos: [number, number]; unlockPhase: number; allowedTurret: string };

/**
 * 設置スロットの枠を描画する。
 *  - locked: グレー・半透明
 *  - empty: 白・点滅（重なり中は黄色＋ホールド進捗の円が満ちる）
 *  - placed: 枠は消す（タレット本体は TurretLayer が描画）
 */
function SlotMesh({ def, status }: { def: SlotDef; status: SlotStatus }) {
  const ringRef = useRef<THREE.Mesh>(null);
  const fillRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const ring = ringRef.current;
    if (!ring) return;
    const mat = ring.material as THREE.MeshBasicMaterial;
    const rt = slotRuntime[def.slotId];

    if (status === 'empty') {
      const overlap = rt?.overlap;
      if (overlap) {
        mat.color.setHex(0xfde047); // 黄色ハイライト
        mat.opacity = 1;
      } else {
        mat.color.setHex(0xffffff);
        mat.opacity = 0.45 + 0.35 * (0.5 + 0.5 * Math.sin(state.clock.elapsedTime * 4));
      }
      if (fillRef.current) {
        const p = rt?.progress ?? 0;
        fillRef.current.scale.setScalar(Math.max(0.0001, p));
        (fillRef.current.material as THREE.MeshBasicMaterial).opacity = p > 0 ? 0.5 : 0;
      }
    }
  });

  if (status === 'placed') return null;

  const isLocked = status === 'locked';
  return (
    <group position={[def.pos[0], 0.03, def.pos[1]]}>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.95, 1.15, 28]} />
        <meshBasicMaterial
          color={isLocked ? '#6b7280' : '#ffffff'}
          transparent
          opacity={isLocked ? 0.3 : 0.6}
          side={THREE.DoubleSide}
        />
      </mesh>
      {!isLocked && (
        <mesh ref={fillRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]} scale={0.0001}>
          <circleGeometry args={[0.9, 24]} />
          <meshBasicMaterial color="#fde047" transparent opacity={0} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

export function SlotLayer() {
  const slots = useGameStore((s) => s.slots);
  return (
    <>
      {(slotDefs as SlotDef[]).map((def) => {
        const st = slots[def.slotId]?.status ?? 'locked';
        return <SlotMesh key={def.slotId} def={def} status={st} />;
      })}
    </>
  );
}
