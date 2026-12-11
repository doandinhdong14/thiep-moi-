import * as THREE from 'three';
import type { Card13SyncedConfig } from '../../../config';
import { GLYPH_SLOTS } from './glyphAtlas';

export interface TreePointCloudData {
  count: number;
  positions: Float32Array;
  colors: Float32Array;
  sizes: Float32Array;
  glyphIndices: Float32Array;
  revealThresholds: Float32Array;
  twinklePhases: Float32Array;
  twinkleAmps: Float32Array;
  roles: Float32Array;
  metrics: {
    baseY: number;
    trunkTopY: number;
    treeTipY: number;
    starY: number;
    captionY: number;
    treeHeight: number;
    treeRadius: number;
  };
}

function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface RawGlyphPoint {
  x: number;
  y: number;
  z: number;
  r: number;
  g: number;
  b: number;
  size: number;
  glyph: number;
  reveal: number;
  phase: number;
  twinkle: number;
  role: number;
}

export function evaluatePineRadius(
  hNorm: number,
  theta: number,
  maxRadius: number,
  tierCount: number
): number {
  const clampedH = Math.min(1, Math.max(0, hNorm));
  const baseCone = maxRadius * Math.pow(1 - clampedH * 0.96, 0.88);
  const tierFloat = clampedH * tierCount;
  const tierIdx = Math.floor(tierFloat);
  const tierLocal = tierFloat - tierIdx;
  const tierFlare = 0.7 + 0.34 * Math.pow(1 - tierLocal, 0.65);
  const flute = 0.91 + 0.11 * Math.cos(theta * 8 + tierIdx * 0.95);
  const tipTaper = clampedH > 0.92 ? 1 - ((clampedH - 0.92) / 0.08) * 0.72 : 1;
  return Math.max(0.03, baseCone * tierFlare * flute * tipTaper);
}

function appendAsciiGiftBox(
  points: RawGlyphPoint[],
  rng: () => number,
  center: [number, number, number],
  size: [number, number, number],
  yawRad: number,
  boxColorHex: string,
  ribbonColorHex: string,
  revealBase: number
) {
  const [cx, baseY, cz] = center;
  const [w, h, d] = size;
  const halfW = w * 0.5;
  const halfD = d * 0.5;

  const boxCol = new THREE.Color(boxColorHex);
  const boxDark = boxCol.clone().multiplyScalar(0.75);
  const ribbonCol = new THREE.Color(ribbonColorHex);
  const cosY = Math.cos(yawRad);
  const sinY = Math.sin(yawRad);

  const pushBoxGlyph = (lx: number, ly: number, lz: number, isRibbon: boolean, sizeMult = 1.0) => {
    const wx = cx + lx * cosY - lz * sinY;
    const wz = cz + lx * sinY + lz * cosY;
    const wy = baseY + ly;
    const c = isRibbon
      ? ribbonCol
      : boxDark.clone().lerp(boxCol, 0.45 + 0.55 * (ly / Math.max(0.01, h)));
    points.push({
      x: wx,
      y: wy,
      z: wz,
      r: c.r,
      g: c.g,
      b: c.b,
      size: 0.64 * sizeMult,
      glyph: GLYPH_SLOTS.giftStart + Math.floor(rng() * GLYPH_SLOTS.giftChars.length),
      reveal: revealBase + (ly / Math.max(0.01, h)) * 0.1 + rng() * 0.04,
      phase: rng() * Math.PI * 2,
      twinkle: isRibbon ? 0.35 : 0.12,
      role: 5,
    });
  };

  const step = 0.056;
  const nx = Math.max(4, Math.round(w / step));
  const ny = Math.max(4, Math.round(h / step));
  const nz = Math.max(4, Math.round(d / step));

  for (let ix = 0; ix <= nx; ix++) {
    const u = ix / nx - 0.5;
    const lx = u * w;
    for (let iy = 0; iy <= ny; iy++) {
      const v = iy / ny;
      const ly = v * h;
      const isRibbon = Math.abs(u) < 0.15 || Math.abs(v - 0.52) < 0.14;
      pushBoxGlyph(lx, ly, halfD, isRibbon);
      pushBoxGlyph(lx, ly, -halfD, isRibbon);
    }
  }

  for (let iz = 1; iz < nz; iz++) {
    const u = iz / nz - 0.5;
    const lz = u * d;
    for (let iy = 0; iy <= ny; iy++) {
      const v = iy / ny;
      const ly = v * h;
      const isRibbon = Math.abs(u) < 0.15 || Math.abs(v - 0.52) < 0.14;
      pushBoxGlyph(halfW, ly, lz, isRibbon);
      pushBoxGlyph(-halfW, ly, lz, isRibbon);
    }
  }

  for (let ix = 0; ix <= nx; ix++) {
    const ux = ix / nx - 0.5;
    const lx = ux * w;
    for (let iz = 0; iz <= nz; iz++) {
      const uz = iz / nz - 0.5;
      const lz = uz * d;
      const isRibbon = Math.abs(ux) < 0.16 || Math.abs(uz) < 0.16;
      pushBoxGlyph(lx, h, lz, isRibbon);
    }
  }

  const bowCount = 18;
  for (let i = 0; i < bowCount; i++) {
    const t = (i / bowCount) * Math.PI * 2;
    const loopR = 0.085 * Math.abs(Math.sin(t * 2));
    const bx = Math.cos(t) * loopR * 1.4;
    const bz = Math.sin(t) * loopR * 0.7;
    const by = h + 0.03 + Math.abs(Math.sin(t * 2)) * 0.06;
    pushBoxGlyph(bx, by, bz, true, 1.1);
  }
}

