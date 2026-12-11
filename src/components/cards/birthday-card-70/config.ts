import { cardData, type CardThemeId } from './cardData';

export type GreetingCardStageId = 'cube' | 'cake' | 'cutting' | 'letter' | 'celebrate';

export interface PhotoMemoryItem {
  id: string;
  url: string;
}

export interface ThemePaletteColors {
  backdropCenterColor: string;
  backdropEdgeColor: string;
  introTextColor: string;
  headlineColor: string;
  headlineOutlineColor: string;
  letterFrameColor: string;
  letterPaperColor: string;
  buntingColorA: string;
  buntingColorB: string;
  flameColor: string;
  cutSlashColor: string;
  spongeColor: string;
}

export const THEME_PALETTES: Record<CardThemeId, ThemePaletteColors> = {
  'blush-ruby-classic': {
    backdropCenterColor: '#fff7f7',
    backdropEdgeColor: '#fad2d6',
    introTextColor: '#9d1c2c',
    headlineColor: '#b83c4c',
    headlineOutlineColor: '#fffaf5',
    letterFrameColor: '#591110',
    letterPaperColor: '#f6efd8',
    buntingColorA: '#f17a96',
    buntingColorB: '#f8a9bc',
    flameColor: '#ff9138',
    cutSlashColor: '#ffe496',
    spongeColor: '#f7e2aa',
  },
  'sweet-strawberry-milk': {
    backdropCenterColor: '#fff9fb',
    backdropEdgeColor: '#ffd4e3',
    introTextColor: '#b52b55',
    headlineColor: '#d94c76',
    headlineOutlineColor: '#fffaf5',
    letterFrameColor: '#7a1938',
    letterPaperColor: '#fff8ef',
    buntingColorA: '#ff6f99',
    buntingColorB: '#ffb3ca',
    flameColor: '#ff9138',
    cutSlashColor: '#ffe496',
    spongeColor: '#f7e2aa',
  },
  'peach-champagne-warm': {
    backdropCenterColor: '#fff8f2',
    backdropEdgeColor: '#fad7be',
    introTextColor: '#8d2f24',
    headlineColor: '#c24d3a',
    headlineOutlineColor: '#fffaf5',
    letterFrameColor: '#5d2118',
    letterPaperColor: '#fbf1df',
    buntingColorA: '#eb7b62',
    buntingColorB: '#f7b39d',
    flameColor: '#ff9138',
    cutSlashColor: '#ffe07d',
    spongeColor: '#f7e2aa',
  },
  'lavender-rose-dream': {
    backdropCenterColor: '#fcf8ff',
    backdropEdgeColor: '#ecd2f8',
    introTextColor: '#722668',
    headlineColor: '#9b3c8b',
    headlineOutlineColor: '#fffaf5',
    letterFrameColor: '#481645',
    letterPaperColor: '#faf2fa',
    buntingColorA: '#c46eb5',
    buntingColorB: '#e3a6d8',
    flameColor: '#ff9138',
    cutSlashColor: '#ffe496',
    spongeColor: '#f7e2aa',
  },
};

export const DEFAULT_BUNDLED_PHOTOS: string[] = [
  '/cards/birthday-card-70/photos/photo_1.jpg',
  '/cards/birthday-card-70/photos/photo_2.jpg',
  '/cards/birthday-card-70/photos/photo_3.jpg',
  '/cards/birthday-card-70/photos/photo_4.jpg',
  '/cards/birthday-card-70/photos/photo_5.jpg',
  '/cards/birthday-card-70/photos/photo_1.jpg',
  '/cards/birthday-card-70/photos/photo_2.jpg',
  '/cards/birthday-card-70/photos/photo_3.jpg',
  '/cards/birthday-card-70/photos/photo_4.jpg',
];

export interface UnifiedCardConfig {
  introTitle: string;
  cakeHeadlineTop: string;
  cakeHeadlineBottom: string;
  cubeHintText: string;
  blowButtonText: string;
  cutPromptText: string;
  letterTitle: string;
  letterMessage: string;
  replayButtonText: string;
  typingSpeed: number;

