"use client";

import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { easeOutCubic, useCardFrame, type CardRuntime } from '../../../runtime';
import type { Card70Phase } from '../utils/card70Math';
import { createGlowSpriteTexture, createSpongeCrossSectionTexture } from '../utils/textures3D';

export interface BirthdayPhotoCake3DProps {
  runtime: CardRuntime;
  phase: Card70Phase;
  photoTextures: THREE.Texture[];
  topCapTexture: THREE.Texture | null;
  bottomCapTexture: THREE.Texture | null;
  candleTexture: THREE.Texture | null;
  spinSpeed: number;
  flameColor: string;
  spongeColor: string;
  cutsDone: number;
  cutsRequired: number;
  blowProgressRef: React.MutableRefObject<number>;
  splitProgressRef: React.MutableRefObject<number>;
  cakeOpacityRef: React.MutableRefObject<number>;
  onBlowComplete: () => void;
  onSplitComplete: () => void;
}

const WEDGE_COUNT = 8;
const SLICE_ANGLE = (Math.PI * 2) / WEDGE_COUNT;

const BOTTOM_R = 1.62;
const BOTTOM_H = 0.72;
const BOTTOM_Y = -0.34;

const TOP_R = 0.96;
const TOP_H = 0.56;
const TOP_Y = 0.30;

const CANDLE_BASE_Y = TOP_Y + TOP_H * 0.5;
const CANDLE_H = 0.54;
const CANDLE_R = 0.042;

function createTopCapSectorGeometry(
  radius: number,
  height: number,
  wedgeIndex: number,
  segments = 10
): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];

  const y = height * 0.5;
  const worldOffset = wedgeIndex * SLICE_ANGLE;

  for (let s = 0; s < segments; s++) {
    const t0 = (s / segments) * SLICE_ANGLE;
    const t1 = ((s + 1) / segments) * SLICE_ANGLE;

    const w0 = worldOffset + t0;
    const w1 = worldOffset + t1;

    positions.push(0, y, 0);
    normals.push(0, 1, 0);
    uvs.push(0.5, 0.5);

    positions.push(radius * Math.sin(t0), y, radius * Math.cos(t0));
    normals.push(0, 1, 0);
    uvs.push(0.5 + 0.5 * Math.sin(w0), 0.5 - 0.5 * Math.cos(w0));

    positions.push(radius * Math.sin(t1), y, radius * Math.cos(t1));
    normals.push(0, 1, 0);
    uvs.push(0.5 + 0.5 * Math.sin(w1), 0.5 - 0.5 * Math.cos(w1));
  }

  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  return geo;
}

function createBottomCapSectorGeometry(
  radius: number,
  height: number,
  segments = 10
): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const y = -height * 0.5;

  for (let s = 0; s < segments; s++) {
    const t0 = (s / segments) * SLICE_ANGLE;
    const t1 = ((s + 1) / segments) * SLICE_ANGLE;

    positions.push(0, y, 0);
    normals.push(0, -1, 0);
    uvs.push(0.5, 0.5);

    positions.push(radius * Math.sin(t1), y, radius * Math.cos(t1));
    normals.push(0, -1, 0);
    uvs.push(0.5 + 0.5 * Math.sin(t1), 0.5 + 0.5 * Math.cos(t1));

    positions.push(radius * Math.sin(t0), y, radius * Math.cos(t0));
    normals.push(0, -1, 0);
    uvs.push(0.5 + 0.5 * Math.sin(t0), 0.5 + 0.5 * Math.cos(t0));
  }

  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  return geo;
}

function createFlameGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = t * 0.19;
    const r = Math.sin(Math.pow(t, 0.65) * Math.PI) * 0.048 * (1 - t * 0.25);
    pts.push(new THREE.Vector2(Math.max(0.0005, r), y));
  }
  return new THREE.LatheGeometry(pts, 16);
}

interface TierWedgeData {
  index: number;
  midAngle: number;
  sideGeo: THREE.CylinderGeometry;
  topGeo: THREE.BufferGeometry;
  bottomGeo: THREE.BufferGeometry;
  sideMat: THREE.MeshStandardMaterial;
}