function appendAsciiStar3D(
  points: RawGlyphPoint[],
  rng: () => number,
  starY: number,
  starColorHex: string
) {
  const starCol = new THREE.Color(starColorHex);
  const brightCore = new THREE.Color('#ffffff');
  const outerR = 0.28;
  const innerR = 0.115;
  const depthZ = 0.12;

  const perimeter: Array<[number, number]> = [];
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 + Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    perimeter.push([Math.cos(angle) * r, Math.sin(angle) * r]);
  }

  const pushStarPoint = (x: number, y: number, z: number, mixWhite: number, size: number) => {
    const c = starCol.clone().lerp(brightCore, mixWhite);
    points.push({
      x,
      y: starY + y,
      z,
      r: c.r,
      g: c.g,
      b: c.b,
      size,
      glyph: GLYPH_SLOTS.starStart + Math.floor(rng() * GLYPH_SLOTS.starChars.length),
      reveal: 0.78 + rng() * 0.12,
      phase: rng() * Math.PI * 2,
      twinkle: 0.55,
      role: 4,
    });
  };

  for (let i = 0; i < 10; i++) {
    const [x1, y1] = perimeter[i];
    const [x2, y2] = perimeter[(i + 1) % 10];

    for (let s = 0; s <= 5; s++) {
      const t = s / 5;
      pushStarPoint(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, 0, 0.25, 1.1);
    }

    for (let s = 1; s <= 4; s++) {
      const t = s / 4;
      const px = x1 * (1 - t);
      const py = y1 * (1 - t);
      const pz = depthZ * t;
      pushStarPoint(px, py, pz, 0.35 + t * 0.45, 1.0 + t * 0.2);
      pushStarPoint(px, py, -pz, 0.35 + t * 0.45, 1.0 + t * 0.2);
      pushStarPoint(pz * 0.75, py, px * 0.75, 0.3 + t * 0.4, 0.9);
      pushStarPoint(-pz * 0.75, py, px * 0.75, 0.3 + t * 0.4, 0.9);
    }
  }

  pushStarPoint(0, 0, 0, 0.85, 1.55);
  pushStarPoint(0, 0, depthZ, 0.9, 1.35);
  pushStarPoint(0, 0, -depthZ, 0.9, 1.35);
}

