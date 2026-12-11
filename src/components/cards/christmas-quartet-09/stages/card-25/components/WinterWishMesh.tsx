import React, { useMemo, useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { useCardFrame, type CardRuntime } from '../../../runtime';
import { wrapY } from '../../../shared/motionAndShaders';
import { getTerrainHeight, type UniverseItemLayout } from '../utils/terrainMath';
import { createWinterTextDualTextures } from '../utils/proceduralTextures';
import { createWinterTextCoreMaterial, createWinterTextHaloMaterial } from '../utils/shaders';

export interface WinterWishMeshProps {
  item: UniverseItemLayout;
  runtime: CardRuntime;
  textColor: string;
  glowEnabled: boolean;
  glowIntensity: number;
  glowSpread: number;
  glowColor: string;
  textScale: number;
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

export const WinterWishMesh: React.FC<WinterWishMeshProps> = ({
  item,
  runtime,
  textColor,
  glowEnabled,
  glowIntensity,
  glowSpread,
  glowColor,
  textScale,
  driftEnabled,
  driftSpeed,
  cloudCenterY,
  cloudHeight,
  wrapBuffer,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const haloMeshRef = useRef<THREE.Mesh>(null);
  const driftOffsetRef = useRef<number>(0);
  const [fontReady, setFontReady] = useState(false);

  useEffect(() => {
    driftOffsetRef.current = 0;
  }, [runtime.runId]);

  useEffect(() => {
    if (typeof document !== 'undefined' && document.fonts) {
      document.fonts.ready.then(() => setFontReady(true));
    }
  }, []);

  const { coreTexture, haloTexture, aspect, textFillRatio } = useMemo(() => {
    return createWinterTextDualTextures(item.content, textColor, glowSpread);
  }, [item.content, textColor, glowSpread, fontReady]);

  const coreMaterial = useMemo(
    () => createWinterTextCoreMaterial(coreTexture, '#FFFFFF', 1.0),
    [coreTexture]
  );

  const haloMaterial = useMemo(
    () => createWinterTextHaloMaterial(haloTexture, glowColor, 1.0, glowIntensity),
    [haloTexture, glowColor, glowIntensity]
  );

  useEffect(() => {
    return () => {
      coreTexture.dispose();
      haloTexture.dispose();
      coreMaterial.dispose();
      haloMaterial.dispose();
    };
  }, [coreTexture, haloTexture, coreMaterial, haloMaterial]);

  const targetGlyphHeight = 0.205 * Math.max(0.45, Math.min(2.2, textScale));
  const baseHeight = targetGlyphHeight / Math.max(0.2, textFillRatio);
  const planeWidth = baseHeight * aspect;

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
    const dx = Math.cos(elapsedSeconds * item.floatSpeed * 0.72 + item.phase) * (amp * 0.35);
    const dRotZ =
      Math.sin(elapsedSeconds * item.floatSpeed * 0.5 + item.phase) *
      (runtime.reducedMotion ? 0 : 0.02);

    const worldX = item.position[0] + dx;
    const worldZ = item.position[2];
    const worldY = wrappedY + dy;

    groupRef.current.position.set(worldX, worldY, worldZ);
    groupRef.current.rotation.z = item.rotation[2] + dRotZ;

    const groundY = getTerrainHeight(worldX, worldZ);
    const minClearY = groundY + baseHeight * item.scale * 0.25 + 0.14;
    const yMaxWorld = cloudCenterY + cloudHeight * 0.5 + wrapBuffer;
    const bottomFade = smoothstep(minClearY, minClearY + 0.65, worldY);
    const topFade = 1.0 - smoothstep(yMaxWorld - 1.5, yMaxWorld - 0.15, worldY);
    const edgeOpacity = Math.max(0, Math.min(1, bottomFade * topFade));

    coreMaterial.uniforms.uOpacity.value = edgeOpacity;

    const effectiveGlow = glowEnabled && glowIntensity > 0 ? glowIntensity : 0.0;
    haloMaterial.uniforms.uGlowIntensity.value = effectiveGlow;
    haloMaterial.uniforms.uOpacity.value = edgeOpacity;
    haloMaterial.uniforms.uColor.value.set(glowColor || '#7DD3FC');

    if (haloMeshRef.current) {
      haloMeshRef.current.visible = effectiveGlow > 0 && edgeOpacity > 0.01;
    }
    groupRef.current.visible = edgeOpacity > 0.01;
  });

  return (
    <group ref={groupRef} position={item.position} rotation={item.rotation} scale={item.scale}>
      <mesh
        ref={haloMeshRef}
        material={haloMaterial}
        position={[0, 0, -0.004]}
        renderOrder={1}
        visible={glowEnabled && glowIntensity > 0}
      >
        <planeGeometry args={[planeWidth, baseHeight]} />
      </mesh>
      <mesh material={coreMaterial} position={[0, 0, 0.004]} renderOrder={2}>
        <planeGeometry args={[planeWidth, baseHeight]} />
      </mesh>
    </group>
  );
};
