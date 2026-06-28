import { useMemo } from 'react';
import * as THREE from 'three';

/**
 * ローポリ棒人間。円柱(胴/手足) + 球(頭) のプリミティブ合成。
 * 味方=青, 敵=赤 を color で切り替える。
 */
export interface StickFigureProps {
  color?: THREE.ColorRepresentation;
  scale?: number;
  position?: [number, number, number];
  rotationY?: number;
}

export function StickFigure({
  color = '#3b82f6',
  scale = 1,
  position = [0, 0, 0],
  rotationY = 0,
}: StickFigureProps) {
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ color, flatShading: true }),
    [color],
  );

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* 脚 */}
      <mesh material={mat} position={[-0.12, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 0.5, 6]} />
      </mesh>
      <mesh material={mat} position={[0.12, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 0.5, 6]} />
      </mesh>
      {/* 胴 */}
      <mesh material={mat} position={[0, 0.7, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.07, 0.5, 6]} />
      </mesh>
      {/* 腕 */}
      <mesh material={mat} position={[0, 0.85, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.045, 0.045, 0.5, 6]} />
      </mesh>
      {/* 頭 */}
      <mesh material={mat} position={[0, 1.1, 0]} castShadow>
        <sphereGeometry args={[0.14, 8, 8]} />
      </mesh>
    </group>
  );
}
