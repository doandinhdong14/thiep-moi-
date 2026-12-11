"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  configCodec,
  defaults,
  resolveSynchronizedCards,
  type GreetingCardStageId,
  type UnifiedCardConfig,
} from './config';
import type { CardEvent, CardQuality, CardRuntime } from './runtime';
import { UnifiedSnowSkyBackdrop } from './shared/UnifiedSnowSkyBackdrop';
import { Card9Stage } from './stages/card-9/Card9Stage';
import { Card13Stage } from './stages/card-13/Card13Stage';
import { Card21Stage } from './stages/card-21/Card21Stage';
import { Card25Stage } from './stages/card-25/Card25Stage';
import './greetingCard.css';

export type { GreetingCardStageId };

export interface GreetingCardStageMeta {
  id: GreetingCardStageId;
  sourceCard: string;
  label: string;
  title: string;
}

export const CARD_STAGES: GreetingCardStageMeta[] = [
  { id: 'card-9', sourceCard: '9', label: '1. Lịch xé 3D', title: 'Lịch Đếm Ngược Trái Tim (Card 9)' },
  { id: 'card-13', sourceCard: '13', label: '2. Cây thông ASCII', title: 'Cây Thông ASCII 3D (Card 13)' },
  { id: 'card-21', sourceCard: '21', label: '3. Bưu thiếp Santa', title: 'Bưu Thiếp Ông Già Noel (Card 21)' },
  { id: 'card-25', sourceCard: '25', label: '4. Vũ trụ tuyết', title: 'Vũ Trụ Tuyết & Ảnh Kỷ Niệm (Card 25)' },
];

const NEXT_STAGE_MAP: Partial<Record<GreetingCardStageId, { next: GreetingCardStageId; delayMs: number }>> = {
  'card-9': { next: 'card-13', delayMs: 1100 },
  'card-13': { next: 'card-21', delayMs: 1800 },
  'card-21': { next: 'card-25', delayMs: 2200 },
};

export interface GreetingCardProps {
  config?: Partial<UnifiedCardConfig>;
  initialStage?: GreetingCardStageId;
  activeStage?: GreetingCardStageId;
  onStageChange?: (stageId: GreetingCardStageId) => void;
  onEvent?: (event: CardEvent) => void;
  runtimeOverrides?: {
    runId?: string;
    isPaused?: boolean;
    speed?: number;
    quality?: CardQuality;
  };
  className?: string;
  style?: React.CSSProperties;
}

