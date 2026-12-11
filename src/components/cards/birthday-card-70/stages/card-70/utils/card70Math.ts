export type Card70Phase =
  | 'cube'
  | 'focus'
  | 'cake'
  | 'blowing'
  | 'cutting'
  | 'splitting'
  | 'letter'
  | 'closing'
  | 'celebrate';

export interface SlashLine {
  id: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  angleRad: number;
}

/**
 * Computes responsive camera position & lookAt target for a given phase and viewport aspect.
 * On narrow portrait mobile viewports (aspect < 1), scales distance smoothly inversely with aspect
 * so wide 3D geometry (exploded cube, 2-tier cake, split cake slices) never clips horizontally.
 */
export function computeResponsiveCameraPreset(
  phase: Card70Phase,
  aspect: number
): { position: [number, number, number]; target: [number, number, number] } {
  const safeAspect = Math.max(0.35, Math.min(2.8, Number.isFinite(aspect) ? aspect : 1.0));
  const isPortrait = safeAspect < 1.0;

  // Base horizontal clearance multiplier for portrait phone screens (e.g. 390x844 => aspect ~0.46)
  const cubeBoost = isPortrait ? Math.min(2.15, Math.max(1.0, 0.94 / safeAspect)) : 1.0;
  const cakeBoost = isPortrait ? Math.min(2.25, Math.max(1.0, 1.02 / safeAspect)) : 1.0;
  const celebrateBoost = isPortrait ? Math.min(1.85, Math.max(1.0, 0.88 / safeAspect)) : 1.0;

  if (phase === 'cube' || phase === 'focus') {
    return {
      position: [0, isPortrait ? 0.35 : 0.25, 5.75 * cubeBoost],
      target: [0, isPortrait ? -0.05 : -0.18, 0],
    };
  }
  if (phase === 'cake' || phase === 'blowing' || phase === 'cutting') {
    return {
      position: [0, isPortrait ? 1.85 : 1.55, 6.45 * cakeBoost],
      target: [0, isPortrait ? -0.05 : -0.15, 0],
    };
  }
  if (phase === 'splitting' || phase === 'letter' || phase === 'closing') {
    return {
      position: [0, isPortrait ? 3.1 : 2.75, 5.55 * cakeBoost],
      target: [0, isPortrait ? -0.08 : -0.18, 0],
    };
  }
  return {
    position: [0, 0.08, 6.25 * celebrateBoost],
    target: [0, 0, 0],
  };
}

/**
 * Generates an organic deterministic torn-paper clip-path polygon so the
 * cream letter parchment sits jaggedly inside the dark burgundy modal border.
 */
export function buildTornPaperClipPath(seed = 70): string {
  const rand = (n: number) => {
    const s = Math.sin(seed * 91.7 + n * 17.3) * 43758.5453;
    return s - Math.floor(s);
  };

  const pts: string[] = [];
  const stepsH = 38;
  const stepsV = 22;

  for (let i = 0; i <= stepsH; i++) {
    const x = (i / stepsH) * 100;
    const y = 0.25 + rand(i + 1) * 1.45;
    pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }
  for (let i = 1; i <= stepsV; i++) {
    const y = (i / stepsV) * 100;
    const x = 99.75 - rand(i + 101) * 1.35;
    pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }
  for (let i = stepsH - 1; i >= 0; i--) {
    const x = (i / stepsH) * 100;
    const y = 99.75 - rand(i + 201) * 1.45;
    pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }
  for (let i = stepsV - 1; i >= 1; i--) {
    const y = (i / stepsV) * 100;
    const x = 0.25 + rand(i + 301) * 1.35;
    pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }

  return `polygon(${pts.join(', ')})`;
}

/**
 * Checks whether a screen-space swipe segment [x1,y1]->[x2,y2] has enough length
 * and intersects (or passes close to) the cake target rectangle.
 */
export function isValidCakeSlash(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  cakeRect: { left: number; right: number; top: number; bottom: number }
): boolean {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 36) return false;

  const padX = Math.max(24, (cakeRect.right - cakeRect.left) * 0.16);
  const padY = Math.max(20, (cakeRect.bottom - cakeRect.top) * 0.16);
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t;
    if (
      px >= cakeRect.left - padX &&
      px <= cakeRect.right + padX &&
      py >= cakeRect.top - padY &&
      py <= cakeRect.bottom + padY
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Computes typewriter substrings for header + body message sequentially.
 */
export function computeSequentialTypewriter(
  title: string,
  body: string,
  elapsedSec: number,
  charsPerSec: number
): { titleVisible: string; bodyVisible: string; finished: boolean } {
  const safeSpeed = Math.max(4, charsPerSec);
  const titleChars = Array.from(title);
  const bodyChars = Array.from(body);

  const t = Math.max(0, elapsedSec - 0.18);
  const totalTitleTime = titleChars.length / (safeSpeed * 1.15);
  const titleCount = Math.min(titleChars.length, Math.floor(t * safeSpeed * 1.15));
  const bodyElapsed = Math.max(0, t - totalTitleTime - 0.15);
  const bodyCount = Math.min(bodyChars.length, Math.floor(bodyElapsed * safeSpeed));

  return {
    titleVisible: titleChars.slice(0, titleCount).join(''),
    bodyVisible: bodyChars.slice(0, bodyCount).join(''),
    finished: titleCount >= titleChars.length && bodyCount >= bodyChars.length,
  };
}
