import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { StickFigure } from './StickFigure';
import { useArchers, useSpearmen, useCaptains } from './useWorld';
import type { Archer, Spearman, Captain } from '../engine/world';

/** 弓兵。狙っている方向（aimAngle）に体を向ける。 */
function ArcherMesh({ archer }: { archer: Archer }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (ref.current) ref.current.rotation.y = archer.aimAngle;
  });
  return (
    <group ref={ref} position={[archer.pos.x, 0.1, archer.pos.z]}>
      <StickFigure color="#3b82f6" scale={0.9} />
    </group>
  );
}

/** 槍兵。青棒人間＋前方に伸びる槍。 */
function SpearmanMesh({ spearman }: { spearman: Spearman }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (ref.current) ref.current.rotation.y = spearman.aimAngle;
  });
  return (
    <group ref={ref} position={[spearman.pos.x, 0.1, spearman.pos.z]}>
      <StickFigure color="#2563eb" scale={0.95} />
      {/* 槍（前方=+Z へ突き出す） */}
      <mesh position={[0.12, 0.8, 0.45]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 1.0, 5]} />
        <meshStandardMaterial color="#d1d5db" flatShading />
      </mesh>
    </group>
  );
}

/** 射手長。金色＋頭上の小さな旗（指揮官の目印）。 */
function CaptainMesh({ captain }: { captain: Captain }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (ref.current) ref.current.rotation.y = captain.aimAngle;
  });
  return (
    <group ref={ref} position={[captain.pos.x, 0.1, captain.pos.z]}>
      <StickFigure color="#f59e0b" scale={1.0} />
      <mesh position={[0, 1.5, 0]}>
        <coneGeometry args={[0.12, 0.2, 4]} />
        <meshStandardMaterial color="#fde047" emissive="#ca8a04" emissiveIntensity={0.4} flatShading />
      </mesh>
    </group>
  );
}

export function AllyLayer() {
  const archers = useArchers();
  const spearmen = useSpearmen();
  const captains = useCaptains();
  return (
    <>
      {archers.map((a) => (
        <ArcherMesh key={a.id} archer={a} />
      ))}
      {spearmen.map((s) => (
        <SpearmanMesh key={s.id} spearman={s} />
      ))}
      {captains.map((c) => (
        <CaptainMesh key={c.id} captain={c} />
      ))}
    </>
  );
}
