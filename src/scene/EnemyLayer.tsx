import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { StickFigure } from './StickFigure';
import { useEnemies } from './useWorld';
import type { Enemy } from '../engine/world';

/** 1体の敵。位置は useFrame で entity.pos を直接読んで更新（Zustand非経由）。 */
function EnemyMesh({ enemy }: { enemy: Enemy }) {
  const ref = useRef<THREE.Group>(null);
  const billboard = useRef<THREE.Group>(null);
  const barRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (ref.current) {
      ref.current.position.x = enemy.pos.x;
      ref.current.position.z = enemy.pos.z;
    }
    if (billboard.current) {
      billboard.current.quaternion.copy(state.camera.quaternion);
    }
    if (barRef.current) {
      const ratio = Math.max(0, enemy.hp / enemy.maxHp);
      barRef.current.scale.x = ratio;
      const mat = barRef.current.material as THREE.MeshBasicMaterial;
      mat.color.setHex(ratio > 0.5 ? 0x4ade80 : ratio > 0.25 ? 0xfacc15 : 0xef4444);
    }
  });

  const s = enemy.radius;
  return (
    <group ref={ref} position={[enemy.pos.x, 0.1, enemy.pos.z]}>
      {/* 敵は拠点(+Z)を向く */}
      <StickFigure color="#ef4444" scale={s} rotationY={0} />
      {/* HPバー（頭上・カメラ向き） */}
      <group ref={billboard} position={[0, 1.4 * s + 0.2, 0]}>
        <mesh>
          <planeGeometry args={[0.8, 0.1]} />
          <meshBasicMaterial color="#000000" opacity={0.5} transparent depthTest={false} />
        </mesh>
        <mesh ref={barRef} position={[0, 0, 0.01]}>
          <planeGeometry args={[0.8, 0.1]} />
          <meshBasicMaterial color="#4ade80" depthTest={false} />
        </mesh>
      </group>
    </group>
  );
}

export function EnemyLayer() {
  const enemies = useEnemies();
  return (
    <>
      {enemies.map((e) => (
        <EnemyMesh key={e.id} enemy={e} />
      ))}
    </>
  );
}
