import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { createRNG, getTerrainHeight } from '../utils/terrainMath';

export interface PineForestProps {
  pineDensity: number;
  seed: number;
}

function mergeColoredGeometries(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const parts = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  let totalVerts = 0;
  for (const g of parts) {
    totalVerts += g.getAttribute('position').count;
  }

  const pos = new Float32Array(totalVerts * 3);
  const norm = new Float32Array(totalVerts * 3);
  const col = new Float32Array(totalVerts * 3);

  let offset = 0;
  for (const g of parts) {
    const count = g.getAttribute('position').count;
    pos.set(g.getAttribute('position').array as Float32Array, offset * 3);
    norm.set(g.getAttribute('normal').array as Float32Array, offset * 3);
    col.set(g.getAttribute('color').array as Float32Array, offset * 3);
    offset += count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
  merged.setAttribute('color', new THREE.BufferAttribute(col, 3));
  merged.computeBoundingSphere();
  return merged;
}

function createSnowPineFoliageGeometry(): THREE.BufferGeometry {
  const tierCount = 6;
  const radialSegs = 28;
  const tiers: THREE.BufferGeometry[] = [];

  const pineDeep = new THREE.Color('#0c1b24');
  const pineMid = new THREE.Color('#172d3a');
  const snowFrost = new THREE.Color('#6f8dab');
  const snowBright = new THREE.Color('#b6cde4');

  for (let t = 0; t < tierCount; t++) {
    const progress = t / (tierCount - 1);
    const baseY = 0.24 + progress * 1.24;
    const tierHeight = 0.52 - progress * 0.2;
    const baseRadius = (0.64 - progress * 0.4) * (t === 0 ? 1.08 : 1.0);

    const cone = new THREE.ConeGeometry(baseRadius, tierHeight, radialSegs, 3, false);
    cone.translate(0, baseY + tierHeight * 0.5, 0);

    const posAttr = cone.getAttribute('position');
    const colorArr = new Float32Array(posAttr.count * 3);

    for (let i = 0; i < posAttr.count; i++) {
      let vx = posAttr.getX(i);
      let vy = posAttr.getY(i);
      let vz = posAttr.getZ(i);

      const radialDist = Math.hypot(vx, vz);
      const localH = (vy - baseY) / Math.max(0.01, tierHeight);
      const angle = Math.atan2(vz, vx);

      const branchFactor =
        1.0 + 0.21 * Math.cos(angle * 8 + t * 1.35) + 0.08 * Math.sin(angle * 16 - t);
      if (radialDist > 0.02) {
        vx *= branchFactor;
        vz *= branchFactor;
        const droop = (1.0 - localH) * 0.09 * Math.max(0, branchFactor - 0.88);
        vy -= droop;
      }

      posAttr.setXYZ(i, vx, vy, vz);

      const isOuter = radialDist > baseRadius * 0.45;
      const snowAmount = Math.max(
        0,
        Math.min(
          1,
          localH * 0.65 + (isOuter ? 0.35 : 0.05) + progress * 0.22 + (branchFactor - 1.0) * 0.7
        )
      );

      const c = new THREE.Color();
      if (vy <= baseY + 0.03 && !isOuter) {
        c.copy(pineDeep);
      } else if (snowAmount < 0.45) {
        c.lerpColors(pineDeep, pineMid, snowAmount / 0.45);
      } else if (snowAmount < 0.78) {
        c.lerpColors(pineMid, snowFrost, (snowAmount - 0.45) / 0.33);
      } else {
        c.lerpColors(snowFrost, snowBright, (snowAmount - 0.78) / 0.22);
      }

      colorArr[i * 3 + 0] = c.r;
      colorArr[i * 3 + 1] = c.g;
      colorArr[i * 3 + 2] = c.b;
    }

    cone.setAttribute('color', new THREE.BufferAttribute(colorArr, 3));
    cone.computeVertexNormals();
    tiers.push(cone);
  }

  return mergeColoredGeometries(tiers);
}

export const PineForest: React.FC<PineForestProps> = ({ pineDensity, seed }) => {
  const foliageRef = useRef<THREE.InstancedMesh>(null);
  const trunkRef = useRef<THREE.InstancedMesh>(null);

  const foliageGeo = useMemo(() => createSnowPineFoliageGeometry(), []);
  const trunkGeo = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.055, 0.11, 0.55, 7);
    g.translate(0, 0.24, 0);
    return g;
  }, []);

  useEffect(() => {
    return () => {
      foliageGeo.dispose();
      trunkGeo.dispose();
    };
  }, [foliageGeo, trunkGeo]);

  const treeTransforms = useMemo(() => {
    const rng = createRNG(seed + 713);
    const count = Math.max(30, Math.min(180, pineDensity));
    const list: Array<{
      x: number;
      y: number;
      z: number;
      scaleXZ: number;
      scaleY: number;
      rotY: number;
      tiltX: number;
      tiltZ: number;
      tint: THREE.Color;
    }> = [];

    for (let i = 0; i < count; i++) {
      let angle: number;
      let radius: number;

      if (i < count * 0.84) {
        const spread = 2.15;
        angle = -Math.PI * 0.5 + (rng() * 2 - 1) * spread;
        const layerT = rng();
        radius =
          layerT < 0.42
            ? 12.2 + rng() * 1.9
            : layerT < 0.8
            ? 14.0 + rng() * 2.1
            : 15.8 + rng() * 2.4;
      } else {
        const side = i % 2 === 0 ? 1 : -1;
        angle = Math.PI * 0.5 + side * (0.68 + rng() * 0.72);
        radius = 14.2 + rng() * 2.8;
      }

      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = getTerrainHeight(x, z) - 0.1;

      const baseScale = 0.54 + rng() * 0.52;
      const scaleXZ = baseScale * (0.9 + rng() * 0.22);
      const scaleY = baseScale * (0.9 + rng() * 0.3);

      const shade = 0.78 + rng() * 0.22;
      const tint = new THREE.Color(shade * 0.94, shade * 0.98, shade * 1.06);

      list.push({
        x,
        y,
        z,
        scaleXZ,
        scaleY,
        rotY: rng() * Math.PI * 2,
        tiltX: (rng() - 0.5) * 0.06,
        tiltZ: (rng() - 0.5) * 0.06,
        tint,
      });
    }

    return list;
  }, [pineDensity, seed]);

  useEffect(() => {
    if (!foliageRef.current || !trunkRef.current) return;

    const dummy = new THREE.Object3D();
    treeTransforms.forEach((tree, idx) => {
      dummy.position.set(tree.x, tree.y, tree.z);
      dummy.rotation.set(tree.tiltX, tree.rotY, tree.tiltZ);
      dummy.scale.set(tree.scaleXZ, tree.scaleY, tree.scaleXZ);
      dummy.updateMatrix();

      foliageRef.current!.setMatrixAt(idx, dummy.matrix);
      foliageRef.current!.setColorAt(idx, tree.tint);
      trunkRef.current!.setMatrixAt(idx, dummy.matrix);
    });

    foliageRef.current.instanceMatrix.needsUpdate = true;
    if (foliageRef.current.instanceColor) {
      foliageRef.current.instanceColor.needsUpdate = true;
    }
    trunkRef.current.instanceMatrix.needsUpdate = true;
  }, [treeTransforms]);

  return (
    <group>
      <instancedMesh
        ref={foliageRef}
        args={[foliageGeo, undefined, treeTransforms.length]}
        frustumCulled={false}
      >
        <meshStandardMaterial vertexColors roughness={0.86} metalness={0.02} />
      </instancedMesh>
      <instancedMesh
        ref={trunkRef}
        args={[trunkGeo, undefined, treeTransforms.length]}
        frustumCulled={false}
      >
        <meshStandardMaterial color="#2a221f" roughness={0.95} />
      </instancedMesh>
    </group>
  );
};
