"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { RotateCcw } from 'lucide-react';
import type { Card70SyncedConfig, GreetingCardStageId } from '../../config';
import {
  CardCanvasBoundary,
  useCardFrame,
  type CardEvent,
  type CardRuntime,
} from '../../runtime';
import { useCard70FontsReady } from './utils/fontLoader';
import {
  computeResponsiveCameraPreset,
  isValidCakeSlash,
  type Card70Phase,
  type SlashLine,
} from './utils/card70Math';
import {
  createCakeTopTexture,
  createCandleTexture,
  createPhotoFaceTexture,
  createPolaroidCardTexture,
} from './utils/textures3D';
import { PhotoDoubleCube3D } from './components/PhotoDoubleCube3D';
import { BirthdayPhotoCake3D } from './components/BirthdayPhotoCake3D';
import { CelebrationBurstAndTunnel3D } from './components/CelebrationBurstAndTunnel3D';
import { DecorStickersLayer } from './components/DecorStickersLayer';
import { TornLetterModal } from './components/TornLetterModal';

interface OrbitControlsHandle {
  target: THREE.Vector3;
  enabled: boolean;
  enableDamping: boolean;
  dampingFactor: number;
  rotateSpeed: number;
  zoomSpeed: number;
  enablePan: boolean;
  minDistance: number;
  maxDistance: number;
  minPolarAngle: number;
  maxPolarAngle: number;
  update: () => void;
}

function mapPhaseToChapter(phase: Card70Phase): GreetingCardStageId {
  switch (phase) {
    case 'cube':
    case 'focus':
      return 'cube';
    case 'cake':
    case 'blowing':
      return 'cake';
    case 'cutting':
    case 'splitting':
      return 'cutting';
    case 'letter':
    case 'closing':
      return 'letter';
    case 'celebrate':
      return 'celebrate';
  }
}

interface Card70CanvasSceneProps {
  config: Card70SyncedConfig;
  runtime: CardRuntime;
  phase: Card70Phase;
  phaseRef: React.MutableRefObject<Card70Phase>;
  cutsDone: number;
  cutsDoneRef: React.MutableRefObject<number>;
  blowProgressRef: React.MutableRefObject<number>;
  splitProgressRef: React.MutableRefObject<number>;
  cakeOpacityRef: React.MutableRefObject<number>;
  onSelectCube: () => void;
  onFocusComplete: () => void;
  onBlowComplete: () => void;
  onSplitComplete: () => void;
  onSlashRegistered: (slash: SlashLine, nextCount: number) => void;
  onLiveTrailChange: (pts: Array<{ x: number; y: number }>) => void;
}

