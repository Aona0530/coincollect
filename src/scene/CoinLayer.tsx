import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useCoins } from './useWorld';
import type { Coin } from '../engine/world';

/** コイン。出現時に少し跳ねてから集約点へ吸引される（吸引はsimulation側）。 */
function CoinMesh({ coin }: { coin: Coin }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.position.x = coin.pos.x;
    ref.current.position.z = coin.pos.z;
    // 出現直後のポップ + ゆるい上下動 + 回転
    const pop = Math.min(1, coin.age * 4);
    const bob = 0.35 + Math.sin(state.clock.elapsedTime * 6 + coin.id) * 0.05;
    ref.current.position.y = bob * pop;
    ref.current.rotation.y += 0.15;
    const sc = 0.5 + 0.5 * pop;
    ref.current.scale.setScalar(sc);
  });
  return (
    <group ref={ref} position={[coin.pos.x, 0.35, coin.pos.z]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.06, 12]} />
        <meshStandardMaterial color="#fde047" emissive="#ca8a04" emissiveIntensity={0.5} metalness={0.6} roughness={0.3} />
      </mesh>
    </group>
  );
}

export function CoinLayer() {
  const coins = useCoins();
  return (
    <>
      {coins.map((c) => (
        <CoinMesh key={c.id} coin={c} />
      ))}
    </>
  );
}
