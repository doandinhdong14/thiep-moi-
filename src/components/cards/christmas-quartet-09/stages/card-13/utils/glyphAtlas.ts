import * as THREE from 'three';
import type { AsciiCharsetMode } from '../../../config';

export const ATLAS_GRID_SIZE = 8;
export const ATLAS_CELL_PX = 128;

export const CHARSET_FOLIAGE: Record<AsciiCharsetMode, string[]> = {
  classic: ['*', '#', '+', '~', '.', '@', '&', '^', '%', '=', 'o', '✦', '•', ':', '|', '/'],
  code: ['0', '1', '{', '}', '<', '>', '/', '*', '#', '+', '=', ';', '(', ')', '$', '&'],
  festive: ['*', '✦', '❄', '+', '~', '#', 'o', '@', '&', '✧', '•', '^', '★', '♥', '%', '='],
};

export const GLYPH_SLOTS = {
  foliageStart: 0,
  foliageCount: 16,
  trunkStart: 16,
  trunkChars: ['|', '#', 'H', 'I', '[', ']'],
  garlandStart: 22,
  garlandChars: ['*', '~', '#', '=', '+', '✦'],
  ornamentStart: 28,
  ornamentChars: ['✦', '•', '*', '★', '✧', '·'],
  giftStart: 34,
  giftChars: ['#', '=', '+', '*', '|', 'x'],
  starStart: 40,
  starChars: ['★', '✦', '*', '+', '✧', '·'],
  snowStart: 46,
  snowChars: ['·', '•', '*', '❄', '✦', '∘'],
} as const;

export function createAsciiGlyphAtlas(mode: AsciiCharsetMode): THREE.CanvasTexture {
  const size = ATLAS_GRID_SIZE * ATLAS_CELL_PX;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);

    const glyphs: string[] = new Array(64).fill('*');
    const foliageChars = CHARSET_FOLIAGE[mode] || CHARSET_FOLIAGE.classic;

    for (let i = 0; i < GLYPH_SLOTS.foliageCount; i++) {
      glyphs[GLYPH_SLOTS.foliageStart + i] = foliageChars[i % foliageChars.length];
    }
    GLYPH_SLOTS.trunkChars.forEach((ch, idx) => {
      glyphs[GLYPH_SLOTS.trunkStart + idx] = ch;
    });
    GLYPH_SLOTS.garlandChars.forEach((ch, idx) => {
      glyphs[GLYPH_SLOTS.garlandStart + idx] = ch;
    });
    GLYPH_SLOTS.ornamentChars.forEach((ch, idx) => {
      glyphs[GLYPH_SLOTS.ornamentStart + idx] = ch;
    });
    GLYPH_SLOTS.giftChars.forEach((ch, idx) => {
      glyphs[GLYPH_SLOTS.giftStart + idx] = ch;
    });
    GLYPH_SLOTS.starChars.forEach((ch, idx) => {
      glyphs[GLYPH_SLOTS.starStart + idx] = ch;
    });
    GLYPH_SLOTS.snowChars.forEach((ch, idx) => {
      glyphs[GLYPH_SLOTS.snowStart + idx] = ch;
    });

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 84px "JetBrains Mono", "Cascadia Mono", "Consolas", "Courier New", monospace';

    for (let idx = 0; idx < 64; idx++) {
      const col = idx % ATLAS_GRID_SIZE;
      const row = Math.floor(idx / ATLAS_GRID_SIZE);
      const cx = col * ATLAS_CELL_PX + ATLAS_CELL_PX * 0.5;
      const cy = row * ATLAS_CELL_PX + ATLAS_CELL_PX * 0.52;
      const ch = glyphs[idx];

      ctx.save();
      ctx.shadowColor = 'rgba(255, 255, 255, 0.55)';
      ctx.shadowBlur = 12;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.fillText(ch, cx, cy);
      ctx.restore();

      ctx.fillStyle = '#ffffff';
      ctx.fillText(ch, cx, cy);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.flipY = false;
  texture.needsUpdate = true;
  return texture;
}
