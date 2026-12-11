"use client";

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import type { Card70SyncedConfig } from '../../../config';
import {
  buildTornPaperClipPath,
  computeSequentialTypewriter,
  type Card70Phase,
} from '../utils/card70Math';

export interface TornLetterModalProps {
  config: Card70SyncedConfig;
  phase: Card70Phase;
  isPaused: boolean;
  reducedMotion: boolean;
  speed: number;
  onClose: () => void;
}

export const TornLetterModal: React.FC<TornLetterModalProps> = ({
  config,
  phase,
  isPaused,
  reducedMotion,
  speed,
  onClose,
}) => {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  const visible = phase === 'letter' || phase === 'closing';
  const tornClipPath = useMemo(() => buildTornPaperClipPath(config.seed), [config.seed]);

  useEffect(() => {
    if (phase === 'letter') {
      setPhotoIndex(0);
      setElapsedSec(reducedMotion ? 999 : 0);
      lastTimeRef.current = null;
    }
  }, [phase, reducedMotion]);

  useEffect(() => {
    if (phase !== 'letter' || reducedMotion) return;

    const tick = (now: number) => {
      rafRef.current = requestAnimationFrame(tick);
      if (lastTimeRef.current === null) {
        lastTimeRef.current = now;
        return;
      }
      const rawDt = Math.min(0.05, Math.max(0, (now - lastTimeRef.current) / 1000));
      lastTimeRef.current = now;
      if (isPaused) return;
      const mult = typeof speed === 'number' && speed > 0 ? speed : 1.0;
      setElapsedSec((prev) => prev + rawDt * mult);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [phase, isPaused, reducedMotion, speed]);

  const { titleVisible, bodyVisible, finished } = useMemo(
    () =>
      computeSequentialTypewriter(
        config.letterTitle,
        config.letterMessage,
        elapsedSec,
        config.typingSpeed
      ),
    [config.letterTitle, config.letterMessage, elapsedSec, config.typingSpeed]
  );

  if (!visible) return null;

  const photos = config.photos;
  const activePhoto = photos[photoIndex % Math.max(1, photos.length)];

  return (
    <div
      className={`bc70-curtain-backdrop ${phase === 'closing' ? 'is-closing' : 'is-open'}`}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label={config.letterTitle}
    >
      <div
        className="bc70-letter-frame"
        style={{ backgroundColor: config.letterFrameColor }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="bc70-letter-close"
          aria-label="Đóng lá thư"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
        >
          <X size={17} strokeWidth={2.5} />
        </button>

        <div
          className="bc70-letter-parchment"
          style={{
            backgroundColor: config.letterPaperColor,
            clipPath: tornClipPath,
            WebkitClipPath: tornClipPath,
          }}
        >
          <h2 className="bc70-letter-heading">{titleVisible || '\u00A0'}</h2>

          <div className="bc70-letter-body-scroll">
            <div className="bc70-letter-body-grid">
              {activePhoto && (
                <button
                  type="button"
                  className="bc70-letter-photo-box"
                  title="Chạm để xem ảnh tiếp theo"
                  onClick={() => setPhotoIndex((i) => (i + 1) % photos.length)}
                >
                  <img
                    className="bc70-letter-photo-img"
                    src={activePhoto.url}
                    alt={`Kỷ niệm ${(photoIndex % photos.length) + 1}`}
                  />
                  <span className="bc70-letter-photo-badge">
                    {(photoIndex % photos.length) + 1}/{photos.length}
                  </span>
                </button>
              )}

              <p className="bc70-letter-message">
                {bodyVisible}
                {!finished && phase === 'letter' && (
                  <span className="bc70-typing-caret" aria-hidden="true" />
                )}
              </p>
            </div>
          </div>

          <div className="bc70-letter-footer">
            <button
              type="button"
              className="bc70-letter-continue-btn"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
            >
              <Sparkles size={14} />
              <span>Đóng thư &amp; mở pháo hoa</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
