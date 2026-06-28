import { useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { StickFigure } from './StickFigure';
import { world } from '../engine/world';

/**
 * プレイヤー（操作キャラ）の入力と描画。
 * 地面の不可視プレーンへのタップ/ドラッグで移動先(target)を設定し、
 * 実際の移動は simulation.updatePlayer が固定ステップで行う。
 */
export function PlayerController() {
  const figure = useRef<THREE.Group>(null);
  const pointerDown = useRef(false);

  const setTarget = (e: ThreeEvent<PointerEvent>) => {
    world.player.target.x = e.point.x;
    world.player.target.z = e.point.z;
  };

  useFrame(() => {
    if (figure.current) {
      figure.current.position.x = world.player.pos.x;
      figure.current.position.z = world.player.pos.z;
      figure.current.rotation.y = world.player.aimAngle; // 狙う敵の方を向く
    }
  });

  return (
    <>
      {/* 入力用の不可視プレーン（フィールド全体） */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.02, 1]}
        onPointerDown={(e) => {
          pointerDown.current = true;
          (e.target as Element).setPointerCapture?.(e.pointerId);
          setTarget(e);
        }}
        onPointerMove={(e) => {
          if (pointerDown.current) setTarget(e);
        }}
        onPointerUp={() => {
          pointerDown.current = false;
        }}
      >
        <planeGeometry args={[24, 24]} />
        {/* 不可視だがレイキャスト対象にするため transparent+opacity0（visible=falseは無視されるため不可） */}
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* プレイヤー本体（足元に識別リング） */}
      <group ref={figure} position={[world.player.pos.x, 0.1, world.player.pos.z]}>
        <StickFigure color="#22d3ee" scale={1} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <ringGeometry args={[0.32, 0.42, 20]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.8} />
        </mesh>
      </group>
    </>
  );
}
