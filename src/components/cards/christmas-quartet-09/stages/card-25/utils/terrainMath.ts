import { getWrapBounds } from '../../../shared/motionAndShaders';

export const SNOW_GROUND_BASE_Y = -2.15;
export const SNOW_VALLEY_RADIUS = 22.5;

export function createRNG(seed: number): () => number {
  let s = Math.floor(Math.abs(seed)) >>> 0;
  if (s === 0) s = 1337;

  return function next(): number {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getTerrainHeight(x: number, z: number): number {
  const r = Math.hypot(x, z);
  const normR = Math.min(1.0, r / SNOW_VALLEY_RADIUS);

  const gentleRoll = Math.sin(normR * Math.PI * 0.85) * 0.14;
  const rimDrop = r > 17.5 ? -Math.pow((r - 17.5) / 5.0, 2) * 0.75 : 0;

  const centerFlatness = Math.min(1, Math.max(0.25, (r - 0.8) / 3.0));
  const ripple1 = Math.sin(x * 0.45 + z * 0.22) * 0.085;
  const ripple2 = Math.cos(x * 0.95 - z * 0.68) * 0.042;
  const ripple3 = Math.sin(x * 1.8 + z * 1.45) * 0.018;

  return SNOW_GROUND_BASE_Y + gentleRoll + rimDrop + (ripple1 + ripple2 + ripple3) * centerFlatness;
}

export function getTerrainSlopeTilt(x: number, z: number): { tiltX: number; tiltZ: number } {
  const eps = 0.25;
  const hL = getTerrainHeight(x - eps, z);
  const hR = getTerrainHeight(x + eps, z);
  const hD = getTerrainHeight(x, z - eps);
  const hU = getTerrainHeight(x, z + eps);

  const dx = (hR - hL) / (2 * eps);
  const dz = (hU - hD) / (2 * eps);

  return {
    tiltX: Math.atan(dz) * 0.35,
    tiltZ: -Math.atan(dx) * 0.35,
  };
}

export interface UniverseItemLayout {
  id: string;
  type: 'text' | 'photo';
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  layer: 'near' | 'mid' | 'far';
  phase: number;
  floatSpeed: number;
  content: string;
}

export interface ChristmasUniverseLayout {
  textItems: UniverseItemLayout[];
  photoItems: UniverseItemLayout[];
  cloudCenterY: number;
  cloudHeight: number;
  wrapBuffer: number;
}

export interface GenerateUniverseParams {
  wishes: string[];
  photoUrls: string[];
  textCount: number;
  photoCount: number;
  seed: number;
}

function generateStratifiedHeights(
  count: number,
  cloudHeight: number,
  cloudCenterY: number,
  rng: () => number,
  buffer: number
): number[] {
  if (count <= 0) return [];
  const { yMin, span } = getWrapBounds(cloudHeight, buffer);
  const binSize = span / count;

  const heights: number[] = new Array(count);
  for (let i = 0; i < count; i++) {
    const jitter = (rng() - 0.5) * binSize * 0.78;
    heights[i] = cloudCenterY + yMin + (i + 0.5) * binSize + jitter;
  }

  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = heights[i];
    heights[i] = heights[j];
    heights[j] = tmp;
  }

  return heights;
}

export function generateChristmasUniverseLayout({
  wishes,
  photoUrls,
  textCount,
  photoCount,
  seed,
}: GenerateUniverseParams): ChristmasUniverseLayout {
  const rng = createRNG(seed);
  const safeWishes = wishes.length > 0 ? wishes : ['Merry Christmas'];
  const safePhotos = photoUrls.length > 0 ? photoUrls : [];

  const cloudWidth = 15.6;
  const cloudHeight = 9.0;
  const cloudDepth = 7.4;
  const cloudCenterY = 2.9;
  const wrapBuffer = 1.9;

  const halfW = cloudWidth * 0.5;
  const halfD = cloudDepth * 0.5;

  const randRange = (min: number, max: number) => min + rng() * (max - min);

  const placedAnchors: Array<{ x: number; y: number; z: number; r: number }> = [];
  const isTooClose = (x: number, y: number, z: number, minDist: number, checkScreenProj = false) => {
    for (let i = 0; i < placedAnchors.length; i++) {
      const p = placedAnchors[i];
      const dx = x - p.x;
      const dy = y - p.y;
      const dz = (z - p.z) * 0.7;
      const distSq = dx * dx + dy * dy + dz * dz;
      const combined = minDist + p.r;
      if (distSq < combined * combined) return true;

      if (checkScreenProj) {
        const pCamDist = Math.max(0.5, 11.6 - p.z);
        const curCamDist = Math.max(0.5, 11.6 - z);
        const dProjX = Math.abs(x / curCamDist - p.x / pCamDist) * 11.6;
        const dProjY = Math.abs(y / curCamDist - p.y / pCamDist) * 11.6;
        if (dProjX < 1.55 && dProjY < 0.48) return true;
      }
    }
    return false;
  };

  const photoItems: UniverseItemLayout[] = [];
  const actualPhotoCount = Math.max(0, Math.min(photoCount, 32));
  const photoHeights = generateStratifiedHeights(
    actualPhotoCount,
    cloudHeight,
    cloudCenterY,
    rng,
    wrapBuffer
  );

  for (let i = 0; i < actualPhotoCount; i++) {
    const layerRand = rng();
    const layerType: 'near' | 'mid' | 'far' =
      layerRand < 0.22 ? 'near' : layerRand < 0.72 ? 'mid' : 'far';

    let bestX = 0;
    const bestY = photoHeights[i];
    let bestZ = 0;

    for (let attempt = 0; attempt < 16; attempt++) {
      let x = 0;
      let z = 0;

      if (layerType === 'near') {
        const side = rng() > 0.5 ? 1 : -1;
        x = side * randRange(2.1, halfW * 0.92);
        z = randRange(halfD * 0.22, halfD * 0.75);
      } else if (layerType === 'mid') {
        const rawX = randRange(-halfW * 0.8, halfW * 0.8);
        x = Math.abs(rawX) < 0.6 ? (rawX >= 0 ? rawX + 0.7 : rawX - 0.7) : rawX;
        z = randRange(-halfD * 0.3, halfD * 0.22);
      } else {
        x = randRange(-halfW * 0.88, halfW * 0.88);
        z = randRange(-halfD * 0.9, -halfD * 0.3);
      }

      bestX = x;
      bestZ = z;
      if (!isTooClose(x, bestY, z, 1.15)) break;
    }

    placedAnchors.push({ x: bestX, y: bestY, z: bestZ, r: 0.78 });

    const rotY = randRange(-0.15, 0.15);
    const rotX = randRange(-0.06, 0.06);
    const rotZ = randRange(-0.035, 0.035);

    const scale =
      layerType === 'near'
        ? randRange(1.02, 1.24)
        : layerType === 'mid'
        ? randRange(0.74, 0.94)
        : randRange(0.48, 0.66);

    photoItems.push({
      id: `photo_${i}`,
      type: 'photo',
      position: [bestX, bestY, bestZ],
      rotation: [rotX, rotY, rotZ],
      scale,
      layer: layerType,
      phase: randRange(0, Math.PI * 2),
      floatSpeed: randRange(0.35, 0.72),
      content: safePhotos.length > 0 ? safePhotos[i % safePhotos.length] : '',
    });
  }

  const textItems: UniverseItemLayout[] = [];
  const actualTextCount = Math.max(1, Math.min(textCount, 180));
  const textHeights = generateStratifiedHeights(
    actualTextCount,
    cloudHeight,
    cloudCenterY,
    rng,
    wrapBuffer
  );

  for (let i = 0; i < actualTextCount; i++) {
    const layerRand = rng();
    const layerType: 'near' | 'mid' | 'far' = layerRand < 0.42 ? 'near' : 'mid';

    let bestX = 0;
    const bestY = textHeights[i];
    let bestZ = 0;

    for (let attempt = 0; attempt < 24; attempt++) {
      let x = 0;
      let z = 0;

      if (layerType === 'near') {
        const side = rng() > 0.5 ? 1 : -1;
        x = side * randRange(1.4, halfW * 0.96);
        z = randRange(halfD * 0.15, halfD * 0.92);
      } else {
        x = randRange(-halfW * 0.92, halfW * 0.92);
        z = randRange(-halfD * 0.95, halfD * 0.15);
      }

      bestX = x;
      bestZ = z;
      if (!isTooClose(x, bestY, z, 0.72, true)) break;
    }

    placedAnchors.push({ x: bestX, y: bestY, z: bestZ, r: 0.48 });

    const rotY = randRange(-0.1, 0.1);
    const rotX = randRange(-0.05, 0.05);
    const rotZ = randRange(-0.025, 0.025);

    const scale = layerType === 'near' ? randRange(1.1, 1.38) : randRange(0.86, 1.02);

    textItems.push({
      id: `text_${i}`,
      type: 'text',
      position: [bestX, bestY, bestZ],
      rotation: [rotX, rotY, rotZ],
      scale,
      layer: layerType,
      phase: randRange(0, Math.PI * 2),
      floatSpeed: randRange(0.32, 0.76),
      content: safeWishes[i % safeWishes.length],
    });
  }

  return {
    textItems,
    photoItems,
    cloudCenterY,
    cloudHeight,
    wrapBuffer,
  };
}
