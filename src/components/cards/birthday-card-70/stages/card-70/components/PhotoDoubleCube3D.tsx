"use client";

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import {
  easeInOutQuad,
  easeOutCubic,
  useCardFrame,
  type CardRuntime,
} from '../../../runtime';
import type { Card70Phase } from '../utils/card70Math';

export interface PhotoDoubleCube3DProps {
  runtime: CardRuntime;
  phase: Card70Phase;
  photoTextures: THREE.Texture[];
  focusTexture: THREE.Texture | null;
  spinSpeed: number;
  autoPeek: boolean;
  onSelectCube: () => void;
  onFocusComplete: () => void;
}

interface FaceDef {
  normal: [number, number, number];
  rotation: [number, number, number];
}

const CUBE_FACES: FaceDef[] = [
  { normal: [0, 0, 1], rotation: [0, 0, 0] },
  { normal: [0, 0, -1], rotation: [0, Math.PI, 0] },
  { normal: [1, 0, 0], rotation: [0, Math.PI / 2, 0] },
  { normal: [-1, 0, 0], rotation: [0, -Math.PI / 2, 0] },
  { normal: [0, 1, 0], rotation: [-Math.PI / 2, 0, 0] },
  { normal: [0, -1, 0], rotation: [Math.PI / 2, 0, 0] },
];

const OUTER_SIZE = 1.38;
const INNER_SIZE = 0.66;

