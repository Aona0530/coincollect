import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useProjectiles } from './useWorld';
import type { Projectile } from '../engine/world';

/** 矢。進行方向に向けた細い箱で表現。 */
function ArrowMesh({ p }: { p: Projectile }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!ref.current) return;
    ref.current.position.x = p.pos.x;
    ref.current.position.z = p.pos.z;
    ref.current.rotation.y = Math.atan2(p.dir.x, p.dir.z);
  });
  return (
    <group ref={ref} position={[p.pos.x, 0.7, p.pos.z]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.5, 5]} />
        <meshStandardMaterial color="#fcd34d" emissive="#a16207" emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}

export function ProjectileLayer() {
  const projectiles = useProjectiles();
  return (
    <>
      {projectiles.map((p) => (
        <ArrowMesh key={p.id} p={p} />
      ))}
    </>
  );
}
