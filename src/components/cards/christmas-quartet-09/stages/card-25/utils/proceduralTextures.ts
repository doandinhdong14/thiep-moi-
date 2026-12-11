import * as THREE from 'three';

export function createSnowTerrainTextures(): {
  albedoMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (aCtx && bCtx) {
    const aImg = aCtx.createImageData(size, size);
    const bImg = bCtx.createImageData(size, size);
    const aData = aImg.data;
    const bData = bImg.data;

    const tau = Math.PI * 2;
    for (let y = 0; y < size; y++) {
      const ny = (y / size) * tau;
      for (let x = 0; x < size; x++) {
        const nx = (x / size) * tau;

        const w1 = Math.sin(ny * 3 + Math.sin(nx * 2) * 0.85 + nx * 1);
        const w2 = Math.cos(ny * 7 - Math.sin(nx * 3 + 1.1) * 0.9 + nx * 2) * 0.55;
        const w3 = Math.sin(ny * 14 + nx * 4 + Math.cos(nx * 5) * 0.6) * 0.28;
        const w4 = Math.cos(nx * 9 + ny * 9) * 0.14;

        const hash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        const noise = hash - Math.floor(hash);

        const raw = (w1 + w2 + w3 + w4) / 1.97;
        const ridge = Math.pow(Math.max(0, Math.min(1, raw * 0.5 + 0.5)), 1.25);

        const sparkle = noise > 0.985 ? 28 : (noise - 0.5) * 10;
        const r = Math.min(255, Math.max(0, 74 + ridge * 136 + sparkle));
        const g = Math.min(255, Math.max(0, 96 + ridge * 134 + sparkle));
        const b = Math.min(255, Math.max(0, 128 + ridge * 118 + sparkle));

        const idx = (y * size + x) * 4;
        aData[idx] = r;
        aData[idx + 1] = g;
        aData[idx + 2] = b;
        aData[idx + 3] = 255;

        const bumpVal = Math.min(255, Math.max(0, ridge * 235 + (noise - 0.5) * 20));
        bData[idx] = bumpVal;
        bData[idx + 1] = bumpVal;
        bData[idx + 2] = bumpVal;
        bData[idx + 3] = 255;
      }
    }

    aCtx.putImageData(aImg, 0, 0);
    bCtx.putImageData(bImg, 0, 0);
  }

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.RepeatWrapping;
  albedoMap.repeat.set(6.2, 6.2);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.generateMipmaps = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(6.2, 6.2);
  bumpMap.generateMipmaps = true;

  return { albedoMap, bumpMap };
}

