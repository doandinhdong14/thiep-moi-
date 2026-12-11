import React, { useEffect, useMemo, useRef } from 'react';
import { createSeededRandom, type CardRuntime } from '../runtime';

export interface UnifiedSnowSkyBackdropProps {
  baseColor: string;
  snowEnabled: boolean;
  snowIntensity: number;
  runtime: CardRuntime;
}

interface StarItem {
  nx: number;
  ny: number;
  radius: number;
  phase: number;
  twinkleSpeed: number;
  baseAlpha: number;
}

interface SnowItem {
  nx: number;
  ny: number;
  radius: number;
  fallSpeed: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  alpha: number;
  isBokeh: boolean;
}

function parseHexColor(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [5, 22, 45];
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if ([r, g, b].some((n) => Number.isNaN(n))) return [5, 22, 45];
  return [r, g, b];
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function buildSkyGradientCss(baseColor: string): string {
  const [r, g, b] = parseHexColor(baseColor);
  const zenith = `rgb(${clampByte(r * 0.62)}, ${clampByte(g * 0.62)}, ${clampByte(b * 0.65)})`;
  const mid = `rgb(${clampByte(r)}, ${clampByte(g)}, ${clampByte(b)})`;
  const horizon = `rgb(${clampByte(r * 1.48 + 4)}, ${clampByte(g * 1.48 + 14)}, ${clampByte(b * 1.48 + 32)})`;
  return `radial-gradient(ellipse 115% 78% at 50% 54%, ${horizon} 0%, ${mid} 52%, ${zenith} 100%)`;
}

export const UnifiedSnowSkyBackdrop: React.FC<UnifiedSnowSkyBackdropProps> = ({
  baseColor,
  snowEnabled,
  snowIntensity,
  runtime,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sizeRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 0,
    height: 0,
    dpr: 1,
  });

  const skyBackground = useMemo(() => buildSkyGradientCss(baseColor), [baseColor]);

  const stars = useMemo<StarItem[]>(() => {
    const rng = createSeededRandom(131525);
    const count = runtime.quality === 'low' ? 45 : runtime.quality === 'medium' ? 75 : 105;
    return Array.from({ length: count }, () => ({
      nx: rng(),
      ny: rng() * 0.92,
      radius: 0.7 + rng() * 1.5,
      phase: rng() * Math.PI * 2,
      twinkleSpeed: 0.9 + rng() * 1.8,
      baseAlpha: 0.35 + rng() * 0.55,
    }));
  }, [runtime.quality]);

  const flakes = useMemo<SnowItem[]>(() => {
    if (!snowEnabled) return [];
    const rng = createSeededRandom(202609);
    const mult = Math.max(0.3, Math.min(1.6, snowIntensity));
    const qualityMult = runtime.quality === 'low' ? 0.5 : runtime.quality === 'medium' ? 0.75 : 1.0;
    const count = Math.max(18, Math.round(95 * mult * qualityMult));
    return Array.from({ length: count }, (_, idx) => {
      const isBokeh = idx % 7 === 0;
      return {
        nx: rng(),
        ny: rng(),
        radius: isBokeh ? 2.6 + rng() * 2.4 : 0.95 + rng() * 1.85,
        fallSpeed: (isBokeh ? 0.032 : 0.045) + rng() * 0.065,
        swayAmp: 0.008 + rng() * 0.018,
        swayFreq: 0.6 + rng() * 1.1,
        phase: rng() * Math.PI * 2,
        alpha: isBokeh ? 0.22 + rng() * 0.24 : 0.45 + rng() * 0.45,
        isBokeh,
      };
    });
  }, [snowEnabled, snowIntensity, runtime.quality]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));

      sizeRef.current = { width, height, dpr };
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    updateSize();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateSize);
      observer.observe(container);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      ctx = null;
    }
    if (!ctx) return;

    let rafId = 0;
    let lastNow = performance.now();
    let elapsed = 0;

    const renderFrame = (now: number) => {
      const rawDelta = Math.min(0.064, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;

      if (!runtime.isPaused && runtime.isVisible && !runtime.reducedMotion) {
        const speed = typeof runtime.speed === 'number' && Number.isFinite(runtime.speed) ? runtime.speed : 1.0;
        elapsed += rawDelta * speed;
      }

      const { width, height, dpr } = sizeRef.current;
      if (width > 0 && height > 0 && ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        // Twinkling winter stars
        for (let i = 0; i < stars.length; i++) {
          const s = stars[i];
          const twinkle = runtime.reducedMotion
            ? 0.85
            : 0.48 + 0.52 * Math.sin(elapsed * s.twinkleSpeed + s.phase);
          const alpha = s.baseAlpha * twinkle;
          if (alpha <= 0.03) continue;

          const sx = s.nx * width;
          const sy = s.ny * height;
          ctx.fillStyle = `rgba(218, 238, 255, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, s.radius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Gentle falling snowflakes & bokeh orbs
        for (let i = 0; i < flakes.length; i++) {
          const f = flakes[i];
          const ny = (f.ny + elapsed * f.fallSpeed) % 1.08;
          const drawY = (ny - 0.04) * height;
          const sway = runtime.reducedMotion
            ? 0
            : Math.sin(elapsed * f.swayFreq + f.phase) * f.swayAmp;
          const drawX = (((f.nx + sway) % 1) + 1) % 1 * width;

          const edgeFade =
            ny < 0.06
              ? Math.max(0, ny / 0.06)
              : ny > 0.96
                ? Math.max(0, (1.08 - ny) / 0.12)
                : 1;
          const alpha = f.alpha * edgeFade;
          if (alpha <= 0.02) continue;

          if (f.isBokeh) {
            const grad = ctx.createRadialGradient(drawX, drawY, 0, drawX, drawY, f.radius * 2.1);
            grad.addColorStop(0, `rgba(240, 249, 255, ${alpha.toFixed(3)})`);
            grad.addColorStop(0.55, `rgba(191, 226, 255, ${(alpha * 0.42).toFixed(3)})`);
            grad.addColorStop(1, 'rgba(191, 226, 255, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(drawX, drawY, f.radius * 2.1, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = `rgba(248, 252, 255, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(drawX, drawY, f.radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [stars, flakes, runtime.isPaused, runtime.isVisible, runtime.reducedMotion, runtime.speed]);

  return (
    <div
      ref={containerRef}
      className="cq09-sky-backdrop"
      aria-hidden="true"
      style={{ background: skyBackground }}
    >
      <canvas ref={canvasRef} className="cq09-sky-canvas" />
    </div>
  );
};