  theme: CardThemeId;
  backdropCenterColor: string;
  backdropEdgeColor: string;
  introTextColor: string;
  headlineColor: string;
  headlineOutlineColor: string;
  letterFrameColor: string;
  letterPaperColor: string;
  buntingColorA: string;
  buntingColorB: string;
  flameColor: string;
  cutSlashColor: string;
  spongeColor: string;

  photos: string[];

  cubeSpinSpeed: number;
  cakeSpinSpeed: number;
  cubeAutoPeek: boolean;
  cutsRequired: number;
  showDecorStickers: boolean;
  showPartyHat: boolean;
  confettiIntensity: number;
  polaroidTunnelSpeed: number;
  showStageNavigation: boolean;
  initialStage: GreetingCardStageId;
  seed: number;
}

const basePalette = THEME_PALETTES[cardData.theme] ?? THEME_PALETTES['blush-ruby-classic'];

export const defaults: UnifiedCardConfig = {
  introTitle: cardData.introTitle,
  cakeHeadlineTop: cardData.cakeHeadlineTop,
  cakeHeadlineBottom: cardData.cakeHeadlineBottom,
  cubeHintText: cardData.cubeHintText,
  blowButtonText: cardData.blowButtonText,
  cutPromptText: cardData.cutPromptText,
  letterTitle: cardData.letterTitle,
  letterMessage: cardData.letterMessage,
  replayButtonText: cardData.replayButtonText,
  typingSpeed: cardData.typingSpeed,

  theme: cardData.theme,
  ...basePalette,

  photos: [...cardData.photos],

  cubeSpinSpeed: cardData.cubeSpinSpeed,
  cakeSpinSpeed: cardData.cakeSpinSpeed,
  cubeAutoPeek: cardData.cubeAutoPeek,
  cutsRequired: cardData.cutsRequired,
  showDecorStickers: cardData.showDecorStickers,
  showPartyHat: cardData.showPartyHat,
  confettiIntensity: cardData.confettiIntensity,
  polaroidTunnelSpeed: cardData.polaroidTunnelSpeed,
  showStageNavigation: cardData.showStageNavigation,
  initialStage: 'cube',
  seed: 70,
};

export interface Card70SyncedConfig {
  introTitle: string;
  cakeHeadlineTop: string;
  cakeHeadlineBottom: string;
  cubeHintText: string;
  blowButtonText: string;
  cutPromptText: string;
  letterTitle: string;
  letterMessage: string;
  replayButtonText: string;
  typingSpeed: number;

  backdropCenterColor: string;
  backdropEdgeColor: string;
  introTextColor: string;
  headlineColor: string;
  headlineOutlineColor: string;
  letterFrameColor: string;
  letterPaperColor: string;
  buntingColorA: string;
  buntingColorB: string;
  flameColor: string;
  cutSlashColor: string;
  spongeColor: string;

  photos: PhotoMemoryItem[];

  cubeSpinSpeed: number;
  cakeSpinSpeed: number;
  cubeAutoPeek: boolean;
  cutsRequired: number;
  showDecorStickers: boolean;
  showPartyHat: boolean;
  confettiIntensity: number;
  polaroidTunnelSpeed: number;
  seed: number;
}

export function isValidHexColor(val: unknown): boolean {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val);
}

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(Math.max(val, min), max);
}

function sanitizeText(val: unknown, maxLen: number, fallback: string): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
}

export function sanitizeMediaUrl(val: unknown): string {
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return '';
    if (
      trimmed.startsWith('blob:') ||
      trimmed.startsWith('data:image/') ||
      trimmed.startsWith('https://') ||
      trimmed.startsWith('http://') ||
      trimmed.startsWith('/') ||
      trimmed.startsWith('./')
    ) {
      return trimmed.slice(0, 600000);
    }
    return '';
  }
  if (val && typeof val === 'object') {
    const obj = val as Record<string, unknown>;
    if (typeof obj.url === 'string') {
      return sanitizeMediaUrl(obj.url);
    }
  }
  return '';
}

