"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type { CardEvent, CardRuntime } from '../../runtime';
import type { Card21SyncedConfig } from '../../config';
import { tokenizeIntoWordGroups } from './utils/textReveal';
import { FestiveChimePlayer } from './utils/chimeAudio';
import './card21.css';

const COVER_IMG_URL = '/cards/christmas-quartet-09/cover.webp';
const LETTER_IMG_URL = '/cards/christmas-quartet-09/letter.webp';

type CardStage = 'sealed' | 'holding' | 'opening' | 'opened';

export interface Card21StageProps {
  config: Card21SyncedConfig;
  runtime: CardRuntime;
  emit: (event: CardEvent) => void;
  onOpenedChange?: (opened: boolean) => void;
}

export const Card21Stage: React.FC<Card21StageProps> = ({
  config,
  runtime,
  emit,
  onOpenedChange,
}) => {
  const [stage, setStage] = useState<CardStage>(() =>
    config.autoStartOpened ? 'opened' : 'sealed'
  );
  const [holdProgress, setHoldProgress] = useState<number>(0);
  const [titleVisible, setTitleVisible] = useState<boolean>(config.autoStartOpened);
  const [revealedCount, setRevealedCount] = useState<number>(0);
  const [muted, setMuted] = useState<boolean>(false);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });

  const stageRef = useRef<CardStage>(stage);
  stageRef.current = stage;

  const holdStartRef = useRef<number | null>(null);
  const drainStartRef = useRef<number | null>(null);
  const drainFromRef = useRef<number>(0);
  const revealStartRef = useRef<number | null>(null);
  const completedRunRef = useRef<string>('');
  const rafRef = useRef<number | null>(null);
  const audioRef = useRef<FestiveChimePlayer | null>(null);

  const { groups, totalGraphemes } = useMemo(
    () => tokenizeIntoWordGroups(config.letterMessage),
    [config.letterMessage]
  );

  const bodyScale = useMemo(() => {
    const userFactor = Math.max(0.75, Math.min(1.25, (config.fontSize || 16) / 16));
    const len = config.letterMessage.length;
    const lenFactor = len > 420 ? 0.76 : len > 280 ? 0.85 : len > 210 ? 0.92 : 1.0;
    return Number((userFactor * lenFactor).toFixed(3));
  }, [config.fontSize, config.letterMessage.length]);

  useEffect(() => {
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    holdStartRef.current = null;
    drainStartRef.current = null;
    revealStartRef.current = null;
    completedRunRef.current = '';
    setTilt({ rx: 0, ry: 0 });

    if (config.autoStartOpened) {
      stageRef.current = 'opened';
      setStage('opened');
      setHoldProgress(1);
      setTitleVisible(true);
      setRevealedCount(0);
      revealStartRef.current = performance.now();
      onOpenedChange?.(true);
    } else {
      stageRef.current = 'sealed';
      setStage('sealed');
      setHoldProgress(0);
      setTitleVisible(false);
      setRevealedCount(0);
      onOpenedChange?.(false);
    }
  }, [runtime.runId, config.autoStartOpened, onOpenedChange]);

  const triggerOpen = useCallback(() => {
    if (stageRef.current === 'opening' || stageRef.current === 'opened') return;

    stageRef.current = 'opening';
    setStage('opening');
    setHoldProgress(1);
    holdStartRef.current = null;
    drainStartRef.current = null;

    if (config.soundEnabled && !muted) {
      audioRef.current ??= new FestiveChimePlayer();
      audioRef.current.playOpenChime();
    }

    emit({ type: 'interaction', name: 'card-21-letter-opened', stageId: 'card-21' });

    window.setTimeout(() => {
      stageRef.current = 'opened';
      setStage('opened');
      setTitleVisible(true);
      setRevealedCount(0);
      revealStartRef.current = performance.now() + 340;
      onOpenedChange?.(true);
    }, 520);
  }, [config.soundEnabled, muted, emit, onOpenedChange]);

  useEffect(() => {
    const tick = (now: number) => {
      rafRef.current = requestAnimationFrame(tick);
      if (runtime.isPaused) return;
      const speedMult = typeof runtime.speed === 'number' && runtime.speed > 0 ? runtime.speed : 1.0;

      if (stageRef.current === 'holding' && holdStartRef.current !== null) {
        const elapsed = ((now - holdStartRef.current) / 1000) * speedMult;
        const target = Math.max(0.4, config.holdDuration);
        const p = Math.min(1, elapsed / target);
        setHoldProgress(p);
        if (p >= 1) {
          triggerOpen();
        }
      }

      if (stageRef.current === 'sealed' && drainStartRef.current !== null) {
        const drainElapsed = (now - drainStartRef.current) / 1000;
        const f = Math.min(1, drainElapsed / 0.24);
        const nextP = drainFromRef.current * (1 - f);
        setHoldProgress(nextP);
        if (f >= 1) {
          drainStartRef.current = null;
          setHoldProgress(0);
        }
      }

      if (stageRef.current === 'opened' && revealStartRef.current !== null) {
        const elapsedSec = ((now - revealStartRef.current) / 1000) * speedMult;
        if (elapsedSec > 0) {
          const nextCount = Math.min(totalGraphemes, Math.floor(elapsedSec * config.revealSpeed));
          setRevealedCount((prev) => (nextCount !== prev ? nextCount : prev));

          if (nextCount >= totalGraphemes && completedRunRef.current !== runtime.runId) {
            completedRunRef.current = runtime.runId;
            emit({ type: 'complete', runId: runtime.runId, stageId: 'card-21' });
          }
        }
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [
    config.holdDuration,
    config.revealSpeed,
    totalGraphemes,
    runtime.isPaused,
    runtime.speed,
    runtime.runId,
    triggerOpen,
    emit,
  ]);

  const handleHoldStart = useCallback(
    (e?: React.PointerEvent<HTMLButtonElement>) => {
      if (stageRef.current !== 'sealed') return;
      e?.currentTarget.setPointerCapture?.(e.pointerId);
      drainStartRef.current = null;
      holdStartRef.current = performance.now() - holdProgress * config.holdDuration * 1000;
      stageRef.current = 'holding';
      setStage('holding');

      if (config.soundEnabled && !muted) {
        audioRef.current ??= new FestiveChimePlayer();
        audioRef.current.playHoldStart();
      }
    },
    [holdProgress, config.holdDuration, config.soundEnabled, muted]
  );

  const handleHoldEnd = useCallback(() => {
    if (stageRef.current !== 'holding') return;
    holdStartRef.current = null;
    drainFromRef.current = holdProgress;
    drainStartRef.current = performance.now();
    stageRef.current = 'sealed';
    setStage('sealed');
  }, [holdProgress]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if ((e.key === ' ' || e.key === 'Enter') && stageRef.current === 'sealed') {
        e.preventDefault();
        handleHoldStart();
      }
    },
    [handleHoldStart]
  );

  const handleKeyUp = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if ((e.key === ' ' || e.key === 'Enter') && stageRef.current === 'holding') {
        handleHoldEnd();
      }
    },
    [handleHoldEnd]
  );

  const handleCoverMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 8, ry: nx * 10 });
  }, []);

  const handleCoverLeave = useCallback(() => {
    setTilt({ rx: 0, ry: 0 });
  }, []);

  const handleRevealAll = useCallback(() => {
    revealStartRef.current = null;
    setRevealedCount(totalGraphemes);
    if (completedRunRef.current !== runtime.runId) {
      completedRunRef.current = runtime.runId;
      emit({ type: 'complete', runId: runtime.runId, stageId: 'card-21' });
    }
  }, [totalGraphemes, runtime.runId, emit]);

  const handleReplay = useCallback(() => {
    holdStartRef.current = null;
    drainStartRef.current = null;
    revealStartRef.current = null;
    completedRunRef.current = '';
    setHoldProgress(0);
    setTitleVisible(false);
    setRevealedCount(0);
    stageRef.current = 'sealed';
    setStage('sealed');
    onOpenedChange?.(false);
  }, [onOpenedChange]);

  const ringRadius = 36;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeOffset = ringCircumference * (1 - holdProgress);
  const isWriting = stage === 'opened' && revealedCount < totalGraphemes;

  return (
    <div
      className="c21-root"
      style={
        {
          '--c21-bg': config.backdropColor,
          '--c21-ink': config.inkColor,
          '--c21-accent': config.accentColor,
          '--c21-body-scale': bodyScale,
        } as React.CSSProperties
      }
    >
      {stage !== 'opened' && (
        <div className={`c21-cover-stage ${stage === 'opening' ? 'is-opening' : ''}`}>
          <div
            className={`c21-postcard-frame ${stage === 'holding' ? 'is-holding' : ''}`}
            onPointerMove={handleCoverMove}
            onPointerLeave={handleCoverLeave}
            style={{
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${
                stage === 'holding' ? 1.03 : 1
              })`,
            }}
          >
            <img className="c21-cover-img" src={COVER_IMG_URL} alt="Bưu thiếp Giáng Sinh Ông Già Noel" />
            <div className="c21-cover-sheen" />

            <div className="c21-addr-line-1" aria-hidden="true">
              Gửi: {config.recipientName}
            </div>
            <div className="c21-addr-line-2" aria-hidden="true">
              Từ: {config.senderName}
            </div>

            <button
              type="button"
              className="c21-hold-hotspot"
              aria-label={config.holdHintText}
              onPointerDown={handleHoldStart}
              onPointerUp={handleHoldEnd}
              onPointerCancel={handleHoldEnd}
              onLostPointerCapture={handleHoldEnd}
              onKeyDown={handleKeyDown}
              onKeyUp={handleKeyUp}
            >
              <span className="c21-hotspot-pulse" />
              <span className="c21-hotspot-spark" />
              <svg className="c21-progress-svg" viewBox="0 0 88 88">
                <circle
                  cx="44"
                  cy="44"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(254, 240, 138, 0.3)"
                  strokeWidth="4"
                />
                <circle
                  cx="44"
                  cy="44"
                  r={ringRadius}
                  fill="none"
                  stroke={config.accentColor}
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={strokeOffset}
                />
              </svg>
            </button>
          </div>

          <div className="c21-hold-hint">
            <Sparkles size={14} color="#b45309" />
            <span>
              {stage === 'holding'
                ? `Đang mở dấu bưu điện... ${Math.round(holdProgress * 100)}%`
                : config.holdHintText}
            </span>
          </div>
        </div>
      )}

      {stage === 'opened' && (
        <div className="c21-letter-stage">
          <div className="c21-letter-card">
            <img className="c21-letter-img" src={LETTER_IMG_URL} alt="Thư từ bàn làm việc của Ông Già Noel" />

            <div className="c21-letter-text-zone">
              <div className="c21-letter-text-inner">
                <h2 className={`c21-letter-title ${titleVisible ? 'is-visible' : ''}`}>
                  {config.greetingTitle}
                </h2>

                <p className="c21-letter-body" aria-label={config.letterMessage}>
                  {groups.map((group) => {
                    if (group.isWhitespace) {
                      return group.chars.map((ch) => (
                        <span
                          key={ch.index}
                          className={`c21-space ${ch.index < revealedCount ? 'is-settled' : 'is-hidden'}`}
                        >
                          {ch.text === '\n' ? <br /> : ' '}
                        </span>
                      ));
                    }

                    return (
                      <span key={group.wordIndex} className="c21-word-wrap">
                        {group.chars.map((ch) => {
                          const isRevealed = ch.index < revealedCount;
                          const isFresh =
                            config.revealStyle !== 'ink-fade' &&
                            isRevealed &&
                            ch.index >= revealedCount - 5 &&
                            isWriting;
                          const isActiveTip = isWriting && ch.index === revealedCount - 1;

                          const charClass = !isRevealed
                            ? 'is-hidden'
                            : isFresh
                            ? config.revealStyle === 'gold-spark'
                              ? 'is-fresh-spark'
                              : 'is-fresh-glow'
                            : 'is-settled';

                          return (
                            <span key={ch.index} className={`c21-char ${charClass}`}>
                              {ch.text}
                              {isActiveTip && <span className="c21-writing-spark" aria-hidden="true" />}
                            </span>
                          );
                        })}
                      </span>
                    );
                  })}
                </p>
              </div>
            </div>

            <div className="c21-corner-actions">
              {config.soundEnabled && (
                <button
                  type="button"
                  className="c21-corner-btn"
                  onClick={() => setMuted((m) => !m)}
                  title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
                >
                  {muted ? <VolumeX size={12} /> : <Volume2 size={12} />}
                </button>
              )}
              {isWriting ? (
                <button type="button" className="c21-corner-btn" onClick={handleRevealAll}>
                  <Sparkles size={12} /> Hiện hết
                </button>
              ) : (
                <button type="button" className="c21-corner-btn" onClick={handleReplay}>
                  <RotateCcw size={12} /> Đóng thư
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
