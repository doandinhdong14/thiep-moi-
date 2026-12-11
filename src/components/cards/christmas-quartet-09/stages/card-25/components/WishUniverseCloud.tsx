import React, { useMemo, useRef, useEffect } from 'react';
import type * as THREE from 'three';
import { useCardFrame, type CardRuntime } from '../../../runtime';
import type { Card25SyncedConfig } from '../../../config';
import { generateChristmasUniverseLayout } from '../utils/terrainMath';
import { WinterWishMesh } from './WinterWishMesh';
import { WinterPhotoMesh } from './WinterPhotoMesh';

export interface WishUniverseCloudProps {
  config: Card25SyncedConfig;
  runtime: CardRuntime;
}

export const WishUniverseCloud: React.FC<WishUniverseCloudProps> = ({ config, runtime }) => {
  const spinGroupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    if (spinGroupRef.current) {
      spinGroupRef.current.rotation.y = 0;
    }
  }, [runtime.runId]);

  const layout = useMemo(() => {
    return generateChristmasUniverseLayout({
      wishes: config.wishes,
      photoUrls: config.photos,
      textCount: config.textCount,
      photoCount: config.photoCount,
      seed: config.seed,
    });
  }, [config.wishes, config.photos, config.textCount, config.photoCount, config.seed]);

  useCardFrame(runtime, ({ deltaSeconds }) => {
    if (spinGroupRef.current && !runtime.reducedMotion) {
      const radPerSec = (config.cloudSpinSpeed * Math.PI) / 180;
      spinGroupRef.current.rotation.y += radPerSec * deltaSeconds;
    }
  });

  const effectiveDrift = config.driftEnabled && config.driftSpeed > 0;

  return (
    <group ref={spinGroupRef}>
      {layout.textItems.map((item) => (
        <WinterWishMesh
          key={item.id}
          item={item}
          runtime={runtime}
          textColor={config.textColor}
          glowEnabled={config.glowEnabled}
          glowIntensity={config.glowIntensity}
          glowSpread={config.glowSpread}
          glowColor={config.glowColor}
          textScale={config.textScale}
          driftEnabled={effectiveDrift}
          driftSpeed={config.driftSpeed}
          cloudCenterY={layout.cloudCenterY}
          cloudHeight={layout.cloudHeight}
          wrapBuffer={layout.wrapBuffer}
        />
      ))}

      {layout.photoItems.map((item) => (
        <WinterPhotoMesh
          key={item.id}
          item={item}
          runtime={runtime}
          photoScale={config.photoScale}
          cornerRadius={config.photoCornerRadius}
          driftEnabled={effectiveDrift}
          driftSpeed={config.driftSpeed}
          cloudCenterY={layout.cloudCenterY}
          cloudHeight={layout.cloudHeight}
          wrapBuffer={layout.wrapBuffer}
        />
      ))}
    </group>
  );
};