function parseThemeId(val: unknown): CardThemeId {
  if (
    val === 'blush-ruby-classic' ||
    val === 'sweet-strawberry-milk' ||
    val === 'peach-champagne-warm' ||
    val === 'lavender-rose-dream'
  ) {
    return val;
  }
  return defaults.theme;
}

function parseStageId(val: unknown): GreetingCardStageId {
  if (
    val === 'cube' ||
    val === 'cake' ||
    val === 'cutting' ||
    val === 'letter' ||
    val === 'celebrate'
  ) {
    return val;
  }
  return defaults.initialStage;
}

export type ConfigValidationResult<C> =
  | { success: true; data: C }
  | { success: false; errors: Array<{ path: string; message: string }> };

export const configCodec = {
  parse(input: unknown): ConfigValidationResult<UnifiedCardConfig> {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return {
        success: false,
        errors: [{ path: '', message: 'Config must be a plain object' }],
      };
    }

    const obj = input as Record<string, unknown>;
    const theme = parseThemeId(obj.theme);
    const themePalette = THEME_PALETTES[theme];

    const rawPhotos = Array.isArray(obj.photos) ? obj.photos : defaults.photos;
    const sanitizedPhotos = rawPhotos
      .map((item) => sanitizeMediaUrl(item))
      .filter((u) => u.length > 0)
      .slice(0, 12);

    const pickColor = (key: keyof ThemePaletteColors): string => {
      const candidate = obj[key];
      if (isValidHexColor(candidate)) {
        return candidate as string;
      }
      return themePalette[key];
    };

    const data: UnifiedCardConfig = {
      introTitle: sanitizeText(obj.introTitle, 60, defaults.introTitle),
      cakeHeadlineTop: sanitizeText(obj.cakeHeadlineTop, 30, defaults.cakeHeadlineTop),
      cakeHeadlineBottom: sanitizeText(obj.cakeHeadlineBottom, 30, defaults.cakeHeadlineBottom),
      cubeHintText: sanitizeText(obj.cubeHintText, 60, defaults.cubeHintText),
      blowButtonText: sanitizeText(obj.blowButtonText, 30, defaults.blowButtonText),
      cutPromptText: sanitizeText(obj.cutPromptText, 80, defaults.cutPromptText),
      letterTitle: sanitizeText(obj.letterTitle, 50, defaults.letterTitle),
      letterMessage: sanitizeText(obj.letterMessage, 600, defaults.letterMessage),
      replayButtonText: sanitizeText(obj.replayButtonText, 40, defaults.replayButtonText),
      typingSpeed: Math.round(clampNumber(obj.typingSpeed, 8, 60, defaults.typingSpeed)),

      theme,
      backdropCenterColor: pickColor('backdropCenterColor'),
      backdropEdgeColor: pickColor('backdropEdgeColor'),
      introTextColor: pickColor('introTextColor'),
      headlineColor: pickColor('headlineColor'),
      headlineOutlineColor: pickColor('headlineOutlineColor'),
      letterFrameColor: pickColor('letterFrameColor'),
      letterPaperColor: pickColor('letterPaperColor'),
      buntingColorA: pickColor('buntingColorA'),
      buntingColorB: pickColor('buntingColorB'),
      flameColor: pickColor('flameColor'),
      cutSlashColor: pickColor('cutSlashColor'),
      spongeColor: pickColor('spongeColor'),

      photos: sanitizedPhotos,

      cubeSpinSpeed: clampNumber(obj.cubeSpinSpeed, 0, 2.0, defaults.cubeSpinSpeed),
      cakeSpinSpeed: clampNumber(obj.cakeSpinSpeed, 0, 1.5, defaults.cakeSpinSpeed),
      cubeAutoPeek: typeof obj.cubeAutoPeek === 'boolean' ? obj.cubeAutoPeek : defaults.cubeAutoPeek,
      cutsRequired: Math.round(clampNumber(obj.cutsRequired, 1, 5, defaults.cutsRequired)),
      showDecorStickers:
        typeof obj.showDecorStickers === 'boolean'
          ? obj.showDecorStickers
          : defaults.showDecorStickers,
      showPartyHat:
        typeof obj.showPartyHat === 'boolean' ? obj.showPartyHat : defaults.showPartyHat,
      confettiIntensity: clampNumber(obj.confettiIntensity, 0.2, 2.0, defaults.confettiIntensity),
      polaroidTunnelSpeed: clampNumber(
        obj.polaroidTunnelSpeed,
        0.2,
        2.5,
        defaults.polaroidTunnelSpeed
      ),
      showStageNavigation:
        typeof obj.showStageNavigation === 'boolean'
          ? obj.showStageNavigation
          : defaults.showStageNavigation,
      initialStage: parseStageId(obj.initialStage),
      seed: Math.round(clampNumber(obj.seed, 1, 9999, defaults.seed)),
    };

    return { success: true, data };
  },
};

