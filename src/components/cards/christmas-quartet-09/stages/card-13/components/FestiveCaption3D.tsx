import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { useCardFrame, type CardRuntime } from '../../../runtime';

interface FestiveCaption3DProps {
  runtime: CardRuntime;
  titleText: string;
  subtitleText: string;
  visible: boolean;
  yPosition: number;
  buildProgressRef: React.MutableRefObject<number>;
}

function fitTextWithSpacing(
  ctx: CanvasRenderingContext2D,
  rawText: string,
  maxWidth: number,
  fontWeight: number,
  initialSize: number,
  minSize: number,
  fontFamily: string
): { text: string; fontSize: number } {
  const spaced = rawText.split('').join(' ');
  let size = initialSize;
  ctx.font = `${fontWeight} ${size}px ${fontFamily}`;
  if (ctx.measureText(spaced).width <= maxWidth) {
    return { text: spaced, fontSize: size };
  }

  while (size > minSize) {
    size -= 2;
    ctx.font = `${fontWeight} ${size}px ${fontFamily}`;
    if (ctx.measureText(spaced).width <= maxWidth) {
      return { text: spaced, fontSize: size };
    }
  }

  // If still too wide with letter spacing, drop extra spaces and auto-fit cleanly
  size = Math.min(initialSize, Math.round(initialSize * 0.86));
  ctx.font = `${fontWeight} ${size}px ${fontFamily}`;
  while (size > minSize && ctx.measureText(rawText).width > maxWidth) {
    size -= 2;
    ctx.font = `${fontWeight} ${size}px ${fontFamily}`;
  }
  return { text: rawText, fontSize: size };
}

export const FestiveCaption3D: React.FC<FestiveCaption3DProps> = ({
  runtime,
  titleText,
  subtitleText,
  visible,
  yPosition,
  buildProgressRef,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const { camera } = useThree();

  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1600;
    canvas.height = 360;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const maxTextWidth = 1460;
      const cleanTitle = (titleText || 'MERRY CHRISTMAS').trim().toUpperCase();
      const titleFontFamily = '"Georgia", "Times New Roman", serif';
      const fittedTitle = fitTextWithSpacing(ctx, cleanTitle, maxTextWidth, 600, 70, 34, titleFontFamily);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.save();
      ctx.font = `600 ${fittedTitle.fontSize}px ${titleFontFamily}`;
      ctx.shadowColor = 'rgba(200, 235, 255, 0.75)';
      ctx.shadowBlur = 18;
      ctx.fillStyle = 'rgba(245, 250, 255, 0.96)';
      ctx.fillText(fittedTitle.text, canvas.width / 2, 130);
      ctx.restore();

      ctx.strokeStyle = 'rgba(180, 225, 255, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(canvas.width * 0.34, 200);
      ctx.lineTo(canvas.width * 0.66, 200);
      ctx.stroke();

      if (subtitleText && subtitleText.trim().length > 0) {
        const cleanSub = subtitleText.trim().toUpperCase();
        const subFontFamily = '"JetBrains Mono", "Consolas", monospace';
        const fittedSub = fitTextWithSpacing(ctx, cleanSub, maxTextWidth, 500, 26, 16, subFontFamily);
        ctx.save();
        ctx.font = `500 ${fittedSub.fontSize}px ${subFontFamily}`;
        ctx.shadowColor = 'rgba(147, 210, 255, 0.55)';
        ctx.shadowBlur = 10;
        ctx.fillStyle = 'rgba(203, 226, 248, 0.85)';
        ctx.fillText(fittedSub.text, canvas.width / 2, 256);
        ctx.restore();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    tex.needsUpdate = true;
    return tex;
  }, [titleText, subtitleText]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  useCardFrame(runtime, () => {
    if (!meshRef.current) return;
    const yaw = Math.atan2(camera.position.x, camera.position.z);
    meshRef.current.rotation.set(0, yaw, 0);

    const mat = meshRef.current.material as THREE.MeshBasicMaterial;
    const fade = THREE.MathUtils.smoothstep(buildProgressRef.current, 0.78, 0.96);
    mat.opacity = visible ? fade : 0;
  });

  if (!visible) return null;

  return (
    <mesh ref={meshRef} position={[0, yPosition, 0]}>
      <planeGeometry args={[4.1, 0.92]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
};
