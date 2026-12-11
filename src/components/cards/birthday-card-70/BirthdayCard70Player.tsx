"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { RotateCcw, Volume2, VolumeX, Play, Pause, ChevronRight } from "lucide-react";
import type { InvitationContent } from "@/lib/templates/schema";
import { ViewerErrorBoundary } from "@/components/cards/card-01-first-gift/ViewerErrorBoundary";
import {
  GreetingCard,
  CARD70_STAGES,
  type GreetingCardStageId,
} from "./GreetingCard";
import type { CardEvent } from "./runtime";
import { buildBirthdayCard70Config } from "./birthdayCard70Mapper";
import "./styles.css";

export type BirthdayCard70Stage = GreetingCardStageId;

export interface BirthdayCard70PlayerProps {
  content: InvitationContent;
  /** When true (demo page / demo modal), automatically plays through all 5 stages in a loop */
  autoDemo?: boolean;
  /** When true (editor/demo preview), shows subtle stage switcher controls */
  isPreview?: boolean;
  /** Optional external stage jump from editor */
  forcedStage?: BirthdayCard70Stage;
}

const STAGE_ORDER: BirthdayCard70Stage[] = [
  "cube",
  "cake",
  "cutting",
  "letter",
  "celebrate",
];

const AUTO_DEMO_DURATIONS_MS: Record<BirthdayCard70Stage, number> = {
  cube: 3800,
  cake: 3800,
  cutting: 3400,
  letter: 5200,
  celebrate: 7500,
};

