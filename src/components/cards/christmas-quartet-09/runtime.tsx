import { Component, useEffect, useRef, type ErrorInfo, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';

export type CardQuality = 'low' | 'medium' | 'high';

export type CardEvent =
  | { type: 'complete'; runId: string; stageId?: string; payload?: unknown }
  | { type: 'reveal'; runId: string; stageId?: string; payload?: unknown }
  | { type: 'interaction'; name: string; stageId?: string; payload?: unknown }
  | { type: 'error'; message: string; error?: unknown };

export interface CardRuntime {
  instanceId: string;
  runId: string;
  quality: CardQuality;
  reducedMotion: boolean;
  isPaused: boolean;
  isVisible: boolean;
  speed: number;
}

export interface CardFrameInfo {
  deltaSeconds: number;
  elapsedSeconds: number;
  runId: string;
  isPaused: boolean;
  speed: number;
}

export type CardFrameCallback = (info: CardFrameInfo) => void;

/**
 * Self-contained R3F animation hook (zero external SDK dependency).
 */
export function useCardFrame(runtime: CardRuntime, callback: CardFrameCallback): void {
  const accumulatedTimeRef = useRef<number>(0);
  const lastRunIdRef = useRef<string>(runtime.runId);

  useEffect(() => {
    if (runtime.runId !== lastRunIdRef.current) {
      accumulatedTimeRef.current = 0;
      lastRunIdRef.current = runtime.runId;
    }
  }, [runtime.runId]);

  useFrame((_, delta) => {
    if (runtime.isPaused || !runtime.isVisible) {
      return;
    }
    const clampedDelta = Math.min(delta, 0.1);
    const speed =
      typeof runtime.speed === 'number' && Number.isFinite(runtime.speed) ? runtime.speed : 1.0;
    const effectiveDelta = clampedDelta * speed;

    accumulatedTimeRef.current += effectiveDelta;

    callback({
      deltaSeconds: effectiveDelta,
      elapsedSeconds: accumulatedTimeRef.current,
      runId: runtime.runId,
      isPaused: runtime.isPaused,
      speed,
    });
  });
}

export const useEffectFrame = useCardFrame;
export type EffectRuntime = CardRuntime;

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * Math.max(0, Math.min(1, t));
}

export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
}

export function easeInOutQuad(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped < 0.5 ? 2 * clamped * clamped : 1 - Math.pow(-2 * clamped + 2, 2) / 2;
}

export function easeOutBack(t: number, s = 1.70158): number {
  const c1 = s;
  const c3 = c1 + 1;
  const clamped = Math.max(0, Math.min(1, t));
  return 1 + c3 * Math.pow(clamped - 1, 3) + c1 * Math.pow(clamped - 1, 2);
}

export function createSeededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return function next(): number {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

interface CardCanvasBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
}

interface CardCanvasBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class CardCanvasBoundary extends Component<CardCanvasBoundaryProps, CardCanvasBoundaryState> {
  public state: CardCanvasBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): CardCanvasBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Không thể khởi tạo khung cảnh 3D.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[GreetingCard] Render boundary caught error:', error, info);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            background: '#080e1a',
            color: '#e2e8f0',
            textAlign: 'center',
            gap: '8px',
          }}
        >
          <strong style={{ fontSize: '15px', color: '#fef08a' }}>
            {this.props.fallbackTitle ?? 'Cần WebGL để hiển thị cảnh 3D'}
          </strong>
          <span style={{ fontSize: '12px', color: '#94a3b8', maxWidth: '340px' }}>
            {this.state.errorMessage}
          </span>
        </div>
      );
    }

    return this.props.children;
  }
}
