import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useCardFrame, type CardRuntime } from '../../../runtime';
import { createRNG } from '../utils/terrainMath';
import {
  createSnowflakeAtlasTexture,
  createBokehOrbTexture,
  createStarSpriteTexture,
} from '../utils/proceduralTextures';

export interface SnowfallSystemProps {
  skyColor: string;
  snowflakeCount: number;
  snowOrbCount: number;
  snowFallSpeed: number;
  seed: number;
  runtime: CardRuntime;
}

const skyDomeVertexShader = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const skyDomeFragmentShader = /* glsl */ `
  uniform vec3 uZenithColor;
  varying vec3 vWorldDir;
  void main() {
    float h = clamp(vWorldDir.y, -0.2, 1.0);
    float horizon = smoothstep(0.32, -0.04, h);
    vec3 horizonColor = mix(uZenithColor, vec3(0.035, 0.075, 0.145), 0.72);
    vec3 col = mix(uZenithColor, horizonColor, horizon * 0.65);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const starVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  uniform float uTime;
  varying float vTwinkle;
  void main() {
    vTwinkle = 0.65 + 0.35 * sin(uTime * 1.15 + aPhase);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aSize * vTwinkle * (200.0 / max(1.0, -mvPos.z)), 1.0, 7.5);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const starFragmentShader = /* glsl */ `
  uniform sampler2D uStarTex;
  varying float vTwinkle;
  void main() {
    vec4 tex = texture2D(uStarTex, gl_PointCoord);
    if (tex.a < 0.02) discard;
    gl_FragColor = vec4(vec3(0.9, 0.96, 1.0), tex.a * vTwinkle * 0.75);
  }
`;

const snowflakeVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aFallRate;
  attribute float aSpin;
  attribute float aVariant;
  attribute float aAlpha;

  uniform float uTime;
  uniform float uFallOffset;
  uniform float uYMin;
  uniform float uYSpan;

  varying float vAngle;
  varying float vVariant;
  varying float vAlpha;

  void main() {
    float rawY = position.y - uFallOffset * aFallRate;
    float wrappedY = mod(mod(rawY - uYMin, uYSpan) + uYSpan, uYSpan) + uYMin;

    float swayX = sin(uTime * 0.75 * aFallRate + aPhase) * 0.42;
    float swayZ = cos(uTime * 0.58 * aFallRate + aPhase * 1.3) * 0.28;

    vec3 worldPos = vec3(position.x + swayX, wrappedY, position.z + swayZ);

    float bottomFade = smoothstep(uYMin, uYMin + 1.2, wrappedY);
    float topFade = 1.0 - smoothstep(uYMin + uYSpan - 1.3, uYMin + uYSpan, wrappedY);
    vAlpha = aAlpha * bottomFade * topFade;

    vAngle = aPhase + uTime * aSpin;
    vVariant = aVariant;

    vec4 mvPos = modelViewMatrix * vec4(worldPos, 1.0);
    float dist = max(0.8, -mvPos.z);
    gl_PointSize = clamp(aSize * (340.0 / dist), 5.0, 84.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const snowflakeFragmentShader = /* glsl */ `
  uniform sampler2D uAtlas;
  varying float vAngle;
  varying float vVariant;
  varying float vAlpha;

  void main() {
    if (vAlpha <= 0.005) discard;
    vec2 centered = gl_PointCoord - 0.5;
    float c = cos(vAngle);
    float s = sin(vAngle);
    vec2 rotated = vec2(centered.x * c - centered.y * s, centered.x * s + centered.y * c) + 0.5;

    if (rotated.x < 0.0 || rotated.x > 1.0 || rotated.y < 0.0 || rotated.y > 1.0) discard;

    float colIdx = mod(vVariant, 2.0);
    float rowIdx = floor(vVariant / 2.0);
    vec2 cellUv = (rotated + vec2(colIdx, rowIdx)) * 0.5;

    vec4 tex = texture2D(uAtlas, cellUv);
    if (tex.a < 0.02) discard;

    gl_FragColor = vec4(tex.rgb, tex.a * vAlpha);
  }
