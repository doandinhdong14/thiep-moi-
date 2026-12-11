import React, { useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { getTerrainHeight, SNOW_VALLEY_RADIUS } from '../utils/terrainMath';
import { createSnowTerrainTextures } from '../utils/proceduralTextures';

export interface SnowTerrainProps {
  snowTerrainColor: string;
}

function createSnowValleyGeometry(): THREE.BufferGeometry {
  const radialSegs = 120;
  const ringSegs = 54;

  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  positions.push(0, getTerrainHeight(0, 0), 0);
  uvs.push(0.5, 0.5);
  colors.push(1, 1, 1);

  for (let ring = 1; ring <= ringSegs; ring++) {
    const t = ring / ringSegs;
    const r = SNOW_VALLEY_RADIUS * Math.pow(t, 1.05);

    const fadeStart = 15.8;
    const fadeT = Math.max(0, Math.min(1, (r - fadeStart) / (SNOW_VALLEY_RADIUS - fadeStart)));
    const edgeShade = 1.0 - fadeT * fadeT * (3 - 2 * fadeT) * 0.985;

    for (let seg = 0; seg < radialSegs; seg++) {
      const theta = (seg / radialSegs) * Math.PI * 2;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;
      const y = getTerrainHeight(x, z);

      positions.push(x, y, z);
      uvs.push(x / (SNOW_VALLEY_RADIUS * 2) + 0.5, z / (SNOW_VALLEY_RADIUS * 2) + 0.5);
      colors.push(edgeShade, edgeShade, edgeShade);
    }
  }

  for (let seg = 0; seg < radialSegs; seg++) {
    const nextSeg = (seg + 1) % radialSegs;
    indices.push(0, 1 + nextSeg, 1 + seg);
  }

  for (let ring = 1; ring < ringSegs; ring++) {
    const rowA = 1 + (ring - 1) * radialSegs;
    const rowB = 1 + ring * radialSegs;
    for (let seg = 0; seg < radialSegs; seg++) {
      const nextSeg = (seg + 1) % radialSegs;
      const a0 = rowA + seg;
      const a1 = rowA + nextSeg;
      const b0 = rowB + seg;
      const b1 = rowB + nextSeg;
      indices.push(a0, a1, b1);
      indices.push(a0, b1, b0);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();

  return geo;
}

export const SnowTerrain: React.FC<SnowTerrainProps> = ({ snowTerrainColor }) => {
  const geometry = useMemo(() => createSnowValleyGeometry(), []);
  const { albedoMap, bumpMap } = useMemo(() => createSnowTerrainTextures(), []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      albedoMap.dispose();
      bumpMap.dispose();
    };
  }, [geometry, albedoMap, bumpMap]);

  const tintColor = useMemo(() => {
    const c = new THREE.Color(snowTerrainColor || '#5b7694');
    return c.lerp(new THREE.Color('#dbeafe'), 0.42);
  }, [snowTerrainColor]);

  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial
        map={albedoMap}
        bumpMap={bumpMap}
        bumpScale={0.075}
        color={tintColor}
        vertexColors
        roughness={0.82}
        metalness={0.04}
      />
    </mesh>
  );
};