export const GreetingCard: React.FC<GreetingCardProps> = ({
  config,
  initialStage,
  activeStage: controlledStage,
  onStageChange,
  onEvent,
  runtimeOverrides,
  className = '',
  style,
}) => {
  const mergedConfig = useMemo<UnifiedCardConfig>(() => {
    const raw = { ...defaults, ...config };
    const parsed = configCodec.parse(raw);
    return parsed.success ? parsed.data : defaults;
  }, [config]);

  const defaultStage = initialStage ?? mergedConfig.initialStage ?? 'card-9';
  const [internalStage, setInternalStage] = useState<GreetingCardStageId>(defaultStage);
  const targetStage = controlledStage ?? internalStage;

  const [renderedStage, setRenderedStage] = useState<GreetingCardStageId>(targetStage);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);

  const [internalRunId] = useState<string>(
    () => `run_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
  );
  const [isVisible, setIsVisible] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'visible' : true
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const transitionTimerRef = useRef<number | null>(null);
  const fadeInTimerRef = useRef<number | null>(null);
  const pendingAdvanceRef = useRef<{
    fromStage: GreetingCardStageId;
    nextStage: GreetingCardStageId;
    remainingMs: number;
  } | null>(null);

  useEffect(() => {
    const onVis = () => setIsVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);

    let mq: MediaQueryList | null = null;
    const onMotion = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      mq.addEventListener('change', onMotion);
    }

    return () => {
      document.removeEventListener('visibilitychange', onVis);
      mq?.removeEventListener('change', onMotion);
      if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
      if (fadeInTimerRef.current !== null) window.clearTimeout(fadeInTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (targetStage === renderedStage) return;

    pendingAdvanceRef.current = null;
    if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
    if (fadeInTimerRef.current !== null) window.clearTimeout(fadeInTimerRef.current);

    setIsTransitioning(true);

    transitionTimerRef.current = window.setTimeout(() => {
      setRenderedStage(targetStage);
      fadeInTimerRef.current = window.setTimeout(() => {
        setIsTransitioning(false);
      }, 36);
    }, 240);
  }, [targetStage, renderedStage]);

  const synced = useMemo(() => resolveSynchronizedCards(mergedConfig), [mergedConfig]);
  const effectiveRunId = runtimeOverrides?.runId || internalRunId;

  useEffect(() => {
    pendingAdvanceRef.current = null;
  }, [effectiveRunId, targetStage]);

  const runtime = useMemo<CardRuntime>(
    () => ({
      instanceId: 'christmas-quartet-09',
      runId: effectiveRunId,
      quality: runtimeOverrides?.quality || 'high',
      reducedMotion,
      isPaused: Boolean(runtimeOverrides?.isPaused),
      isVisible,
      speed: runtimeOverrides?.speed ?? 1.0,
    }),
    [effectiveRunId, runtimeOverrides, reducedMotion, isVisible]
  );

  const goToStage = useCallback(
    (nextStage: GreetingCardStageId) => {
      if (controlledStage === undefined) {
        setInternalStage(nextStage);
      }
      onStageChange?.(nextStage);
    },
    [controlledStage, onStageChange]
  );

  // Pause-aware seamless auto-advance loop after a stage completes
  useEffect(() => {
    let rafId = 0;
    let lastNow = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(64, Math.max(0, now - lastNow));
      lastNow = now;

      const pending = pendingAdvanceRef.current;
      if (pending && !runtime.isPaused && runtime.isVisible) {
        if (pending.fromStage !== targetStage) {
          pendingAdvanceRef.current = null;
        } else {
          const speedMult = typeof runtime.speed === 'number' && runtime.speed > 0 ? runtime.speed : 1.0;
          pending.remainingMs -= dt * speedMult;
          if (pending.remainingMs <= 0) {
            const next = pending.nextStage;
            pendingAdvanceRef.current = null;
            goToStage(next);
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [runtime.isPaused, runtime.isVisible, runtime.speed, targetStage, goToStage]);

  const handleStageEvent = useCallback(
    (ev: CardEvent) => {
      if (ev.type === 'complete' && ev.stageId && ev.stageId === targetStage) {
        const plan = NEXT_STAGE_MAP[ev.stageId as GreetingCardStageId];
        if (plan && !pendingAdvanceRef.current) {
          pendingAdvanceRef.current = {
            fromStage: ev.stageId as GreetingCardStageId,
            nextStage: plan.next,
            remainingMs: plan.delayMs,
          };
        }
      }
      onEvent?.(ev);
    },
    [onEvent, targetStage]
  );

  return (
    <div
      className={`cq09-shell ${className}`}
      style={{
        backgroundColor: synced.card13.backgroundColor,
        ...style,
      }}
      data-stage={renderedStage}
    >
      <UnifiedSnowSkyBackdrop
        baseColor={synced.card13.backgroundColor}
        snowEnabled={mergedConfig.snowEnabled}
        snowIntensity={mergedConfig.snowIntensity}
        runtime={runtime}
      />

      <div className={`cq09-stage-layer ${isTransitioning ? 'is-transitioning' : ''}`}>
        {renderedStage === 'card-9' && (
          <Card9Stage config={synced.card9} runtime={runtime} emit={handleStageEvent} />
        )}
        {renderedStage === 'card-13' && (
          <Card13Stage config={synced.card13} runtime={runtime} emit={handleStageEvent} />
        )}
        {renderedStage === 'card-21' && (
          <Card21Stage config={synced.card21} runtime={runtime} emit={handleStageEvent} />
        )}
        {renderedStage === 'card-25' && (
          <Card25Stage config={synced.card25} runtime={runtime} emit={handleStageEvent} />
        )}
      </div>
    </div>
  );
};

export default GreetingCard;
