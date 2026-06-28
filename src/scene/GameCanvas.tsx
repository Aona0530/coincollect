import { Canvas } from '@react-three/fiber';
import { OrthographicCamera } from '@react-three/drei';
import { Base } from './Base';
import { GameLoop } from '../engine/GameLoop';
import { EnemyLayer } from './EnemyLayer';
import { AllyLayer } from './AllyLayer';
import { ProjectileLayer } from './ProjectileLayer';
import { CoinLayer } from './CoinLayer';
import { PlayerController } from './PlayerController';
import { SlotLayer } from './SlotLayer';
import { TurretLayer } from './TurretLayer';
import { RefillZoneLayer } from './RefillZoneLayer';
import { ScreenProjector } from './ScreenProjector';

/**
 * フィールドの座標系（XZ平面で2Dロジックを完結させる）:
 *   - 拠点は +Z 側 (z=6 付近)
 *   - 敵は -Z 側から +Z へ進軍してくる
 *   - x は左右
 * カメラは斜め見下ろしの等角投影（オルソ）。
 */
function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[24, 24]} />
      <meshStandardMaterial color="#3f5c3a" flatShading />
    </mesh>
  );
}

export function GameCanvas() {
  return (
    <Canvas shadows dpr={[1, 2]}>
      {/* 等角投影カメラ：斜め上から見下ろす */}
      <OrthographicCamera
        makeDefault
        position={[14, 16, 20]}
        zoom={42}
        near={-100}
        far={200}
        onUpdate={(c) => c.lookAt(0, 0, 2)}
      />

      <ambientLight intensity={0.6} />
      <directionalLight
        position={[10, 18, 8]}
        intensity={1.1}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
      />

      <Ground />
      <Base />

      {/* エンジン駆動・射影（描画なし） */}
      <GameLoop />
      <ScreenProjector />

      {/* 設置・補充の固定オブジェクト層 */}
      <SlotLayer />
      <RefillZoneLayer />
      <TurretLayer />

      {/* 毎フレーム更新されるエンティティ層 */}
      <PlayerController />
      <AllyLayer />
      <EnemyLayer />
      <ProjectileLayer />
      <CoinLayer />
    </Canvas>
  );
}
