import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useProjection, type ScreenPos } from './screenProjection';
import zoneDefs from '../data/refillZones.json';

/**
 * 固定カメラのもとで補充ゾーンのワールド座標をスクリーン画素へ射影し、
 * DOMラベル（ZoneLabels）が参照できるようストアへ書き込む。
 * drei <Html> は等角カメラ下でスケール不具合があるため自前射影で代替。
 */
export function ScreenProjector() {
  const camera = useThree((s) => s.camera);
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  const setPos = useProjection((s) => s.setPos);

  useEffect(() => {
    camera.updateMatrixWorld();
    const v = new THREE.Vector3();
    const pos: ScreenPos = {};
    for (const z of zoneDefs as Array<{ zoneId: string; pos: number[] }>) {
      v.set(z.pos[0], 1.4, z.pos[1]).project(camera);
      pos[z.zoneId] = { x: (v.x * 0.5 + 0.5) * width, y: (-v.y * 0.5 + 0.5) * height };
    }
    setPos(pos);
  }, [camera, width, height, setPos]);

  return null;
}
