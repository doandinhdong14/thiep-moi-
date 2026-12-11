import React, { useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { useCardFrame, type CardRuntime } from '../../../runtime';
import type { Card13SyncedConfig } from '../../../config';

interface StarrySnowSkyProps {
  config: Card13SyncedConfig;
  runtime: CardRuntime;
}

const SNOW_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aFallSpeed;
  attribute float aKind;

  uniform float uTime;
  uniform float uPixelRatio;

  varying float vAlpha;
  varying float vKind;

  void main() {
    vKind = aKind;
    vec3 pos = position;

    if (aKind > 0.5) {
      float span = 10.0;
      pos.y = mod(position.y - uTime * aFallSpeed + 4.5, span) - 4.5;
      pos.x += sin(uTime * 0.65 + aPhase) * 0.28;
      pos.z += cos(uTime * 0.55 + aPhase * 1.3) * 0.28;
      vAlpha = 0.55 + 0.35 * sin(uTime * 1.8 + aPhase);
    } else {
      vAlpha = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * (1.2 + aFallSpeed) + aPhase));
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = clamp(aSize * uPixelRatio * (120.0 / max(1.0, -mvPosition.z)), 1.5, 22.0);
  }
`;

const SNOW_FRAGMENT_SHADER = /* glsl */ `
  varying float vAlpha;
  varying float vKind;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float core = smoothstep(0.5, 0.0, d);
    float sparkle = pow(core, vKind > 0.5 ? 1.8 : 2.4);

    vec3 starTint = mix(vec3(0.78, 0.90, 1.0), vec3(1.0, 0.97, 0.88), vKind * 0.4);
    gl_FragColor = vec4(starTint, sparkle * vAlpha);
  }
`;

function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const StarrySnowSky: React.FC<StarrySnowSkyProps> = ({ config, runtime }) => {
  const { gl } = useThree();

  const effectiveCount = useMemo(() => {
    if (!config.snowEnabled) return 120;
    const mult = runtime.quality === 'low' ? 0.5 : runtime.quality === 'medium' ? 0.75 : 1.0;
    return Math.max(80, Math.round(config.snowCount * mult));
  }, [config.snowEnabled, config.snowCount, runtime.quality]);

  const snowGeometry = useMemo(() => {
    const rng = createRng(131525);
    const positions = new Float32Array(effectiveCount * 3);
    const sizes = new Float32Array(effectiveCount);
    const phases = new Float32Array(effectiveCount);
    const speeds = new Float32Array(effectiveCount);
    const kinds = new Float32Array(effectiveCount);

    for (let i = 0; i < effectiveCount; i++) {
      const isSnow = config.snowEnabled && i % 2 === 0;
      kinds[i] = isSnow ? 1.0 : 0.0;

      if (isSnow) {
        const radius = 1.6 + rng() * 6.5;
        const angle = rng() * Math.PI * 2;
        positions[i * 3] = Math.cos(angle) * radius;
        positions[i * 3 + 1] = (rng() - 0.5) * 10.0;
        positions[i * 3 + 2] = Math.sin(angle) * radius;
        sizes[i] = 0.55 + rng() * 0.9;
        speeds[i] = 0.25 + rng() * 0.45;
      } else {
        const r = 13.0 + rng() * 5.0;
        const theta = rng() * Math.PI * 2;
        const phi = Math.acos(2 * rng() - 1);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.cos(phi);
        positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
        sizes[i] = 1.1 + rng() * 1.9;
        speeds[i] = 0.4 + rng() * 1.6;
      }

      phases[i] = rng() * Math.PI * 2;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geom.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geom.setAttribute('aFallSpeed', new THREE.BufferAttribute(speeds, 1));
    geom.setAttribute('aKind', new THREE.BufferAttribute(kinds, 1));
    return geom;
  }, [effectiveCount, config.snowEnabled]);

  useEffect(() => {
    return () => {
      snowGeometry.dispose();
    };
  }, [snowGeometry]);

  const snowMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      },
      vertexShader: SNOW_VERTEX_SHADER,
      fragmentShader: SNOW_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, [gl]);

  useEffect(() => {
    return () => {
      snowMaterial.dispose();
    };
  }, [snowMaterial]);

  useCardFrame(runtime, ({ elapsedSeconds }) => {
    snowMaterial.uniforms.uTime.value = elapsedSeconds;
    snowMaterial.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);
  });

  return (
    <group>
      <points geometry={snowGeometry} material={snowMaterial} frustumCulled={false} />
    </group>
  );
};