export const BirthdayCard70Player: React.FC<BirthdayCard70PlayerProps> = ({
  content,
  autoDemo = false,
  isPreview = false,
  forcedStage,
}) => {
  const { cardConfig, musicUrl } = useMemo(
    () => buildBirthdayCard70Config(content),
    [content]
  );

  const [stage, setStage] = useState<BirthdayCard70Stage>(forcedStage || "cube");
  const [runKey, setRunKey] = useState<number>(1);
  const [autoRunning, setAutoRunning] = useState<boolean>(autoDemo);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioMuted, setAudioMuted] = useState<boolean>(autoDemo);
  const [audioStarted, setAudioStarted] = useState<boolean>(false);

  useEffect(() => {
    setAutoRunning(autoDemo);
  }, [autoDemo]);

  const prevForcedStageRef = useRef<BirthdayCard70Stage | undefined>(forcedStage);
  useEffect(() => {
    if (!forcedStage || forcedStage === prevForcedStageRef.current) return;
    prevForcedStageRef.current = forcedStage;
    setStage(forcedStage);
  }, [forcedStage]);

  // Continuous background music across all 5 stages
  useEffect(() => {
    if (!musicUrl) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      setAudioStarted(false);
      return;
    }
    try {
      const audio = new Audio(musicUrl);
      audio.loop = true;
      audio.volume = 0.45;
      audioRef.current = audio;
      return () => {
        audio.pause();
        audioRef.current = null;
      };
    } catch {
      return undefined;
    }
  }, [musicUrl]);

  const ensureAudioPlaying = useCallback(() => {
    if (!musicUrl || audioMuted || !audioRef.current) return;
    if (!audioRef.current.paused) {
      setAudioStarted(true);
      return;
    }
    void audioRef.current
      .play()
      .then(() => setAudioStarted(true))
      .catch(() => {});
  }, [musicUrl, audioMuted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!musicUrl || audioMuted) {
      audio.pause();
    } else if (audioStarted) {
      void audio.play().catch(() => {});
    }
  }, [musicUrl, audioMuted, audioStarted]);

  const handleReplayAll = useCallback(() => {
    setStage("cube");
    setRunKey((k) => k + 1);
  }, []);

  // Auto-advance through all 5 stages in autoDemo mode
  useEffect(() => {
    if (!autoRunning) return;
    const idx = STAGE_ORDER.indexOf(stage);
    const delay = AUTO_DEMO_DURATIONS_MS[stage] || 4000;
    const t = window.setTimeout(() => {
      if (idx >= 0 && idx < STAGE_ORDER.length - 1) {
        setStage(STAGE_ORDER[idx + 1]);
      } else {
        handleReplayAll();
      }
    }, delay);
    return () => window.clearTimeout(t);
  }, [autoRunning, stage, handleReplayAll]);

  const effectiveConfig = useMemo(
    () => ({
      ...cardConfig,
      showStageNavigation: false,
    }),
    [cardConfig]
  );

  const handleCardEvent = useCallback(
    (ev: CardEvent) => {
      if (ev.type === "interaction" || ev.type === "reveal") {
        ensureAudioPlaying();
        if (ev.type === "interaction") {
          setAutoRunning(false);
        }
      }
    },
    [ensureAudioPlaying]
  );

  const currentStageIndex = STAGE_ORDER.indexOf(stage);
  const nextStageId =
    currentStageIndex >= 0 && currentStageIndex < STAGE_ORDER.length - 1
      ? STAGE_ORDER[currentStageIndex + 1]
      : null;

  return (
    <div
      className="bc70-player-root"
      onPointerDown={ensureAudioPlaying}
      onContextMenu={(e) => e.preventDefault()}
      role="region"
      aria-label="Thiệp Sinh Nhật 5 màn — Khối Ảnh 3D & Bánh Kem"
    >
      <ViewerErrorBoundary>
        <GreetingCard
          config={effectiveConfig}
          activeStage={stage}
          onStageChange={setStage}
          onEvent={handleCardEvent}
          runtimeOverrides={{
            runId: `bc70-${runKey}`,
          }}
        />
      </ViewerErrorBoundary>

      {/* Top HUD: Stage Pills + Audio Toggle */}
      <div className="bc70-player-hud-top">
        <div className="bc70-hud-group">
          <div className="bc70-stage-pills" role="tablist" aria-label="Chuyển màn thiệp">
            {CARD70_STAGES.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={stage === item.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setAutoRunning(false);
                  setStage(item.id);
                }}
                className={`bc70-stage-dot ${stage === item.id ? "active" : ""}`}
                title={item.title}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          {isPreview && autoDemo && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setAutoRunning((v) => !v);
              }}
              className="bc70-hud-pill bc70-hud-compact"
              title={autoRunning ? "Tạm dừng tự chạy demo" : "Bật tự chạy demo"}
            >
              {autoRunning ? <Pause size={11} /> : <Play size={11} />}
              <span>{autoRunning ? "Tự chạy" : "Thủ công"}</span>
            </button>
          )}
        </div>

        <div className="bc70-hud-group">
          {stage === "celebrate" && (
            <button
              type="button"
              className="bc70-hud-pill"
              onClick={(e) => {
                e.stopPropagation();
                handleReplayAll();
              }}
              title="Xem lại từ đầu"
            >
              <RotateCcw size={13} />
              <span className="bc70-hud-text-optional">Xem lại</span>
            </button>
          )}

          {musicUrl && (
            <button
              type="button"
              className="bc70-hud-pill"
              onClick={(e) => {
                e.stopPropagation();
                setAudioMuted((prev) => {
                  const nextMuted = !prev;
                  if (!nextMuted && audioRef.current) {
                    setAudioStarted(true);
                    void audioRef.current.play().catch(() => {});
                  } else if (nextMuted && audioRef.current) {
                    audioRef.current.pause();
                  }
                  return nextMuted;
                });
              }}
              title={audioMuted ? "Bật nhạc nền" : "Tắt nhạc nền"}
            >
              {audioMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
              <span className="bc70-hud-text-optional">
                {audioMuted ? "Bật nhạc" : "Nhạc nền"}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Subtle Bottom Skip Action when manually previewing cutting stage */}
      {isPreview && nextStageId && !autoRunning && stage === "cutting" && (
        <div className="bc70-player-hud-skip">
          <button
            type="button"
            className="bc70-hud-pill"
            onClick={(e) => {
              e.stopPropagation();
              ensureAudioPlaying();
              setStage(nextStageId);
            }}
          >
            <span>
              Tiếp: {CARD70_STAGES[currentStageIndex + 1]?.label || "Màn tiếp theo"}
            </span>
            <ChevronRight size={13} />
          </button>
        </div>
      )}
    </div>
  );
};

export default BirthdayCard70Player;
