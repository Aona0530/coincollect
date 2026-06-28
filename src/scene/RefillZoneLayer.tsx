import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../store/gameStore';
import { zoneRuntime } from '../engine/interaction';
import zoneDefs from '../data/refillZones.json';

type ZoneDef = { zoneId: string; unitId: string; pos: [number, number]; unlockPhase: number };

/** 補充ゾーンの床パッド。ラベル（人数/コスト）は DOM の ZoneLabels が表示する。 */
function ZonePad({ def }: { def: ZoneDef }) {
  const padRef = useRef<THREE.Mesh>(null);
  const baseStage = useGameStore((s) => s.baseStage);
  const unlocked = def.unlockPhase <= baseStage;

  useFrame(() => {
    const pad = padRef.current;
    if (!pad) return;
    const mat = pad.material as THREE.MeshBasicMaterial;
    const overlap = zoneRuntime[def.zoneId]?.overlap;
    if (!unlocked) {
      mat.color.setHex(0x4b5563);
      mat.opacity = 0.35;
    } else if (overlap) {
      mat.color.setHex(0xfde047);
      mat.opacity = 0.85;
    } else {
      mat.color.setHex(0x38bdf8);
      mat.opacity = 0.55;
    }
  });

  return (
    <mesh ref={padRef} rotation={[-Math.PI / 2, 0, 0]} position={[def.pos[0], 0.03, def.pos[1]]}>
      <circleGeometry args={[1.1, 28]} />
      <meshBasicMaterial color="#38bdf8" transparent opacity={0.55} side={THREE.DoubleSide} />
    </mesh>
  );
}

export function RefillZoneLayer() {
  // 人数/コストのラベルは DOM の ZoneLabels が描画する（ここは床パッドのみ）
  return (
    <>
      {(zoneDefs as ZoneDef[]).map((def) => (
        <ZonePad key={def.zoneId} def={def} />
      ))}
    </>
  );
}
