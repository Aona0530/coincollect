import { useGameStore } from '../store/gameStore';

/**
 * 拠点。baseStage（1=野営地 … 5=帝国城塞）に応じて建物が段階的に増える。
 * 守備の弓兵（青棒人間）は AllyLayer がワールドから描画する。
 */
export function Base() {
  const stage = useGameStore((s) => s.baseStage);

  return (
    <group position={[0, 0, 6]}>
      {/* 拠点の土台 */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[5, 0.1, 3]} />
        <meshStandardMaterial color="#6b4f2a" flatShading />
      </mesh>

      {/* 焚き火（中央） */}
      <mesh position={[0, 0.25, 0]}>
        <coneGeometry args={[0.3, 0.5, 6]} />
        <meshStandardMaterial color="#ff7b29" emissive="#ff4400" emissiveIntensity={0.6} flatShading />
      </mesh>

      {/* 丸太（左右） */}
      <mesh position={[-1.5, 0.2, 0.8]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.15, 0.15, 1.5, 6]} />
        <meshStandardMaterial color="#7a5a32" flatShading />
      </mesh>
      <mesh position={[1.5, 0.2, 0.8]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.15, 0.15, 1.5, 6]} />
        <meshStandardMaterial color="#7a5a32" flatShading />
      </mesh>

      {/* 段階2: 木の砦（門柱＋柵） */}
      {stage >= 2 && (
        <group>
          {[-2.2, 2.2].map((x) => (
            <mesh key={x} position={[x, 0.8, -1.4]} castShadow>
              <boxGeometry args={[0.4, 1.6, 0.4]} />
              <meshStandardMaterial color="#7a5a32" flatShading />
            </mesh>
          ))}
          <mesh position={[0, 1.5, -1.4]} castShadow>
            <boxGeometry args={[4.0, 0.3, 0.3]} />
            <meshStandardMaterial color="#8a6a3a" flatShading />
          </mesh>
        </group>
      )}

      {/* 段階3: 石の要塞（石壁＋見張り台） */}
      {stage >= 3 && (
        <group>
          <mesh position={[-2.6, 0.7, 0]} castShadow>
            <boxGeometry args={[0.5, 1.4, 3.2]} />
            <meshStandardMaterial color="#9ca3af" flatShading />
          </mesh>
          <mesh position={[2.6, 0.7, 0]} castShadow>
            <boxGeometry args={[0.5, 1.4, 3.2]} />
            <meshStandardMaterial color="#9ca3af" flatShading />
          </mesh>
          <mesh position={[0, 1.4, 1.4]} castShadow>
            <cylinderGeometry args={[0.5, 0.6, 2.6, 8]} />
            <meshStandardMaterial color="#9ca3af" flatShading />
          </mesh>
        </group>
      )}

      {/* 段階4: 城（高い城壁＋大砲台） */}
      {stage >= 4 && (
        <group>
          {[-3.0, 3.0].map((x) => (
            <mesh key={x} position={[x, 1.6, 1.4]} castShadow>
              <cylinderGeometry args={[0.6, 0.7, 3.2, 8]} />
              <meshStandardMaterial color="#6b7280" flatShading />
            </mesh>
          ))}
        </group>
      )}

      {/* 段階5: 帝国城塞（中央塔＋旗） */}
      {stage >= 5 && (
        <group>
          <mesh position={[0, 2.2, 1.6]} castShadow>
            <cylinderGeometry args={[0.7, 0.9, 4.4, 8]} />
            <meshStandardMaterial color="#52525b" flatShading />
          </mesh>
          <mesh position={[0, 4.6, 1.6]}>
            <coneGeometry args={[0.8, 0.8, 8]} />
            <meshStandardMaterial color="#b91c1c" flatShading />
          </mesh>
          <mesh position={[0.5, 5.0, 1.6]}>
            <boxGeometry args={[0.6, 0.4, 0.05]} />
            <meshStandardMaterial color="#dc2626" flatShading />
          </mesh>
        </group>
      )}
    </group>
  );
}