export const BirthdayPhotoCake3D: React.FC<BirthdayPhotoCake3DProps> = ({
  runtime,
  phase,
  photoTextures,
  topCapTexture,
  bottomCapTexture,
  candleTexture,
  spinSpeed,
  flameColor,
  spongeColor,
  blowProgressRef,
  splitProgressRef,
  cakeOpacityRef,
  onBlowComplete,
  onSplitComplete,
}) => {
  const cakeRootRef = useRef<THREE.Group>(null);
  const bottomWedgeRefs = useRef<Array<THREE.Group | null>>([]);
  const topWedgeRefs = useRef<Array<THREE.Group | null>>([]);
  const cutWallRefs = useRef<THREE.Mesh[]>([]);
  const flameGroupRef = useRef<THREE.Group>(null);
  const flameLightRef = useRef<THREE.PointLight>(null);
  const flameSpriteRef = useRef<THREE.Sprite>(null);
  const windGroupRef = useRef<THREE.Group>(null);
  const windStreakRefs = useRef<Array<THREE.Mesh | null>>([]);
  const smokeRefs = useRef<Array<THREE.Mesh | null>>([]);

  const enterTimerRef = useRef(0);
  const blowDoneRef = useRef(false);
  const splitDoneRef = useRef(false);
  const smokeAgeRef = useRef(0);

  const visible =
    phase === 'cake' ||
    phase === 'blowing' ||
    phase === 'cutting' ||
    phase === 'splitting' ||
    phase === 'letter' ||
    phase === 'closing' ||
    (phase === 'celebrate' && cakeOpacityRef.current > 0.01);

  const spongeTex = useMemo(() => createSpongeCrossSectionTexture(spongeColor), [spongeColor]);
  const glowTex = useMemo(() => createGlowSpriteTexture('#fff2ba'), []);
  const flameGeo = useMemo(() => createFlameGeometry(), []);

  const spongeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: spongeTex,
        roughness: 0.78,
        metalness: 0.04,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 1,
      }),
    [spongeTex]
  );

  const bottomUndersideMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#f4d5d2',
        roughness: 0.72,
        transparent: true,
        opacity: 1,
      }),
    []
  );

  const topCapMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: topCapTexture,
        roughness: 0.55,
        metalness: 0.05,
        transparent: true,
        opacity: 1,
      }),
    [topCapTexture]
  );

  const lowerTopCapMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: bottomCapTexture ?? topCapTexture,
        roughness: 0.55,
        metalness: 0.05,
        transparent: true,
        opacity: 1,
      }),
    [bottomCapTexture, topCapTexture]
  );

  const candleMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: candleTexture,
        color: candleTexture ? '#ffffff' : '#2d1e22',
        roughness: 0.35,
        metalness: 0.15,
        transparent: true,
        opacity: 1,
      }),
    [candleTexture]
  );

  const bottomWedges = useMemo<TierWedgeData[]>(() => {
    const count = Math.max(1, photoTextures.length);
    return Array.from({ length: WEDGE_COUNT }, (_, i) => {
      const tex = photoTextures[i % count] ?? null;
      return {
        index: i,
        midAngle: (i + 0.5) * SLICE_ANGLE,
        sideGeo: new THREE.CylinderGeometry(BOTTOM_R, BOTTOM_R, BOTTOM_H, 10, 1, true, 0, SLICE_ANGLE),
        topGeo: createTopCapSectorGeometry(BOTTOM_R, BOTTOM_H, i, 10),
        bottomGeo: createBottomCapSectorGeometry(BOTTOM_R, BOTTOM_H, 10),
        sideMat: new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.45,
          metalness: 0.05,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 1,
        }),
      };
    });
  }, [photoTextures]);

  const topWedges = useMemo<TierWedgeData[]>(() => {
    const count = Math.max(1, photoTextures.length);
    return Array.from({ length: WEDGE_COUNT }, (_, i) => {
      const tex = photoTextures[(i + 3) % count] ?? null;
      return {
        index: i,
        midAngle: (i + 0.5) * SLICE_ANGLE,
        sideGeo: new THREE.CylinderGeometry(TOP_R, TOP_R, TOP_H, 10, 1, true, 0, SLICE_ANGLE),
        topGeo: createTopCapSectorGeometry(TOP_R, TOP_H, i, 10),
        bottomGeo: createBottomCapSectorGeometry(TOP_R, TOP_H, 10),
        sideMat: new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.45,
          metalness: 0.05,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 1,
        }),
      };
    });
  }, [photoTextures]);

  useEffect(() => {
    return () => {
      spongeTex.dispose();
      glowTex.dispose();
      flameGeo.dispose();
      spongeMat.dispose();
      bottomUndersideMat.dispose();
      topCapMat.dispose();
      lowerTopCapMat.dispose();
      candleMat.dispose();
      bottomWedges.forEach((w) => {
        w.sideGeo.dispose();
        w.topGeo.dispose();
        w.bottomGeo.dispose();
        w.sideMat.dispose();
      });
      topWedges.forEach((w) => {
        w.sideGeo.dispose();
        w.topGeo.dispose();
        w.bottomGeo.dispose();
        w.sideMat.dispose();
      });
    };
  }, [
    spongeTex,
    glowTex,
    flameGeo,
    spongeMat,
    bottomUndersideMat,
    topCapMat,
    lowerTopCapMat,
    candleMat,
    bottomWedges,
    topWedges,
  ]);

  useEffect(() => {
    if (phase === 'cake') {
      enterTimerRef.current = 0;
      blowDoneRef.current = false;
      splitDoneRef.current = false;
      smokeAgeRef.current = 0;
      blowProgressRef.current = 0;
      splitProgressRef.current = 0;
      cakeOpacityRef.current = 1;
      if (cakeRootRef.current) {
        cakeRootRef.current.rotation.y = 0.25;
      }
    } else if (phase === 'blowing') {
      blowDoneRef.current = false;
      blowProgressRef.current = 0;
      smokeAgeRef.current = 0;
      cakeOpacityRef.current = 1;
    } else if (phase === 'cutting') {
      blowProgressRef.current = 1;
      splitProgressRef.current = 0;
      splitDoneRef.current = false;
      cakeOpacityRef.current = 1;
    } else if (phase === 'splitting') {
      splitDoneRef.current = false;
      splitProgressRef.current = 0;
      cakeOpacityRef.current = 1;
    } else if (phase === 'letter') {
      splitProgressRef.current = 1;
      cakeOpacityRef.current = 1;
    }
  }, [phase, runtime.runId, blowProgressRef, splitProgressRef, cakeOpacityRef]);

  cutWallRefs.current = [];
  const registerCutWall = (el: THREE.Mesh | null) => {
    if (el) cutWallRefs.current.push(el);
  };

  useCardFrame(runtime, ({ deltaSeconds, elapsedSeconds }) => {
    if (!cakeRootRef.current) return;

    if (phase === 'cake') {
      enterTimerRef.current = Math.min(1, enterTimerRef.current + deltaSeconds / 0.55);
      const s = runtime.reducedMotion ? 1 : 0.85 + easeOutCubic(enterTimerRef.current) * 0.15;
      cakeRootRef.current.scale.setScalar(s);
    } else {
      cakeRootRef.current.scale.setScalar(1);
    }

    if (
      !runtime.reducedMotion &&
      (phase === 'cake' || phase === 'blowing' || phase === 'cutting')
    ) {
      const speedFactor = phase === 'cutting' ? 0.35 : 1.0;
      cakeRootRef.current.rotation.y += deltaSeconds * spinSpeed * speedFactor;
    }

    const isLitPhase = phase === 'cake' || phase === 'blowing';
    if (phase === 'blowing') {
      blowProgressRef.current = Math.min(
        1,
        blowProgressRef.current + deltaSeconds / (runtime.reducedMotion ? 0.25 : 0.95)
      );
      if (blowProgressRef.current >= 1 && !blowDoneRef.current) {
        blowDoneRef.current = true;
        onBlowComplete();
      }
    }

    const blowP = blowProgressRef.current;
    if (flameGroupRef.current) {
      if (isLitPhase && blowP < 0.78) {
        flameGroupRef.current.visible = true;
        const flick = Math.sin(elapsedSeconds * 24) * 0.08 + Math.cos(elapsedSeconds * 17) * 0.05;
        const shrink = phase === 'blowing' ? Math.max(0, 1 - blowP / 0.78) : 1;
        flameGroupRef.current.scale.set(
          (1 + flick * 0.6) * shrink,
          (1 + flick * 1.3) * shrink,
          (1 + flick * 0.6) * shrink
        );
        flameGroupRef.current.rotation.z =
          phase === 'blowing' ? -0.9 * easeOutCubic(blowP) : flick * 0.35;
        if (flameLightRef.current) {
          flameLightRef.current.intensity = (1.35 + flick * 2.2) * shrink;
        }
        if (flameSpriteRef.current) {
          flameSpriteRef.current.material.opacity = 0.75 * shrink * cakeOpacityRef.current;
        }
      } else {
        flameGroupRef.current.visible = false;
        if (flameLightRef.current) flameLightRef.current.intensity = 0;
      }
    }

    if (windGroupRef.current) {
      const showWind = phase === 'blowing' && blowP > 0.02 && blowP < 0.96;
      windGroupRef.current.visible = showWind;
      if (showWind) {
        windStreakRefs.current.forEach((mesh, idx) => {
          if (!mesh) return;
          const delay = idx * 0.07;
          const localP = Math.max(0, Math.min(1, (blowP - delay) / 0.68));
          const xPos = -3.1 + localP * 5.6;
          mesh.position.x = xPos;
          const mat = mesh.material as THREE.MeshBasicMaterial;
          mat.opacity = Math.sin(localP * Math.PI) * 0.62;
        });
      }
    }

    const showSmoke =
      (phase === 'blowing' && blowP >= 0.75) || (phase === 'cutting' && smokeAgeRef.current < 2.2);
    if (showSmoke) {
      smokeAgeRef.current += deltaSeconds;
      smokeRefs.current.forEach((mesh, idx) => {
        if (!mesh) return;
        const p = ((smokeAgeRef.current + idx * 0.25) % 1.8) / 1.8;
        const fade = Math.max(0, 1 - smokeAgeRef.current / 2.2);
        mesh.visible = fade > 0.02;
        mesh.position.set(
          Math.sin(p * 6 + idx) * 0.08 + p * 0.14,
          CANDLE_BASE_Y + CANDLE_H + 0.08 + p * 0.75,
          Math.cos(p * 4 + idx) * 0.04
        );
        mesh.scale.setScalar(0.5 + p * 1.4);
        (mesh.material as THREE.MeshBasicMaterial).opacity = Math.sin(p * Math.PI) * 0.35 * fade;
      });
    } else {
      smokeRefs.current.forEach((m) => {
        if (m) m.visible = false;
      });
    }

    if (phase === 'splitting') {
      splitProgressRef.current = Math.min(
        1,
        splitProgressRef.current + deltaSeconds / (runtime.reducedMotion ? 0.2 : 1.05)
      );
      if (splitProgressRef.current >= 1 && !splitDoneRef.current) {
        splitDoneRef.current = true;
        onSplitComplete();
      }
    }

    const sp = easeOutCubic(splitProgressRef.current);
    const showInnerCutWalls = sp > 0.008;
    cutWallRefs.current.forEach((m) => {
      m.visible = showInnerCutWalls;
    });

    bottomWedgeRefs.current.forEach((grp, i) => {
      if (!grp) return;
      const mid = bottomWedges[i].midAngle;
      const dist = sp * 0.56;
      grp.position.set(Math.sin(mid) * dist, BOTTOM_Y, Math.cos(mid) * dist);
      grp.rotation.set(0, i * SLICE_ANGLE, 0);
      grp.rotateOnWorldAxis(
        new THREE.Vector3(Math.cos(mid), 0, -Math.sin(mid)).normalize(),
        sp * 0.09
      );
    });

    topWedgeRefs.current.forEach((grp, i) => {
      if (!grp) return;
      const mid = topWedges[i].midAngle;
      const dist = sp * 0.42;
      grp.position.set(Math.sin(mid) * dist, TOP_Y + sp * 0.03, Math.cos(mid) * dist);
      grp.rotation.set(0, i * SLICE_ANGLE, 0);
      grp.rotateOnWorldAxis(
        new THREE.Vector3(Math.cos(mid), 0, -Math.sin(mid)).normalize(),
        sp * 0.07
      );
    });

    if (phase === 'celebrate' || phase === 'closing') {
      if (phase === 'celebrate') {
        cakeOpacityRef.current = Math.max(0, cakeOpacityRef.current - deltaSeconds / 0.45);
      }
    } else {
      cakeOpacityRef.current = 1;
    }

    const op = cakeOpacityRef.current;
    spongeMat.opacity = op;
    bottomUndersideMat.opacity = op;
    topCapMat.opacity = op;
    lowerTopCapMat.opacity = op;
    candleMat.opacity = op;
    bottomWedges.forEach((w) => {
      w.sideMat.opacity = op;
    });
    topWedges.forEach((w) => {
      w.sideMat.opacity = op;
    });
    cakeRootRef.current.visible = op > 0.01;
  });

  if (!visible) return null;

  return (
    <group ref={cakeRootRef} position={[0, -0.38, 0]}>
      {bottomWedges.map((w, idx) => (
        <group
          key={`bot-${idx}`}
          ref={(el) => {
            bottomWedgeRefs.current[idx] = el;
          }}
          position={[0, BOTTOM_Y, 0]}
          rotation={[0, idx * SLICE_ANGLE, 0]}
        >
          <mesh geometry={w.sideGeo} material={w.sideMat} />
          <mesh geometry={w.topGeo} material={lowerTopCapMat} />
          <mesh geometry={w.bottomGeo} material={bottomUndersideMat} />
          <mesh
            ref={registerCutWall}
            position={[0, 0, BOTTOM_R * 0.5]}
            rotation={[0, -Math.PI / 2, 0]}
            material={spongeMat}
            visible={false}
          >
            <planeGeometry args={[BOTTOM_R, BOTTOM_H]} />
          </mesh>
          <mesh
            ref={registerCutWall}
            position={[
              BOTTOM_R * 0.5 * Math.sin(SLICE_ANGLE),
              0,
              BOTTOM_R * 0.5 * Math.cos(SLICE_ANGLE),
            ]}
            rotation={[0, SLICE_ANGLE + Math.PI / 2, 0]}
            material={spongeMat}
            visible={false}
          >
            <planeGeometry args={[BOTTOM_R, BOTTOM_H]} />
          </mesh>
        </group>
      ))}

      {topWedges.map((w, idx) => (
        <group
          key={`top-${idx}`}
          ref={(el) => {
            topWedgeRefs.current[idx] = el;
          }}
          position={[0, TOP_Y, 0]}
          rotation={[0, idx * SLICE_ANGLE, 0]}
        >
          <mesh geometry={w.sideGeo} material={w.sideMat} />
          <mesh geometry={w.topGeo} material={topCapMat} />
          <mesh geometry={w.bottomGeo} material={bottomUndersideMat} />
          <mesh
            ref={registerCutWall}
            position={[0, 0, TOP_R * 0.5]}
            rotation={[0, -Math.PI / 2, 0]}
            material={spongeMat}
            visible={false}
          >
            <planeGeometry args={[TOP_R, TOP_H]} />
          </mesh>
          <mesh
            ref={registerCutWall}
            position={[
              TOP_R * 0.5 * Math.sin(SLICE_ANGLE),
              0,
              TOP_R * 0.5 * Math.cos(SLICE_ANGLE),
            ]}
            rotation={[0, SLICE_ANGLE + Math.PI / 2, 0]}
            material={spongeMat}
            visible={false}
          >
            <planeGeometry args={[TOP_R, TOP_H]} />
          </mesh>
        </group>
      ))}

      <group position={[0, CANDLE_BASE_Y, 0]}>
        <mesh position={[0, CANDLE_H * 0.5, 0]} material={candleMat}>
          <cylinderGeometry args={[CANDLE_R, CANDLE_R, CANDLE_H, 16]} />
        </mesh>
        <mesh position={[0, CANDLE_H + 0.024, 0]}>
          <cylinderGeometry args={[0.007, 0.008, 0.052, 8]} />
          <meshBasicMaterial color="#1f1718" transparent opacity={1} />
        </mesh>

        <group ref={flameGroupRef} position={[0, CANDLE_H + 0.04, 0]}>
          <mesh geometry={flameGeo}>
            <meshBasicMaterial color={flameColor} transparent opacity={0.94} />
          </mesh>
          <mesh geometry={flameGeo} scale={[0.56, 0.65, 0.56]} position={[0, 0.015, 0]}>
            <meshBasicMaterial color="#fffbe0" transparent opacity={0.98} />
          </mesh>
          <sprite ref={flameSpriteRef} position={[0, 0.09, 0]} scale={[0.48, 0.48, 1]}>
            <spriteMaterial
              map={glowTex}
              transparent
              opacity={0.75}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>
          <pointLight
            ref={flameLightRef}
            position={[0, 0.12, 0.05]}
            color={flameColor}
            intensity={1.4}
            distance={4.2}
          />
        </group>
      </group>

      <group ref={windGroupRef} visible={false}>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh
            key={`wind-${i}`}
            ref={(el) => {
              windStreakRefs.current[i] = el;
            }}
            position={[-2.5, 0.35 + i * 0.19, 1.65]}
            renderOrder={15}
          >
            <planeGeometry args={[1.75 - (i % 2) * 0.35, 0.028]} />
            <meshBasicMaterial color="#c4dff8" transparent opacity={0} depthWrite={false} />
          </mesh>
        ))}
      </group>

      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={`smoke-${i}`}
          ref={(el) => {
            smokeRefs.current[i] = el;
          }}
          visible={false}
        >
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshBasicMaterial color="#e8dce0" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};
