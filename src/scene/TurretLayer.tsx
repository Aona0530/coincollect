import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSyncExternalStore } from 'react';
import { world, type Turret } from '../engine/world';

function useTurrets() {
  return useSyncExternalStore(world.subscribe, () => world.turrets);
}

const TURRET_COLOR: Record<string, string> = {
  woodTurret: '#a16207',
  stoneTurret: '#9ca3af',
  magicTurret: '#a855f7',
};

/** タレット1基。台座は固定、上部（弓座）が aimAngle に回転。 */
function TurretMesh({ turret }: { turret: Turret }) {
  const head = useRef<THREE.Group>(null);
  useFrame(() => {
    if (head.current) head.current.rotation.y = turret.aimAngle;
  });
  const color = TURRET_COLOR[turret.turretType] ?? '#a16207';
  return (
    <group position={[turret.pos.x, 0, turret.pos.z]}>
      {/* 台座 */}
      <mesh position={[0, 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.45, 0.55, 0.6, 8]} />
        <meshStandardMaterial color={color} flatShading />
      </mesh>
      {/* 上部（弓座） */}
      <group ref={head} position={[0, 0.75, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.5, 0.3, 0.5]} />
          <meshStandardMaterial color={color} flatShading />
        </mesh>
        {/* 砲身（前方=+Z） */}
        <mesh position={[0, 0.05, 0.4]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.5, 6]} />
          <meshStandardMaterial color="#3f3f46" flatShading />
        </mesh>
      </group>
    </group>
  );
}

export function TurretLayer() {
  const turrets = useTurrets();
  return (
    <>
      {turrets.map((t) => (
        <TurretMesh key={t.id} turret={t} />
      ))}
    </>
  );
}
