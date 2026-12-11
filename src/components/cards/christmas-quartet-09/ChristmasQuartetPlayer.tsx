"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { RotateCcw, Volume2, VolumeX, Play, Pause, ChevronRight } from "lucide-react";
import type { InvitationContent } from "@/lib/templates/schema";
import { ViewerErrorBoundary } from "@/components/cards/card-01-first-gift/ViewerErrorBoundary";
import {
  GreetingCard,
  CARD_STAGES,
  type GreetingCardStageId,
} from "./GreetingCard";
import type { CardEvent } from "./runtime";
import { buildChristmasQuartet09Config } from "./christmasQuartet09Mapper";
import "./styles.css";

export type ChristmasQuartetStage = GreetingCardStageId;

export interface ChristmasQuartetPlayerProps {
  content: InvitationContent;
  /** When true (demo page / demo modal), automatically plays through all 4 stages in a loop */
  autoDemo?: boolean;
  /** When true (editor/demo preview), shows subtle stage switcher pills */
  isPreview?: boolean;
  /** Optional external stage jump from editor */
  forcedStage?: ChristmasQuartetStage;
}

const STAGE_ORDER: ChristmasQuartetStage[] = [
  "card-9",
  "card-13",
  "card-21",
  "card-25",
];

export const ChristmasQuartetPlayer: React.FC<ChristmasQuartetPlayerProps> = ({
  content,
  autoDemo = false,
  isPreview = false,
  forcedStage,
}) => {
  const { cardConfig, musicUrl } = useMemo(
    () => buildChristmasQuartet09Config(content),
    [content]
  );

  const [stage, setStage] = useState<ChristmasQuartetStage>(
    forcedStage || "card-9"
  );
  const [runKey, setRunKey] = useState<number>(1);
  const [autoRunning, setAutoRunning] = useState<boolean>(autoDemo);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioMuted, setAudioMuted] = useState<boolean>(autoDemo);
  const [audioStarted, setAudioStarted] = useState<boolean>(false);

  useEffect(() => {
    setAutoRunning(autoDemo);
  }, [autoDemo]);

  const prevForcedStageRef = useRef<ChristmasQuartetStage | undefined>(forcedStage);
  useEffect(() => {
    if (!forcedStage || forcedStage === prevForcedStageRef.current) return;
    prevForcedStageRef.current = forcedStage;
    setStage(forcedStage);
  }, [forcedStage]);

  // Continuous background music across all 4 stages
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
    setStage("card-9");
    setRunKey((k) => k + 1);
  }, []);

  // In autoDemo mode, hold Card 25 for ~10s then loop back to Card 9
  useEffect(() => {
    if (!autoRunning || stage !== "card-25") return;
    const t = window.setTimeout(() => {
      handleReplayAll();
    }, 10000);
    return () => window.clearTimeout(t);
  }, [autoRunning, stage, handleReplayAll]);

  const effectiveConfig = useMemo(
    () => ({
      ...cardConfig,
      card9: {
        ...cardConfig.card9,
        autoplay: autoRunning ? true : cardConfig.card9.autoplay,
      },
      card21: {
        ...cardConfig.card21,
        autoStartOpened: autoRunning ? true : cardConfig.card21.autoStartOpened,
      },
    }),
    [cardConfig, autoRunning]
  );

  const handleCardEvent = useCallback(
    (ev: CardEvent) => {
      if (ev.type === "interaction" || ev.type === "reveal") {
        ensureAudioPlaying();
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
      className="cq09-player-root"
      onPointerDown={ensureAudioPlaying}
      onContextMenu={(e) => e.preventDefault()}
      role="region"
      aria-label="Thiệp Giáng Sinh 4 màn — Lịch Kỷ Niệm & Vũ Trụ Tuyết"
    >
      <ViewerErrorBoundary>
        <GreetingCard
          config={effectiveConfig}
          activeStage={stage}
          onStageChange={setStage}
          onEvent={handleCardEvent}
          runtimeOverrides={{
            runId: `cq09-${runKey}`,
          }}
        />
      </ViewerErrorBoundary>

      {/* Top HUD: Stage Pills + Audio Toggle */}
      <div className="cq09-player-hud-top">
        <div className="cq09-hud-group">
          <div className="cq09-stage-pills" role="tablist" aria-label="Chuyển màn thiệp">
            {CARD_STAGES.map((item, idx) => (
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
                className={`cq09-stage-dot ${stage === item.id ? "active" : ""}`}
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
              className="cq09-hud-pill cq09-hud-compact"
              title={autoRunning ? "Tạm dừng tự chạy demo" : "Bật tự chạy demo"}
            >
              {autoRunning ? <Pause size={11} /> : <Play size={11} />}
              <span>{autoRunning ? "Tự chạy" : "Thủ công"}</span>
            </button>
          )}
        </div>

        <div className="cq09-hud-group">
          {stage === "card-25" && (
            <button
              type="button"
              className="cq09-hud-pill"
              onClick={(e) => {
                e.stopPropagation();
                handleReplayAll();
              }}
              title="Xem lại từ đầu"
            >
              <RotateCcw size={13} />
              <span className="cq09-hud-text-optional">Xem lại</span>
            </button>
          )}

          {musicUrl && (
            <button
              type="button"
              className="cq09-hud-pill"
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
              <span className="cq09-hud-text-optional">
                {audioMuted ? "Bật nhạc" : "Nhạc nền"}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Subtle Bottom Action for advancing manually when exploring */}
      {nextStageId && !autoRunning && stage !== "card-9" && (
        <div className="cq09-hud-bottom">
          <button
            type="button"
            className="cq09-hud-pill"
            onClick={(e) => {
              e.stopPropagation();
              ensureAudioPlaying();
              setStage(nextStageId);
            }}
          >
            <span>
              Tiếp tục: {CARD_STAGES[currentStageIndex + 1]?.label || "Màn tiếp theo"}
            </span>
            <ChevronRight size={13} />
          </button>
        </div>
      )}
    </div>
  );
};

export default ChristmasQuartetPlayer;
