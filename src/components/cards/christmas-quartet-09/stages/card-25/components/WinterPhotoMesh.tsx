import React, { useMemo, useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { useCardFrame, type CardRuntime } from '../../../runtime';
import { wrapY } from '../../../shared/motionAndShaders';
import { getTerrainHeight, type UniverseItemLayout } from '../utils/terrainMath';
import { createRoundedPhotoMaterial } from '../utils/shaders';

export interface WinterPhotoMeshProps {
  item: UniverseItemLayout;
  runtime: CardRuntime;
  photoScale: number;
  cornerRadius: number;
  driftEnabled: boolean;
  driftSpeed: number;
  cloudCenterY: number;
  cloudHeight: number;
  wrapBuffer: number;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export const WinterPhotoMesh: React.FC<WinterPhotoMeshProps> = ({
  item,
  runtime,
  photoScale,
  cornerRadius,
  driftEnabled,
  driftSpeed,
  cloudCenterY,
  cloudHeight,
  wrapBuffer,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const driftOffsetRef = useRef<number>(0);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    driftOffsetRef.current = 0;
  }, [runtime.runId]);

  useEffect(() => {
    if (!item.content) return;
    let active = true;
    let loadedTexture: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');

    loader.load(
      item.content,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.generateMipmaps = true;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        loadedTexture = tex;
        setTexture(tex);
      },
      undefined,
      () => {
        // Ignore broken image URL gracefully
      }
    );

    return () => {
      active = false;
      if (loadedTexture) {
        loadedTexture.dispose();
      }
    };
  }, [item.content]);

  const cardAspect = 0.82;
  const clampedScale = Math.max(0.35, Math.min(2.0, photoScale));
  const cardWidth = 0.86 * clampedScale;
  const cardHeight = (0.86 / cardAspect) * clampedScale;

  const material = useMemo(() => {
    if (!texture) return null;
    return createRoundedPhotoMaterial(texture, cornerRadius, cardAspect, 1.0);
  }, [texture, cornerRadius]);

  useEffect(() => {
    return () => {
      if (material) {
        material.dispose();
      }
    };
  }, [material]);

  useEffect(() => {
    if (material) {
      material.uniforms.uCornerRadius.value = cornerRadius;
    }
  }, [material, cornerRadius]);

  useCardFrame(runtime, ({ deltaSeconds, elapsedSeconds }) => {
    if (!groupRef.current) return;

    if (driftEnabled && !runtime.reducedMotion) {
      driftOffsetRef.current += driftSpeed * deltaSeconds;
    }

    const localY = wrapY(
      item.position[1] - cloudCenterY,
      driftOffsetRef.current,
      cloudHeight,
      wrapBuffer
    );
    const wrappedY = cloudCenterY + localY;

    const amp = runtime.reducedMotion ? 0 : 0.1;
    const dy = Math.sin(elapsedSeconds * item.floatSpeed + item.phase) * amp;
    const dx = Math.cos(elapsedSeconds * item.floatSpeed * 0.68 + item.phase) * (amp * 0.3);
    const dRotZ =
      Math.sin(elapsedSeconds * item.floatSpeed * 0.48 + item.phase) *
      (runtime.reducedMotion ? 0 : 0.018);

    const worldX = item.position[0] + dx;
    const worldZ = item.position[2];
    const worldY = wrappedY + dy;
    groupRef.current.position.set(worldX, worldY, worldZ);
    groupRef.current.rotation.z = item.rotation[2] + dRotZ;

    const groundY = getTerrainHeight(worldX, worldZ);
    const minClearY = groundY + cardHeight * item.scale * 0.52 + 0.1;
    const yMaxWorld = cloudCenterY + cloudHeight * 0.5 + wrapBuffer;
    const bottomFade = smoothstep(minClearY, minClearY + 0.75, worldY);
    const topFade = 1.0 - smoothstep(yMaxWorld - 1.5, yMaxWorld - 0.15, worldY);
    const edgeOpacity = Math.max(0, Math.min(1, bottomFade * topFade));

    if (material) {
      material.uniforms.uOpacity.value = edgeOpacity;
    }
    groupRef.current.visible = Boolean(material) && edgeOpacity > 0.01;
  });

  return (
    <group ref={groupRef} position={item.position} rotation={item.rotation} scale={item.scale}>
      {material && (
        <mesh material={material}>
          <planeGeometry args={[cardWidth, cardHeight]} />
        </mesh>
      )}
    </group>
  );
};