export const PhotoDoubleCube3D: React.FC<PhotoDoubleCube3DProps> = ({
  runtime,
  phase,
  photoTextures,
  focusTexture,
  spinSpeed,
  autoPeek,
  onSelectCube,
  onFocusComplete,
}) => {
  const { gl } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const cubeGroupRef = useRef<THREE.Group>(null);
  const innerCubeRef = useRef<THREE.Group>(null);
  const outerFaceRefs = useRef<Array<THREE.Mesh | null>>([]);
  const focusCardRef = useRef<THREE.Mesh>(null);
  const focusMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const [hovered, setHovered] = useState(false);
  const explodeAmountRef = useRef(0);
  const focusTimerRef = useRef(0);
  const focusDoneRef = useRef(false);
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);

  const faceMats = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const tex = photoTextures[i % Math.max(1, photoTextures.length)] ?? null;
      return new THREE.MeshBasicMaterial({
        map: tex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 1,
      });
    });
  }, [photoTextures]);

  const innerFaceMats = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const tex = photoTextures[(i + 2) % Math.max(1, photoTextures.length)] ?? null;
      return new THREE.MeshBasicMaterial({
        map: tex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 1,
      });
    });
  }, [photoTextures]);

  const focusTex =
    focusTexture ?? photoTextures[1 % Math.max(1, photoTextures.length)] ?? photoTextures[0] ?? null;

  useEffect(() => {
    return () => {
      faceMats.forEach((m) => m.dispose());
      innerFaceMats.forEach((m) => m.dispose());
    };
  }, [faceMats, innerFaceMats]);

  useEffect(() => {
    if (phase === 'cube') {
      focusTimerRef.current = 0;
      focusDoneRef.current = false;
      explodeAmountRef.current = 0;
      if (cubeGroupRef.current) {
        cubeGroupRef.current.visible = true;
        cubeGroupRef.current.scale.setScalar(1);
        cubeGroupRef.current.rotation.set(0.32, 0.58, 0);
      }
      if (focusCardRef.current) {
        focusCardRef.current.visible = false;
        focusCardRef.current.scale.setScalar(1);
        focusCardRef.current.rotation.set(0, 0, 0);
      }
    } else if (phase === 'focus') {
      focusTimerRef.current = 0;
      focusDoneRef.current = false;
    }
  }, [phase, runtime.runId]);

  useEffect(() => {
    if (phase !== 'cube') return;
    gl.domElement.style.cursor = hovered ? 'pointer' : 'grab';
  }, [hovered, phase, gl.domElement]);

  useCardFrame(runtime, ({ deltaSeconds, elapsedSeconds }) => {
    if (phase !== 'cube' && phase !== 'focus') return;

    if (phase === 'cube') {
      const targetExplode =
        hovered || (autoPeek && Math.sin(elapsedSeconds * 1.4) > 0.25) ? 1 : 0;
      const damp = runtime.reducedMotion ? 1 : 1 - Math.exp(-8.5 * deltaSeconds);
      explodeAmountRef.current += (targetExplode - explodeAmountRef.current) * damp;

      const extraDist = explodeAmountRef.current * 0.62;
      const halfOuter = OUTER_SIZE * 0.5;

      for (let i = 0; i < 6; i++) {
        const mesh = outerFaceRefs.current[i];
        const def = CUBE_FACES[i];
        if (!mesh) continue;
        const dist = halfOuter + extraDist;
        mesh.position.set(def.normal[0] * dist, def.normal[1] * dist, def.normal[2] * dist);
        faceMats[i].opacity = 1;
      }

      if (cubeGroupRef.current && !runtime.reducedMotion) {
        cubeGroupRef.current.rotation.y += deltaSeconds * spinSpeed * 0.9;
        cubeGroupRef.current.rotation.x = 0.34 + Math.sin(elapsedSeconds * 0.65) * 0.32;
        cubeGroupRef.current.position.y = Math.sin(elapsedSeconds * 1.5) * 0.05;
      }

      if (innerCubeRef.current && !runtime.reducedMotion) {
        innerCubeRef.current.rotation.y -= deltaSeconds * spinSpeed * 1.15;
        innerCubeRef.current.rotation.x += deltaSeconds * spinSpeed * 0.55;
      }
      return;
    }

    focusTimerRef.current += deltaSeconds;
    const t = focusTimerRef.current;

    if (runtime.reducedMotion) {
      if (!focusDoneRef.current) {
        focusDoneRef.current = true;
        onFocusComplete();
      }
      return;
    }

    if (cubeGroupRef.current) {
      const collapseP = Math.min(1, t / 0.38);
      const easeC = easeInOutQuad(collapseP);
      cubeGroupRef.current.scale.setScalar(Math.max(0.001, 1 - easeC * 0.35));
      cubeGroupRef.current.rotation.y += deltaSeconds * 2.4;
      cubeGroupRef.current.visible = collapseP < 0.98;
      faceMats.forEach((m) => {
        m.opacity = 1 - easeC;
      });
      innerFaceMats.forEach((m) => {
        m.opacity = 1 - easeC;
      });
    }

    if (focusCardRef.current && focusMatRef.current) {
      focusCardRef.current.visible = true;
      if (t < 0.85) {
        const appearP = Math.min(1, t / 0.45);
        const s = 0.72 + easeOutCubic(appearP) * 0.32;
        focusCardRef.current.scale.setScalar(s);
        focusCardRef.current.position.set(0, -0.05, 0.2);
        focusCardRef.current.rotation.set(0, 0, 0);
        focusMatRef.current.opacity = Math.min(1, appearP * 1.4);
      } else {
        const zoomP = Math.min(1, (t - 0.85) / 0.55);
        const ez = easeInOutQuad(zoomP);
        const s = 1.04 + ez * 4.9;
        focusCardRef.current.scale.setScalar(s);
        focusCardRef.current.position.set(0, -0.05, 0.2 + ez * 2.2);
        focusCardRef.current.rotation.set(0, 0, -ez * 0.42);
        focusMatRef.current.opacity = Math.max(0, 1 - zoomP * 1.12);
      }
    }

    if (t >= 1.42 && !focusDoneRef.current) {
      focusDoneRef.current = true;
      onFocusComplete();
    }
  });

  if (phase !== 'cube' && phase !== 'focus') return null;

  return (
    <group ref={rootRef} position={[0, -0.24, 0]}>
      <group
        ref={cubeGroupRef}
        onPointerOver={(e) => {
          if (phase !== 'cube') return;
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
        }}
        onPointerDown={(e) => {
          if (phase !== 'cube') return;
          pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          if (phase !== 'cube' || !pointerDownPosRef.current) return;
          const dist = Math.hypot(
            e.clientX - pointerDownPosRef.current.x,
            e.clientY - pointerDownPosRef.current.y
          );
          pointerDownPosRef.current = null;
          if (dist < 16) {
            e.stopPropagation();
            onSelectCube();
          }
        }}
      >
        {CUBE_FACES.map((def, i) => (
          <mesh
            key={`outer-${i}`}
            ref={(el) => {
              outerFaceRefs.current[i] = el;
            }}
            position={[
              def.normal[0] * OUTER_SIZE * 0.5,
              def.normal[1] * OUTER_SIZE * 0.5,
              def.normal[2] * OUTER_SIZE * 0.5,
            ]}
            rotation={def.rotation}
            material={faceMats[i]}
          >
            <planeGeometry args={[OUTER_SIZE, OUTER_SIZE]} />
          </mesh>
        ))}

        <group ref={innerCubeRef}>
          {CUBE_FACES.map((def, i) => (
            <mesh
              key={`inner-${i}`}
              position={[
                def.normal[0] * INNER_SIZE * 0.5,
                def.normal[1] * INNER_SIZE * 0.5,
                def.normal[2] * INNER_SIZE * 0.5,
              ]}
              rotation={def.rotation}
              material={innerFaceMats[i]}
            >
              <planeGeometry args={[INNER_SIZE, INNER_SIZE]} />
            </mesh>
          ))}
        </group>
      </group>

      <mesh ref={focusCardRef} visible={false} renderOrder={12}>
        <planeGeometry args={[1.65, 1.65]} />
        <meshBasicMaterial
          ref={focusMatRef}
          map={focusTex}
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};