export function buildAsciiTreeGeometry(
  config: Card13SyncedConfig,
  qualityMultiplier = 1
): TreePointCloudData {
  const rng = createSeededRng(20251225);

  const H = config.treeHeight;
  const R = config.treeRadius;
  const trunkH = Math.max(0.36, H * 0.145);
  const foliageH = H - trunkH;
  const baseY = -H * 0.45;
  const trunkTopY = baseY + trunkH;
  const treeTipY = baseY + H;
  const starY = treeTipY + 0.18;
  const captionY = baseY - 0.54;

  const points: RawGlyphPoint[] = [];

  const trunkRings = Math.max(5, Math.round(trunkH * 14));
  const trunkR = Math.max(0.11, R * 0.115);
  const trunkCols = 10;
  const colWoodDark = new THREE.Color('#6b3410');
  const colWoodWarm = new THREE.Color('#c2783e');

  for (let iy = 0; iy < trunkRings; iy++) {
    const v = iy / Math.max(1, trunkRings - 1);
    const y = baseY + v * (trunkH + 0.08);
    for (let ic = 0; ic < trunkCols; ic++) {
      const theta = (ic / trunkCols) * Math.PI * 2 + iy * 0.2;
      const r = trunkR * (0.85 + 0.15 * rng());
      const c = colWoodDark.clone().lerp(colWoodWarm, 0.35 + 0.55 * rng());
      points.push({
        x: Math.cos(theta) * r,
        y,
        z: Math.sin(theta) * r,
        r: c.r,
        g: c.g,
        b: c.b,
        size: 0.92,
        glyph: GLYPH_SLOTS.trunkStart + Math.floor(rng() * GLYPH_SLOTS.trunkChars.length),
        reveal: v * 0.13,
        phase: rng() * Math.PI * 2,
        twinkle: 0.08,
        role: 0,
      });
    }
  }

  const targetFoliageCount = Math.max(400, Math.round(config.glyphDensity * qualityMultiplier));
  const ringCount = Math.max(22, Math.round(foliageH * 15));
  const colBase = new THREE.Color(config.foliageColor);
  const colDeep = colBase.clone().multiplyScalar(0.55);
  const colHighlight = new THREE.Color(config.foliageHighlightColor);

  const ringRadii: number[] = [];
  let totalWeight = 0;
  for (let rIdx = 0; rIdx < ringCount; rIdx++) {
    const hNorm = rIdx / Math.max(1, ringCount - 1);
    const approxR = evaluatePineRadius(hNorm, 0, R, config.tierCount);
    ringRadii.push(approxR);
    totalWeight += approxR + 0.06;
  }

  for (let rIdx = 0; rIdx < ringCount; rIdx++) {
    const hNorm = rIdx / Math.max(1, ringCount - 1);
    const ringBudget = Math.max(
      4,
      Math.round((targetFoliageCount * (ringRadii[rIdx] + 0.06)) / totalWeight)
    );
    const yBase = trunkTopY + hNorm * foliageH;

    for (let p = 0; p < ringBudget; p++) {
      const isShell = p < ringBudget * 0.72;
      const theta = isShell
        ? (p / Math.max(1, Math.floor(ringBudget * 0.72))) * Math.PI * 2 + rIdx * 0.37
        : rng() * Math.PI * 2;
      const surfaceR = evaluatePineRadius(hNorm, theta, R, config.tierCount);
      const radialFactor = isShell ? 0.92 + rng() * 0.08 : 0.3 + Math.sqrt(rng()) * 0.56;
      const r = surfaceR * radialFactor;
      const y = yBase + (rng() - 0.5) * (foliageH / ringCount) * 0.45;

      const tipBright = isShell ? 0.55 + 0.45 * hNorm : 0.25 * hNorm;
      const c = colDeep
        .clone()
        .lerp(colBase, isShell ? 0.78 : 0.4)
        .lerp(colHighlight, tipBright * 0.65);

      points.push({
        x: Math.cos(theta) * r,
        y,
        z: Math.sin(theta) * r,
        r: c.r,
        g: c.g,
        b: c.b,
        size: isShell ? 0.84 + rng() * 0.14 : 0.72,
        glyph: GLYPH_SLOTS.foliageStart + Math.floor(rng() * GLYPH_SLOTS.foliageCount),
        reveal: 0.08 + hNorm * 0.56 + (rng() - 0.5) * 0.02,
        phase: rng() * Math.PI * 2,
        twinkle: isShell ? 0.18 : 0.1,
        role: 1,
      });
    }
  }

  if (config.garlandEnabled) {
    const garlandSteps = Math.max(260, Math.round(config.garlandTurns * 110 * qualityMultiplier));
    const colGarland = new THREE.Color(config.garlandColor);
    const colGarlandBright = colGarland.clone().lerp(new THREE.Color('#ffd6dc'), 0.35);

    for (let i = 0; i < garlandSteps; i++) {
      const t = i / Math.max(1, garlandSteps - 1);
      const hNorm = 0.05 + t * 0.89;
      const theta = t * config.garlandTurns * Math.PI * 2;
      const surfaceR = evaluatePineRadius(hNorm, theta, R, config.tierCount) * 1.045;
      const yCenter = trunkTopY + hNorm * foliageH;

      for (let strand = 0; strand < 2; strand++) {
        const yOff = (strand - 0.5) * 0.024;
        const c = strand === 0 ? colGarlandBright : colGarland;
        points.push({
          x: Math.cos(theta) * surfaceR,
          y: yCenter + yOff,
          z: Math.sin(theta) * surfaceR,
          r: c.r,
          g: c.g,
          b: c.b,
          size: strand === 0 ? 0.82 : 0.7,
          glyph: GLYPH_SLOTS.garlandStart + Math.floor(rng() * GLYPH_SLOTS.garlandChars.length),
          reveal: 0.48 + t * 0.32,
          phase: rng() * Math.PI * 2,
          twinkle: 0.32,
          role: 2,
        });
      }
    }
  }

  const ornamentCount = Math.round(config.ornamentDensity * qualityMultiplier);
  const ornamentPalette = [
    new THREE.Color('#ffd166'),
    new THREE.Color('#ff4d6d'),
    new THREE.Color('#38bdf8'),
    new THREE.Color('#ffffff'),
    new THREE.Color('#a7f3d0'),
  ];

  for (let i = 0; i < ornamentCount; i++) {
    const hNorm = 0.06 + Math.pow(rng(), 0.78) * 0.86;
    const theta = rng() * Math.PI * 2;
    const surfaceR = evaluatePineRadius(hNorm, theta, R, config.tierCount) * 1.055;
    const y = trunkTopY + hNorm * foliageH;
    const c = ornamentPalette[i % ornamentPalette.length];

    points.push({
      x: Math.cos(theta) * surfaceR,
      y,
      z: Math.sin(theta) * surfaceR,
      r: c.r,
      g: c.g,
      b: c.b,
      size: 0.84 + rng() * 0.22,
      glyph: GLYPH_SLOTS.ornamentStart + Math.floor(rng() * GLYPH_SLOTS.ornamentChars.length),
      reveal: 0.54 + hNorm * 0.28 + rng() * 0.04,
      phase: rng() * Math.PI * 2,
      twinkle: 0.85,
      role: 3,
    });
  }

  if (config.starEnabled) {
    appendAsciiStar3D(points, rng, starY, config.starColor);
  }

  if (config.giftsEnabled) {
    appendAsciiGiftBox(
      points,
      rng,
      [-R * 0.96, baseY, R * 0.26],
      [0.36, 0.28, 0.34],
      0.28,
      '#ef4444',
      '#fde047',
      0.74
    );
    appendAsciiGiftBox(
      points,
      rng,
      [-R * 0.56, baseY, R * 0.44],
      [0.27, 0.21, 0.26],
      -0.22,
      '#cbd5e1',
      '#ff2e4c',
      0.78
    );
    appendAsciiGiftBox(
      points,
      rng,
      [R * 0.88, baseY, R * 0.24],
      [0.35, 0.27, 0.34],
      -0.34,
      '#f59e0b',
      '#ff2e4c',
      0.76
    );
  }

  const count = points.length;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const glyphIndices = new Float32Array(count);
  const revealThresholds = new Float32Array(count);
  const twinklePhases = new Float32Array(count);
  const twinkleAmps = new Float32Array(count);
  const roles = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const p = points[i];
    positions[i * 3] = p.x;
    positions[i * 3 + 1] = p.y;
    positions[i * 3 + 2] = p.z;
    colors[i * 3] = p.r;
    colors[i * 3 + 1] = p.g;
    colors[i * 3 + 2] = p.b;
    sizes[i] = p.size;
    glyphIndices[i] = p.glyph;
    revealThresholds[i] = p.reveal;
    twinklePhases[i] = p.phase;
    twinkleAmps[i] = p.twinkle;
    roles[i] = p.role;
  }

  return {
    count,
    positions,
    colors,
    sizes,
    glyphIndices,
    revealThresholds,
    twinklePhases,
    twinkleAmps,
    roles,
    metrics: {
      baseY,
      trunkTopY,
      treeTipY,
      starY,
      captionY,
      treeHeight: H,
      treeRadius: R,
    },
  };
}