export interface SynchronizedCardsBundle {
  syncedPhotos: string[];
  card70: Card70SyncedConfig;
}

/**
 * Resolves the single UnifiedCardConfig into synchronized stage props for Card 70.
 * If `photos` is empty, falls back to the 9 bundled birthday photo slots (5 unique assets).
 */
export function resolveSynchronizedCards(config: UnifiedCardConfig): SynchronizedCardsBundle {
  const palette = THEME_PALETTES[config.theme] ?? THEME_PALETTES['blush-ruby-classic'];
  const defaultPalette = THEME_PALETTES['blush-ruby-classic'];

  const resolvePaletteColor = (key: keyof ThemePaletteColors): string => {
    const val = config[key];
    // If theme was changed programmatically while color field remained on classic default, apply theme palette
    if (config.theme !== 'blush-ruby-classic' && val === defaultPalette[key]) {
      return palette[key];
    }
    return isValidHexColor(val) ? val : palette[key];
  };

  const syncedPhotos = config.photos.map((u) => sanitizeMediaUrl(u)).filter((u) => u.length > 0);
  const effectiveUrls = syncedPhotos.length > 0 ? syncedPhotos : DEFAULT_BUNDLED_PHOTOS;

  const photoItems: PhotoMemoryItem[] = effectiveUrls.map((url, idx) => ({
    id: `photo-${idx + 1}`,
    url,
  }));

  return {
    syncedPhotos,
    card70: {
      introTitle: config.introTitle,
      cakeHeadlineTop: config.cakeHeadlineTop,
      cakeHeadlineBottom: config.cakeHeadlineBottom,
      cubeHintText: config.cubeHintText,
      blowButtonText: config.blowButtonText,
      cutPromptText: config.cutPromptText,
      letterTitle: config.letterTitle,
      letterMessage: config.letterMessage,
      replayButtonText: config.replayButtonText,
      typingSpeed: config.typingSpeed,

      backdropCenterColor: resolvePaletteColor('backdropCenterColor'),
      backdropEdgeColor: resolvePaletteColor('backdropEdgeColor'),
      introTextColor: resolvePaletteColor('introTextColor'),
      headlineColor: resolvePaletteColor('headlineColor'),
      headlineOutlineColor: resolvePaletteColor('headlineOutlineColor'),
      letterFrameColor: resolvePaletteColor('letterFrameColor'),
      letterPaperColor: resolvePaletteColor('letterPaperColor'),
      buntingColorA: resolvePaletteColor('buntingColorA'),
      buntingColorB: resolvePaletteColor('buntingColorB'),
      flameColor: resolvePaletteColor('flameColor'),
      cutSlashColor: resolvePaletteColor('cutSlashColor'),
      spongeColor: resolvePaletteColor('spongeColor'),

      photos: photoItems,

      cubeSpinSpeed: config.cubeSpinSpeed,
      cakeSpinSpeed: config.cakeSpinSpeed,
      cubeAutoPeek: config.cubeAutoPeek,
      cutsRequired: config.cutsRequired,
      showDecorStickers: config.showDecorStickers,
      showPartyHat: config.showPartyHat,
      confettiIntensity: config.confettiIntensity,
      polaroidTunnelSpeed: config.polaroidTunnelSpeed,
      seed: config.seed,
    },
  };
}
