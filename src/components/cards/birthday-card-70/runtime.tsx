"use client";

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

export function easeOutCubic(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - x, 3);
}

export function easeInOutQuad(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

export function createSeededRandom(seed: number): () => number {
  let state = (Math.floor(seed) || 1) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Self-contained R3F animation hook (zero external SDK dependency).
 * Handles pause, tab visibility, playback speed scaling, delta clamping, and runId resets.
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

interface CardCanvasBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
}

interface CardCanvasBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

/**
 * Self-contained ErrorBoundary so WebGL errors degrade gracefully in any host app.
 */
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
    console.error('[BirthdayCard70] Render boundary caught error:', error, info);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          style={{
            width: '100%',
            height: '100%',
            minHeight: '320px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            textAlign: 'center',
            background: 'radial-gradient(circle at 50% 48%, #fff7f7 0%, #fad2d6 100%)',
            color: '#6b1c2a',
          }}
        >
          <p style={{ fontWeight: 700, marginBottom: '8px', fontSize: '1rem' }}>
            {this.props.fallbackTitle || 'Không gian 3D tạm gián đoạn'}
          </p>
          <p style={{ fontSize: '0.85rem', opacity: 0.82, maxWidth: '340px', margin: 0 }}>
            {this.state.errorMessage}
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}