export function createSnowflakeAtlasTexture(): THREE.CanvasTexture {
  const atlasSize = 512;
  const cell = atlasSize / 2;
  const canvas = document.createElement('canvas');
  canvas.width = atlasSize;
  canvas.height = atlasSize;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, atlasSize, atlasSize);

    const drawCrystal = (cx: number, cy: number, radius: number, variant: number) => {
      ctx.save();
      ctx.translate(cx, cy);

      const halo = ctx.createRadialGradient(0, 0, radius * 0.05, 0, 0, radius);
      halo.addColorStop(0, 'rgba(224, 244, 255, 0.35)');
      halo.addColorStop(0.5, 'rgba(186, 230, 253, 0.10)');
      halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = 'rgba(186, 230, 253, 0.85)';
      ctx.shadowBlur = 7;

      const armLen = radius * 0.78;
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);

        ctx.lineWidth = variant === 2 ? 3.8 : 3.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -armLen);
        ctx.stroke();

        const branchSpecs =
          variant === 0
            ? [
                { y: 0.34, len: 0.26, lw: 2.6 },
                { y: 0.58, len: 0.34, lw: 2.4 },
                { y: 0.8, len: 0.2, lw: 2.0 },
              ]
            : variant === 1
            ? [
                { y: 0.28, len: 0.22, lw: 2.5 },
                { y: 0.52, len: 0.36, lw: 2.5 },
                { y: 0.75, len: 0.24, lw: 2.2 },
              ]
            : variant === 2
            ? [
                { y: 0.38, len: 0.32, lw: 2.8 },
                { y: 0.68, len: 0.28, lw: 2.4 },
              ]
            : [
                { y: 0.32, len: 0.24, lw: 2.4 },
                { y: 0.56, len: 0.32, lw: 2.4 },
                { y: 0.78, len: 0.18, lw: 2.0 },
              ];

        for (const b of branchSpecs) {
          const by = -armLen * b.y;
          const bl = armLen * b.len;
          ctx.lineWidth = b.lw;
          ctx.beginPath();
          ctx.moveTo(0, by);
          ctx.lineTo(-bl * 0.68, by - bl * 0.68);
          ctx.moveTo(0, by);
          ctx.lineTo(bl * 0.68, by - bl * 0.68);
          ctx.stroke();
        }

        if (variant === 1 || variant === 3) {
          ctx.beginPath();
          ctx.arc(0, -armLen, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      ctx.lineWidth = 2.2;
      ctx.beginPath();
      const innerR = armLen * (variant === 2 ? 0.26 : 0.2);
      for (let i = 0; i <= 6; i++) {
        const ang = (i * Math.PI) / 3;
        const px = Math.sin(ang) * innerR;
        const py = -Math.cos(ang) * innerR;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.restore();
    };

    drawCrystal(cell * 0.5, cell * 0.5, cell * 0.45, 0);
    drawCrystal(cell * 1.5, cell * 0.5, cell * 0.45, 1);
    drawCrystal(cell * 0.5, cell * 1.5, cell * 0.45, 2);
    drawCrystal(cell * 1.5, cell * 1.5, cell * 0.45, 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

export function createBokehOrbTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.28, 'rgba(244, 250, 255, 0.88)');
    grad.addColorStop(0.62, 'rgba(210, 236, 255, 0.35)');
    grad.addColorStop(0.85, 'rgba(186, 224, 255, 0.08)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.generateMipmaps = true;
  return tex;
}

export function createStarSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.25, 'rgba(226, 242, 255, 0.88)');
    grad.addColorStop(0.6, 'rgba(186, 224, 255, 0.22)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.generateMipmaps = true;
  return tex;
}

export function createWinterTextDualTextures(
  text: string,
  textColor: string,
  glowSpread: number
): {
  coreTexture: THREE.CanvasTexture;
  haloTexture: THREE.CanvasTexture;
  aspect: number;
  textFillRatio: number;
} {
  const fontSize = 68;
  const fontSpec = `600 ${fontSize}px "Quicksand", "Comfortaa", "Be Vietnam Pro", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;

  const testCanvas = document.createElement('canvas');
  const testCtx = testCanvas.getContext('2d');
  if (testCtx) {
    testCtx.font = fontSpec;
  }
  const metrics = testCtx ? testCtx.measureText(text) : { width: text.length * 38 };
  const textWidth = Math.ceil((metrics.width || text.length * 38) + 6);

  const paddingX = 88;
  const paddingY = 62;
  const baseWidth = textWidth + paddingX * 2;
  const baseHeight = fontSize + paddingY * 2;
  const dpi = 3.0;

  const cx = baseWidth / 2;
  const cy = baseHeight / 2;
  const boldStrokeWidth = 2.6;

  const coreCanvas = document.createElement('canvas');
  coreCanvas.width = Math.round(baseWidth * dpi);
  coreCanvas.height = Math.round(baseHeight * dpi);
  const coreCtx = coreCanvas.getContext('2d');
  if (coreCtx) {
    coreCtx.scale(dpi, dpi);
    coreCtx.clearRect(0, 0, baseWidth, baseHeight);
    coreCtx.font = fontSpec;
    coreCtx.textAlign = 'center';
    coreCtx.textBaseline = 'middle';
    coreCtx.lineJoin = 'round';
    coreCtx.lineCap = 'round';
    coreCtx.miterLimit = 2;
    coreCtx.shadowBlur = 0;
    coreCtx.lineWidth = boldStrokeWidth;
    coreCtx.strokeStyle = textColor || '#FFFFFF';
    coreCtx.fillStyle = textColor || '#FFFFFF';
    coreCtx.strokeText(text, cx, cy);
    coreCtx.fillText(text, cx, cy);
  }

  const coreTexture = new THREE.CanvasTexture(coreCanvas);
  coreTexture.generateMipmaps = true;
  coreTexture.minFilter = THREE.LinearMipmapLinearFilter;
  coreTexture.magFilter = THREE.LinearFilter;
  coreTexture.anisotropy = 16;

  const haloCanvas = document.createElement('canvas');
  haloCanvas.width = Math.round(baseWidth * 2.0);
  haloCanvas.height = Math.round(baseHeight * 2.0);
  const haloCtx = haloCanvas.getContext('2d');
  if (haloCtx) {
    haloCtx.scale(2.0, 2.0);
    haloCtx.clearRect(0, 0, baseWidth, baseHeight);
    haloCtx.font = fontSpec;
    haloCtx.textAlign = 'center';
    haloCtx.textBaseline = 'middle';
    haloCtx.lineJoin = 'round';
    haloCtx.lineCap = 'round';
    haloCtx.miterLimit = 2;

    const spread = Math.max(0.2, Math.min(1.2, glowSpread));

    const drawBoldHalo = (blur: number, alpha: number) => {
      haloCtx.shadowColor = '#FFFFFF';
      haloCtx.shadowBlur = blur;
      haloCtx.lineWidth = boldStrokeWidth;
      haloCtx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
      haloCtx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      haloCtx.strokeText(text, cx, cy);
      haloCtx.fillText(text, cx, cy);
    };

    drawBoldHalo(Math.round(20 + 20 * spread), 0.45);
    drawBoldHalo(Math.round(20 + 20 * spread), 0.45);
    drawBoldHalo(Math.round(9 + 10 * spread), 0.72);
    drawBoldHalo(Math.round(9 + 10 * spread), 0.72);
    drawBoldHalo(Math.round(4 + 4 * spread), 0.92);
  }

  const haloTexture = new THREE.CanvasTexture(haloCanvas);
  haloTexture.generateMipmaps = true;
  haloTexture.minFilter = THREE.LinearMipmapLinearFilter;
  haloTexture.magFilter = THREE.LinearFilter;
  haloTexture.anisotropy = 16;

  return {
    coreTexture,
    haloTexture,
    aspect: baseWidth / baseHeight,
    textFillRatio: fontSize / baseHeight,
  };
}
