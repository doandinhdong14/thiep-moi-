import * as THREE from 'three';

function loadImageElement(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (/^https?:\/\//i.test(url)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = url;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const sw = img.naturalWidth || img.width || 1;
  const sh = img.naturalHeight || img.height || 1;
  const srcRatio = sw / sh;
  const dstRatio = dw / dh;
  let sx = 0;
  let sy = 0;
  let sWidth = sw;
  let sHeight = sh;

  if (srcRatio > dstRatio) {
    sWidth = sh * dstRatio;
    sx = (sw - sWidth) * 0.5;
  } else if (srcRatio < dstRatio) {
    sHeight = sw / dstRatio;
    sy = (sh - sHeight) * 0.45;
  }
  ctx.drawImage(img, sx, sy, sWidth, sHeight, dx, dy, dw, dh);
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export async function createPhotoFaceTexture(
  url: string,
  size = 512,
  borderPx = 10
): Promise<THREE.CanvasTexture> {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    try {
      const img = await loadImageElement(url);
      drawCoverImage(ctx, img, borderPx, borderPx, size - borderPx * 2, size - borderPx * 2);
    } catch {
      ctx.fillStyle = '#f8d7dc';
      ctx.fillRect(borderPx, borderPx, size - borderPx * 2, size - borderPx * 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export async function createPolaroidCardTexture(
  url: string,
  width = 384,
  height = 460
): Promise<THREE.CanvasTexture> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, width, height);

    const pad = 20;
    const cardW = width - pad * 2;
    const cardH = height - pad * 2;
    const radius = 22;

    ctx.save();
    ctx.shadowColor = 'rgba(72, 20, 32, 0.24)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#ffffff';
    drawRoundedRectPath(ctx, pad, pad, cardW, cardH, radius);
    ctx.fill();
    ctx.restore();

    const border = 16;
    const innerX = pad + border;
    const innerY = pad + border;
    const innerW = cardW - border * 2;
    const innerH = cardH - border * 2;

    ctx.save();
    drawRoundedRectPath(ctx, innerX, innerY, innerW, innerH, 10);
    ctx.clip();
    try {
      const img = await loadImageElement(url);
      drawCoverImage(ctx, img, innerX, innerY, innerW, innerH);
    } catch {
      ctx.fillStyle = '#f5cfd6';
      ctx.fillRect(innerX, innerY, innerW, innerH);
    }
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export async function createCakeTopTexture(url: string, size = 512): Promise<THREE.CanvasTexture> {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f3d0ce';
    ctx.fillRect(0, 0, size, size);
    try {
      const img = await loadImageElement(url);
      drawCoverImage(ctx, img, 0, 0, size, size);
      ctx.fillStyle = 'rgba(244, 182, 178, 0.22)';
      ctx.fillRect(0, 0, size, size);
    } catch {
      ctx.fillStyle = '#eab7b4';
      ctx.fillRect(0, 0, size, size);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function createSpongeCrossSectionTexture(spongeHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = spongeHex;
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = 'rgba(255, 250, 240, 0.85)';
    ctx.fillRect(0, 108, 256, 36);

    ctx.fillStyle = 'rgba(244, 148, 166, 0.35)';
    ctx.fillRect(0, 122, 256, 8);

    for (let i = 0; i < 320; i++) {
      const x = (i * 73 + 19) % 256;
      const y = (i * 137 + 41) % 256;
      const r = 1 + (i % 2);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(195, 140, 62, 0.20)' : 'rgba(255, 245, 215, 0.25)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(255, 244, 240, 0.72)';
    ctx.fillRect(0, 0, 256, 14);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export async function createCandleTexture(url: string): Promise<THREE.CanvasTexture> {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#23181a';
    ctx.fillRect(0, 0, 128, 256);
    try {
      const img = await loadImageElement(url);
      drawCoverImage(ctx, img, 0, 0, 128, 256);
    } catch {
      ctx.fillStyle = '#332226';
      ctx.fillRect(0, 0, 128, 256);
    }
    const grad = ctx.createLinearGradient(0, 0, 128, 0);
    grad.addColorStop(0, 'rgba(0,0,0,0.35)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.14)');
    grad.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export type BurstStickerKind = 'heart' | 'star' | 'bow' | 'spark';

export function createBurstStickerTexture(kind: BurstStickerKind): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    ctx.translate(size / 2, size / 2);

    if (kind === 'heart') {
      ctx.beginPath();
      ctx.moveTo(0, 26);
      ctx.bezierCurveTo(-40, 2, -46, -34, -18, -38);
      ctx.bezierCurveTo(-4, -40, 0, -24, 0, -18);
      ctx.bezierCurveTo(0, -24, 4, -40, 18, -38);
      ctx.bezierCurveTo(46, -34, 40, 2, 0, 26);
      ctx.closePath();

      const grad = ctx.createLinearGradient(-30, -35, 30, 30);
      grad.addColorStop(0, '#ff6b8b');
      grad.addColorStop(0.5, '#ef2b4d');
      grad.addColorStop(1, '#c81636');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#1f1620';
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.ellipse(-15, -20, 7, 4, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'star') {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 38 : 17;
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fillStyle = '#ffdf3b';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#1f1620';
      ctx.stroke();
    } else if (kind === 'bow') {
      ctx.fillStyle = '#ff85b3';
      ctx.strokeStyle = '#1f1620';
      ctx.lineWidth = 5;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-36, -28, -42, 24, 0, 6);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(36, -28, 42, 24, 0, 6);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 2, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#ff4d88';
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? 36 : 11;
        const a = (i / 8) * Math.PI * 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fillStyle = '#ffe57f';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = '#2d2438';
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createGlowSpriteTexture(innerColor = 'rgba(255, 220, 140, 1)'): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.35, 'rgba(255, 165, 65, 0.52)');
    grad.addColorStop(1, 'rgba(255, 120, 40, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
