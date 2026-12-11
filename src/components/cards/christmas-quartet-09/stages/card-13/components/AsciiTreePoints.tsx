import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { useCardFrame, type CardRuntime } from '../../../runtime';
import type { Card13SyncedConfig } from '../../../config';
import { ATLAS_GRID_SIZE, createAsciiGlyphAtlas } from '../utils/glyphAtlas';
import { buildAsciiTreeGeometry, type TreePointCloudData } from '../utils/treeGeometry';

interface AsciiTreePointsProps {
  config: Card13SyncedConfig;
  runtime: CardRuntime;
  buildProgressRef: React.MutableRefObject<number>;
  pulseTimeRef: React.MutableRefObject<number>;
  onMetricsChange?: (metrics: TreePointCloudData['metrics']) => void;
}

const VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aGlyph;
  attribute float aReveal;
  attribute float aPhase;
  attribute float aTwinkle;
  attribute float aRole;

  uniform float uTime;
  uniform float uBuildProgress;
  uniform float uPixelRatio;
  uniform float uGlyphScale;
  uniform float uPulseAge;

  varying vec3 vColor;
  varying float vGlyph;
  varying float vAlpha;
  varying float vFrontier;
  varying float vBoost;

  void main() {
    vColor = color;
    vGlyph = aGlyph;

    float revealEdge = uBuildProgress * 1.05;
    float appear = smoothstep(aReveal - 0.055, aReveal + 0.015, revealEdge);

    float distToFront = abs(revealEdge - aReveal);
    float frontier = (1.0 - smoothstep(0.0, 0.065, distToFront)) * appear * step(uBuildProgress, 0.985);
    vFrontier = frontier;

    float twinkleWave = 0.5 + 0.5 * sin(uTime * (1.8 + aTwinkle * 3.2) + aPhase);
    float twinkleFactor = mix(1.0, 0.55 + 0.85 * twinkleWave, aTwinkle);

    float waveY = mix(-2.8, 3.4, clamp(uPulseAge * 0.85, 0.0, 1.0));
    float waveHit = exp(-pow((position.y - waveY) * 2.2, 2.0)) * step(0.001, uPulseAge) * (1.0 - smoothstep(0.9, 1.5, uPulseAge));

    vBoost = aTwinkle * 0.35 * twinkleWave + frontier * 0.65 + waveHit * 0.75;
    vAlpha = appear * mix(0.88, 1.0, twinkleFactor);

    vec3 pos = position;
    if (aRole == 1.0 || aRole == 2.0 || aRole == 3.0) {
      float sway = sin(uTime * 1.2 + position.y * 1.6 + aPhase) * 0.008;
      pos.x += sway;
      pos.z += cos(uTime * 1.1 + position.y * 1.4 + aPhase) * 0.008;
    }

    if (aRole == 4.0) {
      pos.y += sin(uTime * 2.0) * 0.015;
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float scaleBoost = 1.0 + frontier * 0.32 + waveHit * 0.38;
    float basePt = aSize * uGlyphScale * scaleBoost * (155.0 / max(1.2, -mvPosition.z));
    gl_PointSize = clamp(basePt * uPixelRatio, 3.0, 40.0) * appear;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform float uAtlasGrid;

  varying vec3 vColor;
  varying float vGlyph;
  varying float vAlpha;
  varying float vFrontier;
  varying float vBoost;

  void main() {
    if (vAlpha < 0.02) discard;

    float col = mod(floor(vGlyph + 0.5), uAtlasGrid);
    float row = floor(floor(vGlyph + 0.5) / uAtlasGrid);
    vec2 cellUv = (vec2(col, row) + gl_PointCoord) / uAtlasGrid;

    vec4 tex = texture2D(uAtlas, cellUv);
    if (tex.a < 0.26) discard;

    vec3 frontierCol = vec3(0.88, 1.0, 0.96);
    vec3 baseCol = mix(vColor, frontierCol, clamp(vFrontier * 0.85, 0.0, 1.0));
    vec3 finalCol = baseCol * (1.08 + vBoost);

    float outAlpha = clamp(tex.a * vAlpha, 0.0, 1.0);
    gl_FragColor = vec4(finalCol, outAlpha);
  }
`;

function createSoftGlowSpriteTexture(innerColor: string, midColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.32, midColor);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export const AsciiTreePoints: React.FC<AsciiTreePointsProps> = ({
  config,
  runtime,
  buildProgressRef,
  pulseTimeRef,
  onMetricsChange,
}) => {
  const { gl } = useThree();
  const pointsRef = useRef<THREE.Points>(null);
  const starHaloRef = useRef<THREE.Sprite>(null);
  const floorGlowRef = useRef<THREE.Mesh>(null);

  const qualityMultiplier = useMemo(() => {
    if (runtime.quality === 'low') return 0.55;
    if (runtime.quality === 'medium') return 0.8;
    return 1.0;
  }, [runtime.quality]);

  const atlasTexture = useMemo(() => createAsciiGlyphAtlas(config.asciiCharset), [config.asciiCharset]);

  useEffect(() => {
    return () => {
      atlasTexture.dispose();
    };
  }, [atlasTexture]);

  const starHaloTex = useMemo(
    () => createSoftGlowSpriteTexture('rgba(255, 250, 200, 0.92)', 'rgba(253, 224, 71, 0.28)'),
    []
  );
  const floorGlowTex = useMemo(
    () => createSoftGlowSpriteTexture('rgba(52, 211, 153, 0.28)', 'rgba(16, 185, 129, 0.08)'),
    []
  );

  useEffect(() => {
    return () => {
      starHaloTex.dispose();
      floorGlowTex.dispose();
    };
  }, [starHaloTex, floorGlowTex]);

  const treeData = useMemo(() => {
    return buildAsciiTreeGeometry(config, qualityMultiplier);
  }, [config, qualityMultiplier]);

  useEffect(() => {
    onMetricsChange?.(treeData.metrics);
  }, [treeData.metrics, onMetricsChange]);

  const geometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(treeData.positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(treeData.colors, 3));
    geom.setAttribute('aSize', new THREE.BufferAttribute(treeData.sizes, 1));
    geom.setAttribute('aGlyph', new THREE.BufferAttribute(treeData.glyphIndices, 1));
    geom.setAttribute('aReveal', new THREE.BufferAttribute(treeData.revealThresholds, 1));
    geom.setAttribute('aPhase', new THREE.BufferAttribute(treeData.twinklePhases, 1));
    geom.setAttribute('aTwinkle', new THREE.BufferAttribute(treeData.twinkleAmps, 1));
    geom.setAttribute('aRole', new THREE.BufferAttribute(treeData.roles, 1));
    geom.computeBoundingSphere();
    return geom;
  }, [treeData]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uBuildProgress: { value: 1 },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
        uGlyphScale: { value: config.glyphSize },
        uPulseAge: { value: 0 },
        uAtlas: { value: atlasTexture },
        uAtlasGrid: { value: ATLAS_GRID_SIZE },
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      vertexColors: true,
      transparent: true,
      depthWrite: true,
      depthTest: true,
      blending: THREE.NormalBlending,
    });
  }, [atlasTexture, gl, config.glyphSize]);

  useEffect(() => {
    return () => {
      shaderMaterial.dispose();
    };
  }, [shaderMaterial]);

  useCardFrame(runtime, ({ deltaSeconds, elapsedSeconds }) => {
    const mat = shaderMaterial;
    mat.uniforms.uTime.value = elapsedSeconds;
    mat.uniforms.uBuildProgress.value = buildProgressRef.current;
    mat.uniforms.uGlyphScale.value = config.glyphSize;
    mat.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);

    if (pulseTimeRef.current > 0) {
      pulseTimeRef.current += deltaSeconds;
      if (pulseTimeRef.current > 1.6) {
        pulseTimeRef.current = 0;
      }
    }
    mat.uniforms.uPulseAge.value = pulseTimeRef.current;

    if (starHaloRef.current) {
      const starVis = THREE.MathUtils.smoothstep(buildProgressRef.current, 0.78, 0.94);
      const pulse = 1 + Math.sin(elapsedSeconds * 2.5) * 0.08;
      starHaloRef.current.scale.setScalar(0.95 * pulse * starVis);
      starHaloRef.current.material.opacity = 0.75 * starVis;
    }
    if (floorGlowRef.current) {
      const floorVis = THREE.MathUtils.smoothstep(buildProgressRef.current, 0.05, 0.45);
      const matFloor = floorGlowRef.current.material as THREE.MeshBasicMaterial;
      matFloor.opacity = 0.65 * floorVis;
    }
  });

  const { metrics } = treeData;

  return (
    <group>
      <points ref={pointsRef} geometry={geometry} material={shaderMaterial} frustumCulled={false} />

      {config.starEnabled && (
        <sprite ref={starHaloRef} position={[0, metrics.starY, 0]}>
          <spriteMaterial
            map={starHaloTex}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            color={config.starColor}
          />
        </sprite>
      )}

      <mesh
        ref={floorGlowRef}
        position={[0, metrics.baseY - 0.02, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[metrics.treeRadius * 2.8, metrics.treeRadius * 2.8]} />
        <meshBasicMaterial
          map={floorGlowTex}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          color={config.foliageHighlightColor}
        />
      </mesh>
    </group>
  );
};
