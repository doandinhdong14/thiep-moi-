"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Box, Cake, Mail, Scissors, Sparkles } from 'lucide-react';
import {
  configCodec,
  defaults,
  resolveSynchronizedCards,
  type GreetingCardStageId,
  type UnifiedCardConfig,
} from './config';
import type { CardEvent, CardQuality, CardRuntime } from './runtime';
import { Card70Stage } from './stages/card-70/Card70Stage';
import './greetingCard.css';

export type { GreetingCardStageId };

export interface GreetingCardStageMeta {
  id: GreetingCardStageId;
  sourceCard: string;
  label: string;
  title: string;
}

export const CARD70_STAGES: GreetingCardStageMeta[] = [
  { id: 'cube', sourceCard: '70', label: '1. Khối ảnh', title: 'Khối Ảnh Đôi 3D Xoay (Card 70)' },
  { id: 'cake', sourceCard: '70', label: '2. Bánh kem', title: 'Bánh Kem 2 Tầng & Thổi Nến (Card 70)' },
  { id: 'cutting', sourceCard: '70', label: '3. Cắt bánh', title: 'Vuốt Cắt Bánh 3D (Card 70)' },
  { id: 'letter', sourceCard: '70', label: '4. Bức thư', title: 'Thư Giấy Xé Viền Gõ Chữ (Card 70)' },
  { id: 'celebrate', sourceCard: '70', label: '5. Polaroid', title: 'Pháo Tim Sao & Polaroid 3D (Card 70)' },
];

export interface GreetingCardProps {
  /** Cấu hình đồng bộ 1 lần cho toàn bộ thiệp Card 70 */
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

  const defaultStage = initialStage ?? mergedConfig.initialStage ?? 'cube';
  const [internalStage, setInternalStage] = useState<GreetingCardStageId>(defaultStage);
  const targetStage = controlledStage ?? internalStage;

  const [internalRunId, setInternalRunId] = useState<string>(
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
    };
  }, []);

  const synced = useMemo(() => resolveSynchronizedCards(mergedConfig), [mergedConfig]);
  const effectiveRunId = runtimeOverrides?.runId || internalRunId;

  const runtime = useMemo<CardRuntime>(
    () => ({
      instanceId: 'birthday-card-70',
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

  const handleReplayAll = useCallback(() => {
    setInternalRunId(`run_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
    goToStage('cube');
  }, [goToStage]);

  const handleStageEvent = useCallback(
    (ev: CardEvent) => {
      onEvent?.(ev);
    },
    [onEvent]
  );

  return (
    <div className={`bc70-shell ${className}`} style={style} data-stage={targetStage}>
      <div className="bc70-stage-layer">
        <Card70Stage
          config={synced.card70}
          runtime={runtime}
          activeChapter={targetStage}
          hasBottomNav={mergedConfig.showStageNavigation}
          onChapterChange={goToStage}
          onReplayAll={handleReplayAll}
          emit={handleStageEvent}
        />
      </div>

      {mergedConfig.showStageNavigation && (
        <div className="bc70-hud-overlay">
          <nav className="bc70-hud-bar" aria-label="Chuyển màn trong thiệp">
            {CARD70_STAGES.map((stage) => {
              const isActive = targetStage === stage.id;
              const Icon =
                stage.id === 'cube'
                  ? Box
                  : stage.id === 'cake'
                  ? Cake
                  : stage.id === 'cutting'
                  ? Scissors
                  : stage.id === 'letter'
                  ? Mail
                  : Sparkles;
              return (
                <button
                  key={stage.id}
                  type="button"
                  className={`bc70-stage-tab ${isActive ? 'is-active' : ''}`}
                  onClick={() => goToStage(stage.id)}
                  title={stage.title}
                  aria-current={isActive ? 'step' : undefined}
                >
                  <Icon size={12} />
                  <span>{stage.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </div>
  );
};

export default GreetingCard;
