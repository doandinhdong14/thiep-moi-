import * as THREE from 'three';
import { flipUvVertexShader } from '../../../shared/motionAndShaders';

const winterTextCoreFragmentShader = /* glsl */ `
  uniform sampler2D map;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    if (uOpacity <= 0.002) discard;
    vec2 uv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
    vec4 tex = texture2D(map, uv);
    float crispAlpha = smoothstep(0.08, 0.72, tex.a);
    if (crispAlpha < 0.01) discard;
    gl_FragColor = vec4(tex.rgb * uColor, crispAlpha * uOpacity);
  }
`;

const winterTextHaloFragmentShader = /* glsl */ `
  uniform sampler2D map;
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uGlowIntensity;
  varying vec2 vUv;

  void main() {
    if (uOpacity <= 0.002 || uGlowIntensity <= 0.001) discard;
    vec2 uv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
    vec4 tex = texture2D(map, uv);
    if (tex.a < 0.003) discard;

    float energy = clamp(uGlowIntensity, 0.0, 2.5) * 1.05;
    float haloAlpha = clamp(tex.a * 1.15, 0.0, 1.0) * uOpacity;
    gl_FragColor = vec4(uColor * energy, haloAlpha);
  }
`;

const roundedPhotoFragmentShader = /* glsl */ `
  uniform sampler2D map;
  uniform float uOpacity;
  uniform float uCornerRadius;
  uniform float uAspect;
  varying vec2 vUv;

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    if (uOpacity <= 0.002) discard;
    vec2 uv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);

    vec2 centered = (uv - 0.5) * vec2(uAspect, 1.0);
    vec2 halfSize = vec2(uAspect * 0.5, 0.5);
    float r = clamp(uCornerRadius, 0.0, 0.25);
    float dist = sdRoundedBox(centered, halfSize, r);

    float edgeAlpha = 1.0 - smoothstep(-0.008, 0.008, dist);
    if (edgeAlpha < 0.005) discard;

    vec4 tex = texture2D(map, uv);
    gl_FragColor = vec4(tex.rgb, tex.a * edgeAlpha * uOpacity);
  }
`;

export function createWinterTextCoreMaterial(
  texture: THREE.Texture,
  color = '#FFFFFF',
  opacity = 1.0
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      map: { value: texture },
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
    },
    vertexShader: flipUvVertexShader,
    fragmentShader: winterTextCoreFragmentShader,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });
}

export function createWinterTextHaloMaterial(
  texture: THREE.Texture,
  glowColor = '#7DD3FC',
  opacity = 1.0,
  glowIntensity = 1.05
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      map: { value: texture },
      uColor: { value: new THREE.Color(glowColor) },
      uOpacity: { value: opacity },
      uGlowIntensity: { value: glowIntensity },
    },
    vertexShader: flipUvVertexShader,
    fragmentShader: winterTextHaloFragmentShader,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

export function createRoundedPhotoMaterial(
  texture: THREE.Texture,
  cornerRadius = 0.08,
  aspect = 0.8,
  opacity = 1.0
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      map: { value: texture },
      uOpacity: { value: opacity },
      uCornerRadius: { value: cornerRadius },
      uAspect: { value: aspect },
    },
    vertexShader: flipUvVertexShader,
    fragmentShader: roundedPhotoFragmentShader,
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });
}