`;

const bokehOrbVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aFallRate;
  attribute float aAlpha;

  uniform float uTime;
  uniform float uFallOffset;
  uniform float uYMin;
  uniform float uYSpan;

  varying float vAlpha;

  void main() {
    float rawY = position.y - uFallOffset * aFallRate;
    float wrappedY = mod(mod(rawY - uYMin, uYSpan) + uYSpan, uYSpan) + uYMin;

    float swayX = sin(uTime * 0.55 * aFallRate + aPhase) * 0.35;
    float swayZ = cos(uTime * 0.48 * aFallRate + aPhase) * 0.25;

    vec3 worldPos = vec3(position.x + swayX, wrappedY, position.z + swayZ);

    float bottomFade = smoothstep(uYMin, uYMin + 1.1, wrappedY);
    float topFade = 1.0 - smoothstep(uYMin + uYSpan - 1.2, uYMin + uYSpan, wrappedY);
    vAlpha = aAlpha * bottomFade * topFade;

    vec4 mvPos = modelViewMatrix * vec4(worldPos, 1.0);
    float dist = max(0.8, -mvPos.z);
    gl_PointSize = clamp(aSize * (250.0 / dist), 2.0, 82.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const bokehOrbFragmentShader = /* glsl */ `
  uniform sampler2D uOrbTex;
  varying float vAlpha;

  void main() {
    if (vAlpha <= 0.005) discard;
    vec4 tex = texture2D(uOrbTex, gl_PointCoord);
    if (tex.a < 0.01) discard;
    gl_FragColor = vec4(tex.rgb, tex.a * vAlpha);
  }