const Card70CanvasScene: React.FC<Card70CanvasSceneProps> = ({
  config,
  runtime,
  phase,
  phaseRef,
  cutsDone,
  cutsDoneRef,
  blowProgressRef,
  splitProgressRef,
  cakeOpacityRef,
  onSelectCube,
  onFocusComplete,
  onBlowComplete,
  onSplitComplete,
  onSlashRegistered,
  onLiveTrailChange,
}) => {
  const { controls, camera, gl, viewport } = useThree();

  const [photoTextures, setPhotoTextures] = useState<THREE.Texture[]>([]);
  const [cakeSideTextures, setCakeSideTextures] = useState<THREE.Texture[]>([]);
  const [focusTexture, setFocusTexture] = useState<THREE.Texture | null>(null);
  const [polaroidTextures, setPolaroidTextures] = useState<THREE.Texture[]>([]);
  const [topCapTexture, setTopCapTexture] = useState<THREE.Texture | null>(null);
  const [candleTexture, setCandleTexture] = useState<THREE.Texture | null>(null);

  const isUserOrbitingRef = useRef(false);
  const camTargetPosRef = useRef(new THREE.Vector3(0, 0.35, 5.75));
  const camLookAtRef = useRef(new THREE.Vector3(0, -0.08, 0));
  const camTransitioningRef = useRef(false);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const swipePointsRef = useRef<Array<{ x: number; y: number }>>([]);

  useEffect(() => {
    gl.setClearColor(0x000000, 0);
    gl.domElement.style.touchAction = 'none';
  }, [gl]);

  const photoUrlsKey = useMemo(
    () => config.photos.map((p) => p.url).join('|'),
    [config.photos]
  );

  useEffect(() => {
    let cancelled = false;
    const createdTextures: THREE.Texture[] = [];

    const loadAll = async () => {
      const urls = config.photos.map((p) => p.url);
      const faceList = await Promise.all(urls.map((u) => createPhotoFaceTexture(u, 512, 3)));
      const cakeSideList = await Promise.all(urls.map((u) => createPhotoFaceTexture(u, 512, 0)));
      const focusTex = await createPhotoFaceTexture(urls[1] ?? urls[0] ?? '', 512, 16);
      const polaroidList = await Promise.all(
        urls.map((u) => createPolaroidCardTexture(u, 384, 460))
      );
      const topCap = await createCakeTopTexture(urls[0] ?? '', 512);
      const candleTex = await createCandleTexture(urls[2] ?? urls[0] ?? '');

      createdTextures.push(
        ...faceList,
        ...cakeSideList,
        focusTex,
        ...polaroidList,
        topCap,
        candleTex
      );

      if (cancelled) {
        createdTextures.forEach((t) => t.dispose());
        return;
      }

      setPhotoTextures(faceList);
      setCakeSideTextures(cakeSideList);
      setFocusTexture(focusTex);
      setPolaroidTextures(polaroidList);
      setTopCapTexture(topCap);
      setCandleTexture(candleTex);
    };

    loadAll();

    return () => {
      cancelled = true;
      createdTextures.forEach((t) => t.dispose());
    };
  }, [photoUrlsKey, config.photos]);

  useEffect(() => {
    const aspect = viewport.width / Math.max(0.1, viewport.height);
    const preset = computeResponsiveCameraPreset(phase, aspect);
    camTargetPosRef.current.set(...preset.position);
    camLookAtRef.current.set(...preset.target);
    camTransitioningRef.current = true;

    const oc = controls as unknown as OrbitControlsHandle | undefined;
    if (oc) {
      oc.enableDamping = true;
      oc.dampingFactor = 0.06;
      oc.rotateSpeed = 0.85;
      oc.zoomSpeed = 0.85;
      oc.enablePan = false;
      oc.minDistance = 3.2;
      oc.maxDistance = 18.0;
      oc.minPolarAngle = 0.22;
      oc.maxPolarAngle = Math.PI * 0.62;
      oc.enabled = phase === 'cube' || phase === 'cake';
      oc.update();
    }
  }, [phase, controls, viewport.width, viewport.height]);

  useEffect(() => {
    const domEl = gl.domElement;
    if (!domEl) return;

    const getLocalCoords = (e: PointerEvent) => {
      const rect = domEl.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        width: rect.width,
        height: rect.height,
      };
    };

    const onPointerDown = (e: PointerEvent) => {
      if (phaseRef.current === 'cutting') {
        if (cutsDoneRef.current >= config.cutsRequired) return;
        const pt = getLocalCoords(e);
        swipeStartRef.current = { x: pt.x, y: pt.y };
        swipePointsRef.current = [{ x: pt.x, y: pt.y }];
        onLiveTrailChange([{ x: pt.x, y: pt.y }]);
        domEl.style.cursor = 'crosshair';
        return;
      }

      if (phaseRef.current === 'cube' || phaseRef.current === 'cake') {
        isUserOrbitingRef.current = true;
        camTransitioningRef.current = false;
        domEl.style.cursor = 'grabbing';
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (phaseRef.current !== 'cutting' || !swipeStartRef.current) return;
      const pt = getLocalCoords(e);
      const pts = swipePointsRef.current;
      const last = pts[pts.length - 1];
      if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) >= 4) {
        pts.push({ x: pt.x, y: pt.y });
        if (pts.length > 28) pts.shift();
        onLiveTrailChange([...pts]);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (phaseRef.current === 'cutting' && swipeStartRef.current) {
        const pt = getLocalCoords(e);
        const start = swipeStartRef.current;
        swipeStartRef.current = null;
        swipePointsRef.current = [];
        onLiveTrailChange([]);

        const isNarrow = pt.width < 600;
        const cakeRect = {
          left: pt.width * (isNarrow ? 0.12 : 0.22),
          right: pt.width * (isNarrow ? 0.88 : 0.78),
          top: pt.height * (isNarrow ? 0.2 : 0.26),
          bottom: pt.height * (isNarrow ? 0.86 : 0.84),
        };

        if (isValidCakeSlash(start.x, start.y, pt.x, pt.y, cakeRect)) {
          if (cutsDoneRef.current >= config.cutsRequired) return;
          const nextCount = Math.min(config.cutsRequired, cutsDoneRef.current + 1);
          const angleRad = Math.atan2(pt.y - start.y, pt.x - start.x);
          onSlashRegistered(
            {
              id: Date.now() + nextCount,
              x1: start.x,
              y1: start.y,
              x2: pt.x,
              y2: pt.y,
              angleRad,
            },
            nextCount
          );
        }
        return;
      }

      isUserOrbitingRef.current = false;
      if (phaseRef.current === 'cube' || phaseRef.current === 'cake') {
        domEl.style.cursor = 'grab';
      }
    };

    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    return () => {
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [
    gl,
    config.cutsRequired,
    phaseRef,
    cutsDoneRef,
    onLiveTrailChange,
    onSlashRegistered,
  ]);

  useCardFrame(runtime, ({ deltaSeconds }) => {
    if (camTransitioningRef.current && !isUserOrbitingRef.current) {
      const alpha = runtime.reducedMotion ? 1 : 1 - Math.exp(-5.5 * deltaSeconds);
      camera.position.lerp(camTargetPosRef.current, alpha);
      const oc = controls as unknown as OrbitControlsHandle | undefined;
      if (oc) {
        oc.target.lerp(camLookAtRef.current, alpha);
        oc.update();
      } else {
        camera.lookAt(camLookAtRef.current);
      }
      if (camera.position.distanceTo(camTargetPosRef.current) < 0.025) {
        camTransitioningRef.current = false;
      }
    }
  });

  return (
    <>
      <ambientLight intensity={0.95} />
      <directionalLight position={[3.2, 5.4, 4.6]} intensity={0.95} color="#fff7f2" />
      <directionalLight position={[-3.5, 2.0, -3.0]} intensity={0.35} color="#ffdbe6" />

      <PhotoDoubleCube3D
        runtime={runtime}
        phase={phase}
        photoTextures={photoTextures}
        focusTexture={focusTexture}
        spinSpeed={config.cubeSpinSpeed}
        autoPeek={config.cubeAutoPeek}
        onSelectCube={onSelectCube}
        onFocusComplete={onFocusComplete}
      />

      <BirthdayPhotoCake3D
        runtime={runtime}
        phase={phase}
        photoTextures={cakeSideTextures.length > 0 ? cakeSideTextures : photoTextures}
        topCapTexture={topCapTexture}
        bottomCapTexture={topCapTexture}
        candleTexture={candleTexture}
        spinSpeed={config.cakeSpinSpeed}
        flameColor={config.flameColor}
        spongeColor={config.spongeColor}
        cutsDone={cutsDone}
        cutsRequired={config.cutsRequired}
        blowProgressRef={blowProgressRef}
        splitProgressRef={splitProgressRef}
        cakeOpacityRef={cakeOpacityRef}
        onBlowComplete={onBlowComplete}
        onSplitComplete={onSplitComplete}
      />

      <CelebrationBurstAndTunnel3D
        runtime={runtime}
        active={phase === 'celebrate'}
        polaroidTextures={polaroidTextures}
        confettiIntensity={config.confettiIntensity}
        tunnelSpeed={config.polaroidTunnelSpeed}
        seed={config.seed}
      />
    </>
  );
};

export interface Card70StageProps {
  config: Card70SyncedConfig;
  runtime: CardRuntime;
  activeChapter: GreetingCardStageId;
  hasBottomNav: boolean;
  onChapterChange: (chapter: GreetingCardStageId) => void;
  onReplayAll: () => void;
  emit: (event: CardEvent) => void;
}

export const Card70Stage: React.FC<Card70StageProps> = ({
  config,
  runtime,
  activeChapter,
  hasBottomNav,
  onChapterChange,
  onReplayAll,
  emit,
}) => {
  useCard70FontsReady();

  const [phase, setPhase] = useState<Card70Phase>(activeChapter);
  const [headlineKey, setHeadlineKey] = useState(1);
  const [cutsDone, setCutsDone] = useState(0);
  const [completedSlashes, setCompletedSlashes] = useState<SlashLine[]>([]);
  const [liveTrail, setLiveTrail] = useState<Array<{ x: number; y: number }>>([]);

  const phaseRef = useRef<Card70Phase>(phase);
  phaseRef.current = phase;

  const activeChapterRef = useRef<GreetingCardStageId>(activeChapter);
  activeChapterRef.current = activeChapter;

  const lastRunIdRef = useRef<string>(runtime.runId);

  const cutsDoneRef = useRef(cutsDone);
  cutsDoneRef.current = cutsDone;

  const blowProgressRef = useRef(0);
  const splitProgressRef = useRef(0);
  const cakeOpacityRef = useRef(1);
  const completedRunRef = useRef('');
  const timeoutIdsRef = useRef<number[]>([]);

  const clearScheduledTimeouts = useCallback(() => {
    timeoutIdsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutIdsRef.current = [];
  }, []);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timeoutIdsRef.current.push(id);
    return id;
  }, []);

  const updatePhase = useCallback(
    (nextPhase: Card70Phase, notifyChapter = true) => {
      phaseRef.current = nextPhase;
      setPhase(nextPhase);
      if (notifyChapter) {
        onChapterChange(mapPhaseToChapter(nextPhase));
      }
    },
    [onChapterChange]
  );

  // Sync external chapter selection (e.g. from bottom stage tabs or Studio jumper)
  useEffect(() => {
    const currentChapter = mapPhaseToChapter(phaseRef.current);
    if (activeChapter !== currentChapter) {
      clearScheduledTimeouts();
      setCompletedSlashes([]);
      setLiveTrail([]);
      if (activeChapter === 'cube') {
        blowProgressRef.current = 0;
        splitProgressRef.current = 0;
        cakeOpacityRef.current = 1;
        setCutsDone(0);
      } else if (activeChapter === 'cake') {
        blowProgressRef.current = 0;
        splitProgressRef.current = 0;
        cakeOpacityRef.current = 1;
        setCutsDone(0);
        setHeadlineKey((k) => k + 1);
      } else if (activeChapter === 'cutting') {
        blowProgressRef.current = 1;
        splitProgressRef.current = 0;
        cakeOpacityRef.current = 1;
        setCutsDone(0);
      } else if (activeChapter === 'letter') {
        blowProgressRef.current = 1;
        splitProgressRef.current = 1;
        cakeOpacityRef.current = 1;
      } else if (activeChapter === 'celebrate') {
        cakeOpacityRef.current = 0;
      }
      updatePhase(activeChapter, false);
    }
  }, [activeChapter, clearScheduledTimeouts, updatePhase]);

  // Reset full sequence ONLY when runtime.runId actually changes (Replay)
  useEffect(() => {
    if (lastRunIdRef.current === runtime.runId) return;
    lastRunIdRef.current = runtime.runId;
    clearScheduledTimeouts();
    completedRunRef.current = '';
    blowProgressRef.current = 0;
    splitProgressRef.current = 0;
    cakeOpacityRef.current = 1;
    setCutsDone(0);
    setCompletedSlashes([]);
    setLiveTrail([]);
    setHeadlineKey((k) => k + 1);
    updatePhase(activeChapterRef.current, false);
  }, [runtime.runId, clearScheduledTimeouts, updatePhase]);

  useEffect(() => {
    return () => clearScheduledTimeouts();
  }, [clearScheduledTimeouts]);

  const handleSelectCube = useCallback(() => {
    if (phaseRef.current !== 'cube') return;
    emit({ type: 'interaction', name: 'cube-clicked', stageId: '70' });
    updatePhase('focus');
  }, [emit, updatePhase]);

  const handleFocusComplete = useCallback(() => {
    setHeadlineKey((k) => k + 1);
    updatePhase('cake');
  }, [updatePhase]);

  const handleBlowCandle = useCallback(() => {
    if (phaseRef.current !== 'cake') return;
    emit({ type: 'interaction', name: 'candle-blow', stageId: '70' });
    updatePhase('blowing');
  }, [emit, updatePhase]);

  const handleBlowComplete = useCallback(() => {
    setCutsDone(0);
    setCompletedSlashes([]);
    updatePhase('cutting');
  }, [updatePhase]);

  const handleSlashRegistered = useCallback(
    (slash: SlashLine, nextCount: number) => {
      setCompletedSlashes((prev) => [...prev, slash]);
      setCutsDone(nextCount);
      emit({
        type: 'interaction',
        name: 'cake-slash',
        stageId: '70',
        payload: { count: nextCount, required: config.cutsRequired },
      });

      if (nextCount >= config.cutsRequired) {
        scheduleTimeout(() => {
          setCompletedSlashes([]);
          updatePhase('splitting');
        }, 260);
      }
    },
    [config.cutsRequired, emit, scheduleTimeout, updatePhase]
  );

  const handleSplitComplete = useCallback(() => {
    scheduleTimeout(() => {
      updatePhase('letter');
      emit({ type: 'reveal', runId: runtime.runId, stageId: '70' });
    }, 620);
  }, [scheduleTimeout, emit, runtime.runId, updatePhase]);

  const handleCloseLetter = useCallback(() => {
    if (phaseRef.current !== 'letter') return;
    emit({ type: 'interaction', name: 'letter-closed', stageId: '70' });
    updatePhase('closing', false);
    scheduleTimeout(() => {
      updatePhase('celebrate');
      if (completedRunRef.current !== runtime.runId) {
        completedRunRef.current = runtime.runId;
        emit({ type: 'complete', runId: runtime.runId, stageId: '70' });
      }
    }, 360);
  }, [emit, runtime.runId, scheduleTimeout, updatePhase]);

  const liveTrailString = useMemo(
    () => liveTrail.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '),
    [liveTrail]
  );

  const dpr: [number, number] = runtime.quality === 'low' ? [1, 1] : [1, 2];

  return (
    <div
      className={`bc70-stage-root ${hasBottomNav ? 'has-bottom-nav' : ''}`}
      style={{
        background: `radial-gradient(circle at 50% 48%, ${config.backdropCenterColor} 0%, ${config.backdropEdgeColor} 100%)`,
      }}
    >
      {/* Layer 1: Backdrop, Bunting, Stickers & Headlines */}
      <DecorStickersLayer
        config={config}
        phase={phase}
        isPaused={runtime.isPaused}
        reducedMotion={runtime.reducedMotion}
        headlineKey={headlineKey}
      />

      {/* Layer 2: Interactive 3D WebGL Canvas */}
      <div className="bc70-canvas-wrap">
        <CardCanvasBoundary fallbackTitle="Card 70 — Khối Ảnh & Bánh Kem Sinh Nhật 3D">
          <Canvas
            camera={{ position: [0, 0.35, 5.75], fov: 42, near: 0.1, far: 120 }}
            dpr={dpr}
            gl={{
              alpha: true,
              antialias: runtime.quality !== 'low',
              powerPreference: 'high-performance',
            }}
            style={{ width: '100%', height: '100%', display: 'block' }}
          >
            <Suspense fallback={null}>
              <OrbitControls makeDefault />
              <Card70CanvasScene
                config={config}
                runtime={runtime}
                phase={phase}
                phaseRef={phaseRef}
                cutsDone={cutsDone}
                cutsDoneRef={cutsDoneRef}
                blowProgressRef={blowProgressRef}
                splitProgressRef={splitProgressRef}
                cakeOpacityRef={cakeOpacityRef}
                onSelectCube={handleSelectCube}
                onFocusComplete={handleFocusComplete}
                onBlowComplete={handleBlowComplete}
                onSplitComplete={handleSplitComplete}
                onSlashRegistered={handleSlashRegistered}
                onLiveTrailChange={setLiveTrail}
              />
            </Suspense>
          </Canvas>
        </CardCanvasBoundary>
      </div>

      {/* Layer 3: Foreground HUD, Slash SVG & Torn Letter Modal */}
      <div className="bc70-canvas-front-hud">
        {(completedSlashes.length > 0 || liveTrail.length > 1) && (
          <svg className="bc70-slash-svg" aria-hidden="true">
            <defs>
              <filter id="bc70SlashGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {completedSlashes.map((sl) => (
              <g key={sl.id} filter="url(#bc70SlashGlow)">
                <line
                  x1={sl.x1}
                  y1={sl.y1}
                  x2={sl.x2}
                  y2={sl.y2}
                  stroke={config.cutSlashColor}
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  opacity="0.72"
                />
                <line
                  x1={sl.x1}
                  y1={sl.y1}
                  x2={sl.x2}
                  y2={sl.y2}
                  stroke="#ffffff"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  opacity="0.95"
                />
              </g>
            ))}
            {liveTrail.length > 1 && (
              <g filter="url(#bc70SlashGlow)">
                <polyline
                  points={liveTrailString}
                  fill="none"
                  stroke={config.cutSlashColor}
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.82"
                />
                <polyline
                  points={liveTrailString}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            )}
          </svg>
        )}

        {(phase === 'cube' || phase === 'cake' || phase === 'cutting' || phase === 'celebrate') && (
          <div className="bc70-bottom-pill-wrap">
            {phase === 'cube' && (
              <button
                type="button"
                className="bc70-hint-pill"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={handleSelectCube}
              >
                <span>✨ {config.cubeHintText}</span>
              </button>
            )}

            {phase === 'cake' && (
              <button
                type="button"
                className="bc70-blow-btn"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={handleBlowCandle}
              >
                <span role="img" aria-hidden="true">
                  🔥
                </span>
                <span>{config.blowButtonText}</span>
              </button>
            )}

            {phase === 'cutting' && (
              <div className="bc70-cut-pill">
                <span>{config.cutPromptText}</span>
                <span className="bc70-cut-badge">
                  {cutsDone}/{config.cutsRequired}
                </span>
              </div>
            )}

            {phase === 'celebrate' && (
              <button
                type="button"
                className="bc70-replay-btn"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={onReplayAll}
              >
                <RotateCcw size={14} />
                <span>{config.replayButtonText}</span>
              </button>
            )}
          </div>
        )}

        <TornLetterModal
          config={config}
          phase={phase}
          isPaused={runtime.isPaused}
          reducedMotion={runtime.reducedMotion}
          speed={runtime.speed}
          onClose={handleCloseLetter}
        />
      </div>
    </div>
  );
};
