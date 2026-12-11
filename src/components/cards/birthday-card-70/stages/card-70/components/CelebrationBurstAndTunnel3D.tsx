"use client";

import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import {
  createSeededRandom,
  easeOutCubic,
  useCardFrame,
  type CardRuntime,
} from '../../../runtime';
import { createBurstStickerTexture, type BurstStickerKind } from '../utils/textures3D';

export interface CelebrationBurstAndTunnel3DProps {
  runtime: CardRuntime;
  active: boolean;
  polaroidTextures: THREE.Texture[];
  confettiIntensity: number;
  tunnelSpeed: number;
  seed: number;
}

interface BurstParticleSeed {
  kindIdx: number;
  vx: number;
  vy: number;
  vz: number;
  spinSpeed: number;
  baseScale: number;
  delay: number;
  life: number;
}

interface PolaroidTunnelSeed {
  texIdx: number;
  angle: number;
  radialReach: number;
  yBias: number;
  initialPhase: number;
  rotZ: number;
  spinRate: number;
  baseScale: number;
}

const STICKER_KINDS: BurstStickerKind[] = ['heart', 'star', 'bow', 'spark'];

export const CelebrationBurstAndTunnel3D: React.FC<CelebrationBurstAndTunnel3DProps> = ({
  runtime,
  active,
  polaroidTextures,
  confettiIntensity,
  tunnelSpeed,
  seed,
}) => {
  const { viewport } = useThree();
  const celebrateAgeRef = useRef(0);
  const burstRefs = useRef<Array<THREE.Mesh | null>>([]);
  const polaroidRefs = useRef<Array<THREE.Mesh | null>>([]);

  const burstCount = useMemo(() => {
    const base = runtime.quality === 'low' ? 28 : 54;
    return Math.max(16, Math.round(base * confettiIntensity));
  }, [runtime.quality, confettiIntensity]);

  const tunnelCount = runtime.quality === 'low' ? 12 : 18;

  const stickerTex = useMemo(
    () => STICKER_KINDS.map((kind) => createBurstStickerTexture(kind)),
    []
  );

  useEffect(() => {
    return () => {
      stickerTex.forEach((t) => t.dispose());
    };
  }, [stickerTex]);

  const burstSeeds = useMemo<BurstParticleSeed[]>(() => {
    const rand = createSeededRandom(seed + 701);
    return Array.from({ length: burstCount }, (_, i) => {
      const theta = rand() * Math.PI * 2;
      const speed = 1.6 + rand() * 3.8;
      return {
        kindIdx: i % 4,
        vx: Math.cos(theta) * speed * (0.85 + rand() * 0.4),
        vy: Math.sin(theta) * speed * 0.85 + 0.55,
        vz: (rand() - 0.3) * 2.2,
        spinSpeed: (rand() - 0.5) * 6.0,
        baseScale: 0.22 + rand() * 0.24,
        delay: rand() * 0.14,
        life: 1.35 + rand() * 0.8,
      };
    });
  }, [burstCount, seed]);

  const tunnelSeeds = useMemo<PolaroidTunnelSeed[]>(() => {
    const rand = createSeededRandom(seed + 913);
    const texLen = Math.max(1, polaroidTextures.length);
    return Array.from({ length: tunnelCount }, (_, i) => {
      const quadrantBase = (i % 4) * (Math.PI * 0.5) + 0.22;
      const baseAngle = quadrantBase + rand() * (Math.PI * 0.38);
      return {
        texIdx: i % texLen,
        angle: baseAngle,
        radialReach: 2.35 + rand() * 1.65,
        yBias: (rand() - 0.5) * 0.28,
        initialPhase: i / tunnelCount,
        rotZ: (rand() - 0.5) * 0.68,
        spinRate: (rand() - 0.5) * 0.16,
        baseScale: 0.85 + rand() * 0.24,
      };
    });
  }, [tunnelCount, polaroidTextures.length, seed]);

  useEffect(() => {
    if (active) {
      celebrateAgeRef.current = 0;
    }
  }, [active, runtime.runId]);

  useCardFrame(runtime, ({ deltaSeconds }) => {
    if (!active) return;
    celebrateAgeRef.current += deltaSeconds;
    const t = celebrateAgeRef.current;

    const aspect = viewport.width / Math.max(0.1, viewport.height);
    const isPortrait = aspect < 1.0;
    const xBurstScale = isPortrait ? Math.max(0.55, aspect * 0.95) : 1.0;
    const xTunnelFactor = isPortrait ? Math.max(0.68, aspect * 1.15) : 1.42;
    const yTunnelFactor = isPortrait ? 1.05 : 0.68;
    const cardResponsiveScale = isPortrait ? 0.92 : 1.0;

    burstRefs.current.forEach((mesh, idx) => {
      const s = burstSeeds[idx];
      if (!mesh || !s) return;
      const localT = t - s.delay;
      if (localT <= 0 || localT >= s.life) {
        mesh.visible = false;
        return;
      }
      mesh.visible = true;
      const p = localT / s.life;
      const drag = 1 - Math.exp(-2.1 * localT);
      const px = s.vx * xBurstScale * (drag / 2.1);
      const py = s.vy * (drag / 2.1) - 0.65 * localT * localT;
      const pz = 0.6 + s.vz * (drag / 2.1);

      mesh.position.set(px, py, pz);
      mesh.rotation.z = s.spinSpeed * localT;
      const pop = Math.min(1, localT / 0.12);
      const fadeOut = p > 0.62 ? Math.max(0, 1 - (p - 0.62) / 0.38) : 1;
      mesh.scale.setScalar(s.baseScale * easeOutCubic(pop) * (0.8 + 0.2 * fadeOut));
      (mesh.material as THREE.MeshBasicMaterial).opacity = fadeOut;
    });

    polaroidRefs.current.forEach((mesh, idx) => {
      const s = tunnelSeeds[idx];
      if (!mesh || !s) return;

      const rawP = s.initialPhase + t * 0.145 * tunnelSpeed;
      const p = runtime.reducedMotion ? s.initialPhase : rawP - Math.floor(rawP);

      const globalFade = Math.min(1, Math.max(0, (t - 0.12) / 0.45));
      if (globalFade <= 0.01) {
        mesh.visible = false;
        return;
      }

      mesh.visible = true;
      const radialCurve = Math.pow(p, 1.15);
      const r = 0.2 + radialCurve * s.radialReach;
      const px = Math.cos(s.angle) * r * xTunnelFactor;
      const py = Math.sin(s.angle) * r * yTunnelFactor - 0.08 + s.yBias * radialCurve;
      const pz = -8.6 + p * 10.8;

      mesh.position.set(px, py, pz);
      mesh.rotation.set(
        Math.sin(p * Math.PI + idx) * 0.06,
        Math.cos(p * Math.PI + idx) * 0.08,
        s.rotZ + s.spinRate * t
      );

      const cardScale = s.baseScale * cardResponsiveScale * (0.42 + p * 0.92);
      mesh.scale.setScalar(cardScale);

      const fadeIn = Math.min(1, p / 0.16);
      const fadeOut = p > 0.82 ? Math.max(0, 1 - (p - 0.82) / 0.18) : 1;
      (mesh.material as THREE.MeshBasicMaterial).opacity = fadeIn * fadeOut * globalFade;
    });
  });

  if (!active) return null;

  return (
    <group>
      {burstSeeds.map((s, idx) => (
        <mesh
          key={`burst-${idx}`}
          ref={(el) => {
            burstRefs.current[idx] = el;
          }}
          visible={false}
          renderOrder={14}
        >
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            map={stickerTex[s.kindIdx]}
            transparent
            opacity={1}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {tunnelSeeds.map((s, idx) => (
        <mesh
          key={`polaroid-${idx}`}
          ref={(el) => {
            polaroidRefs.current[idx] = el;
          }}
          visible={false}
          renderOrder={10 + (idx % 4)}
        >
          <planeGeometry args={[1.18, 1.42]} />
          <meshBasicMaterial
            map={polaroidTextures[s.texIdx] ?? polaroidTextures[0] ?? null}
            transparent
            opacity={0}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
};