`;

export const SnowfallSystem: React.FC<SnowfallSystemProps> = ({
  skyColor,
  snowflakeCount,
  snowOrbCount,
  snowFallSpeed,
  seed,
  runtime,
}) => {
  const fallOffsetRef = useRef<number>(0);

  const snowflakeAtlas = useMemo(() => createSnowflakeAtlasTexture(), []);
  const bokehOrbTex = useMemo(() => createBokehOrbTexture(), []);
  const starTex = useMemo(() => createStarSpriteTexture(), []);

  useEffect(() => {
    fallOffsetRef.current = 0;
  }, [runtime.runId]);

  useEffect(() => {
    return () => {
      snowflakeAtlas.dispose();
      bokehOrbTex.dispose();
      starTex.dispose();
    };
  }, [snowflakeAtlas, bokehOrbTex, starTex]);

  const yMin = -2.3;
  const ySpan = 13.8;

  const skyDomeMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uZenithColor: { value: new THREE.Color(skyColor || '#02040a') },
      },
      vertexShader: skyDomeVertexShader,
      fragmentShader: skyDomeFragmentShader,
      side: THREE.BackSide,
      depthWrite: false,
    });
  }, [skyColor]);

  useEffect(() => {
    skyDomeMat.uniforms.uZenithColor.value.set(skyColor || '#02040a');
  }, [skyDomeMat, skyColor]);

  const starCount = runtime.quality === 'low' ? 350 : 780;
  const starGeo = useMemo(() => {
    const rng = createRNG(seed + 101);
    const pos = new Float32Array(starCount * 3);
    const sizes = new Float32Array(starCount);
    const phases = new Float32Array(starCount);

    for (let i = 0; i < starCount; i++) {
      const radius = 30 + rng() * 24;
      const theta = rng() * Math.PI * 2;
      const phi = rng() * Math.PI * 0.56;

      pos[i * 3 + 0] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = radius * Math.cos(phi) - 2.0;
      pos[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

      sizes[i] = rng() < 0.12 ? 2.4 + rng() * 1.4 : 0.8 + rng() * 1.1;
      phases[i] = rng() * Math.PI * 2;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    g.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    return g;
  }, [starCount, seed]);

  const starMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uStarTex: { value: starTex },
      },
      vertexShader: starVertexShader,
      fragmentShader: starFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, [starTex]);

  const flakeCount = Math.max(
    10,
    Math.min(320, runtime.quality === 'low' ? Math.round(snowflakeCount * 0.65) : snowflakeCount)
  );
  const flakeGeo = useMemo(() => {
    const rng = createRNG(seed + 202);
    const pos = new Float32Array(flakeCount * 3);
    const sizes = new Float32Array(flakeCount);
    const phases = new Float32Array(flakeCount);
    const fallRates = new Float32Array(flakeCount);
    const spins = new Float32Array(flakeCount);
    const variants = new Float32Array(flakeCount);
    const alphas = new Float32Array(flakeCount);

    for (let i = 0; i < flakeCount; i++) {
      const isForegroundHero = i < flakeCount * 0.14;
      const z = isForegroundHero ? 5.2 + rng() * 3.8 : -13.0 + rng() * 19.0;
      const x = isForegroundHero
        ? (rng() > 0.5 ? 1 : -1) * (2.2 + rng() * 8.0)
        : (rng() * 2 - 1) * 16.5;
      const y = yMin + rng() * ySpan;

      pos[i * 3 + 0] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;

      sizes[i] = isForegroundHero ? 1.05 + rng() * 0.72 : 0.45 + rng() * 0.72;
      phases[i] = rng() * Math.PI * 2;
      fallRates[i] = 0.65 + rng() * 0.7;
      spins[i] = (rng() - 0.5) * 0.9;
      variants[i] = Math.floor(rng() * 4);
      alphas[i] = isForegroundHero ? 0.78 + rng() * 0.2 : 0.58 + rng() * 0.38;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    g.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    g.setAttribute('aFallRate', new THREE.BufferAttribute(fallRates, 1));
    g.setAttribute('aSpin', new THREE.BufferAttribute(spins, 1));
    g.setAttribute('aVariant', new THREE.BufferAttribute(variants, 1));
    g.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
    return g;
  }, [flakeCount, seed, yMin, ySpan]);

  const flakeMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uFallOffset: { value: 0 },
        uYMin: { value: yMin },
        uYSpan: { value: ySpan },
        uAtlas: { value: snowflakeAtlas },
      },
      vertexShader: snowflakeVertexShader,
      fragmentShader: snowflakeFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, [snowflakeAtlas, yMin, ySpan]);

  const orbCount = Math.max(
    10,
    Math.min(480, runtime.quality === 'low' ? Math.round(snowOrbCount * 0.6) : snowOrbCount)
  );
  const orbGeo = useMemo(() => {
    const rng = createRNG(seed + 303);
    const pos = new Float32Array(orbCount * 3);
    const sizes = new Float32Array(orbCount);
    const phases = new Float32Array(orbCount);
    const fallRates = new Float32Array(orbCount);
    const alphas = new Float32Array(orbCount);

    for (let i = 0; i < orbCount; i++) {
      const isBigBokeh = i < orbCount * 0.11;
      const z = isBigBokeh ? 4.8 + rng() * 4.2 : -13.0 + rng() * 19.5;
      const x = isBigBokeh ? (rng() * 2 - 1) * 10.5 : (rng() * 2 - 1) * 16.8;
      const y = yMin + rng() * ySpan;

      pos[i * 3 + 0] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;

      sizes[i] = isBigBokeh ? 0.85 + rng() * 0.8 : 0.18 + rng() * 0.42;
      phases[i] = rng() * Math.PI * 2;
      fallRates[i] = 0.55 + rng() * 0.85;
      alphas[i] = isBigBokeh ? 0.26 + rng() * 0.22 : 0.3 + rng() * 0.38;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    g.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    g.setAttribute('aFallRate', new THREE.BufferAttribute(fallRates, 1));
    g.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
    return g;
  }, [orbCount, seed, yMin, ySpan]);

  const orbMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uFallOffset: { value: 0 },
        uYMin: { value: yMin },
        uYSpan: { value: ySpan },
        uOrbTex: { value: bokehOrbTex },
      },
      vertexShader: bokehOrbVertexShader,
      fragmentShader: bokehOrbFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, [bokehOrbTex, yMin, ySpan]);

  useEffect(() => {
    return () => {
      skyDomeMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      flakeGeo.dispose();
      flakeMat.dispose();
      orbGeo.dispose();
      orbMat.dispose();
    };
  }, [skyDomeMat, starGeo, starMat, flakeGeo, flakeMat, orbGeo, orbMat]);

  useCardFrame(runtime, ({ deltaSeconds, elapsedSeconds }) => {
    if (!runtime.reducedMotion) {
      fallOffsetRef.current += snowFallSpeed * deltaSeconds;
    }
    starMat.uniforms.uTime.value = elapsedSeconds;
    flakeMat.uniforms.uTime.value = elapsedSeconds;
    flakeMat.uniforms.uFallOffset.value = fallOffsetRef.current;
    orbMat.uniforms.uTime.value = elapsedSeconds;
    orbMat.uniforms.uFallOffset.value = fallOffsetRef.current;
  });

  return (
    <group>
      <mesh material={skyDomeMat}>
        <sphereGeometry args={[68, 28, 20]} />
      </mesh>
      <points geometry={starGeo} material={starMat} frustumCulled={false} />
      <points geometry={orbGeo} material={orbMat} frustumCulled={false} />
      <points geometry={flakeGeo} material={flakeMat} frustumCulled={false} />
    </group>
  );
};
