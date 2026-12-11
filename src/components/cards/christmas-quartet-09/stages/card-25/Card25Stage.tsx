import React, { useEffect, useRef, Suspense } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { CardCanvasBoundary, type CardEvent, type CardRuntime } from '../../runtime';
import type { Card25SyncedConfig } from '../../config';
import { SnowTerrain } from './components/SnowTerrain';
import { PineForest } from './components/PineForest';
import { VillageProps } from './components/VillageProps';
import { WishUniverseCloud } from './components/WishUniverseCloud';
import { SnowfallSystem } from './components/SnowfallSystem';

interface OrbitControlsHandle {
  target: THREE.Vector3;
  enableDamping: boolean;
  dampingFactor: number;
  rotateSpeed: number;
  zoomSpeed: number;
  enablePan: boolean;
  panSpeed: number;
  minDistance: number;
  maxDistance: number;
  minPolarAngle: number;
  maxPolarAngle: number;
  update: () => void;
}

interface Card25InnerProps {
  config: Card25SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
}

const Card25InnerScene: React.FC<Card25InnerProps> = ({
  config,
  runtime,
  emit,
}) => {
  const { controls, camera, viewport, gl } = useThree();
  const isDraggingRef = useRef<boolean>(false);

  useEffect(() => {
    if (controls) {
      const oc = controls as unknown as OrbitControlsHandle;
      oc.target.set(0, 1.38, -1.0);
      oc.enableDamping = true;
      oc.dampingFactor = 0.055;
      oc.rotateSpeed = 0.85;
      oc.zoomSpeed = 0.95;
      oc.enablePan = true;
      oc.panSpeed = 0.65;
      oc.minDistance = 4.0;
      oc.maxDistance = 24.0;
      oc.minPolarAngle = 0.14;
      oc.maxPolarAngle = Math.PI * 0.51;
      oc.update();
    }

    const domEl = gl.domElement;
    if (!domEl) return;

    domEl.style.touchAction = 'none';
    domEl.style.cursor = 'grab';

    const onDown = () => {
      isDraggingRef.current = true;
      domEl.style.cursor = 'grabbing';
    };
    const onUp = () => {
      isDraggingRef.current = false;
      domEl.style.cursor = 'grab';
    };

    domEl.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    return () => {
      domEl.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [controls, gl]);

  useEffect(() => {
    const aspect = viewport.width / Math.max(0.1, viewport.height);
    if (!isDraggingRef.current) {
      const targetDist =
        aspect < 0.55
          ? 19.2
          : aspect < 0.78
            ? 15.6
            : aspect < 1.15
              ? 13.4
              : 11.6;
      const targetCenter = new THREE.Vector3(0, 1.38, -1.0);
      const offset = camera.position.clone().sub(targetCenter);
      const curDist = offset.length();
      if (Math.abs(curDist - targetDist) > 0.35) {
        const dir = curDist > 0.01 ? offset.normalize() : new THREE.Vector3(0, 0.04, 1).normalize();
        camera.position.copy(targetCenter.clone().add(dir.multiplyScalar(targetDist)));
        camera.updateProjectionMatrix();
      }
    }
  }, [viewport.width, viewport.height, camera]);

  return (
    <group>
      <OrbitControls makeDefault enableDamping dampingFactor={0.055} />

      <ambientLight intensity={0.46} color="#b7d2f2" />
      <directionalLight position={[5, 11, 8]} intensity={1.05} color="#dbeafe" />
      <directionalLight position={[-6, 6, -9]} intensity={0.62} color="#7ea8d8" />
      <hemisphereLight args={['#a5c7ec', '#162338', 0.48]} />

      <SnowfallSystem
        skyColor={config.skyColor}
        snowflakeCount={config.snowflakeCount}
        snowOrbCount={config.snowOrbCount}
        snowFallSpeed={config.snowFallSpeed}
        seed={config.seed}
        runtime={runtime}
      />

      <SnowTerrain snowTerrainColor={config.snowTerrainColor} />
      <PineForest pineDensity={config.pineDensity} seed={config.seed} />

      <VillageProps
        visible={config.showVillageProps}
        cabinWindowGlow={config.cabinWindowGlow}
        runtime={runtime}
        emit={emit}
      />

      <WishUniverseCloud config={config} runtime={runtime} />
    </group>
  );
};

export interface Card25StageProps {
  config: Card25SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
}

export const Card25Stage: React.FC<Card25StageProps> = ({
  config,
  runtime,
  emit,
}) => {
  return (
    <CardCanvasBoundary fallbackTitle="Không thể tải Vũ trụ Giáng Sinh 3D (Card 25)">
      <div
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: config.skyColor,
        }}
      >
        <Canvas
          camera={{ fov: 55, position: [0, 0.92, 11.6] }}
          dpr={runtime.quality === 'low' ? [1, 1] : [1, 1.75]}
          gl={{
            antialias: runtime.quality !== 'low',
            powerPreference: runtime.quality === 'low' ? 'low-power' : 'high-performance',
          }}
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          <Suspense fallback={null}>
            <Card25InnerScene
              config={config}
              runtime={runtime}
              emit={emit}
            />
          </Suspense>
        </Canvas>
      </div>
    </CardCanvasBoundary>
  );
};
