import { cardData, type CardThemeId } from './cardData';
import { SHARED_WINTER_PLACEHOLDERS } from './shared/placeholders';

export type GreetingCardStageId = 'card-9' | 'card-13' | 'card-21' | 'card-25';

export interface Card9SyncedConfig {
  year: number;
  startDate: string;
  targetDate: string;
  targetLabel: string;
  finalMessage: string;
  backgroundColor: string;
  calendarColor: string;
  paperColor: string;
  accentColor: string;
  animationSpeed: number;
  flipDuration: number;
  flipInterval: number;
  curlIntensity: number;
  paperStiffness: number;
  heartDrawDuration: number;
  heartParticleCount: number;
  particleIntensity: number;
  autoplay: boolean;
  showStartButton: boolean;
}

export type AsciiCharsetMode = 'classic' | 'code' | 'festive';

export interface Card13SyncedConfig {
  treeHeight: number;
  treeRadius: number;
  tierCount: number;
  asciiCharset: AsciiCharsetMode;
  glyphDensity: number;
  glyphSize: number;
  foliageColor: string;
  foliageHighlightColor: string;
  garlandEnabled: boolean;
  garlandColor: string;
  garlandTurns: number;
  ornamentDensity: number;
  starEnabled: boolean;
  starColor: string;
  giftsEnabled: boolean;
  backgroundColor: string;
  snowEnabled: boolean;
  snowCount: number;
  autoRotate: boolean;
  autoRotateSpeed: number;
  buildAnimation: boolean;
  buildDuration: number;
  showCaption: boolean;
  titleText: string;
  subtitleText: string;

}

export interface Card21SyncedConfig {
  recipientName: string;
  senderName: string;
  greetingTitle: string;
  letterMessage: string;
  holdHintText: string;
  holdDuration: number;
  revealSpeed: number;
  revealStyle: 'glow-flow' | 'gold-spark' | 'ink-fade';
  fontSize: number;
  inkColor: string;
  accentColor: string;
  backdropColor: string;
  snowEnabled: boolean;
  soundEnabled: boolean;
  autoStartOpened: boolean;
}

export interface Card25SyncedConfig {
  wishes: string[];
  textCount: number;
  textColor: string;
  glowEnabled: boolean;
  glowColor: string;
  glowIntensity: number;
  glowSpread: number;
  textScale: number;
  photoCount: number;
  photoScale: number;
  photoCornerRadius: number;
  photos: string[];
  showVillageProps: boolean;
  pineDensity: number;
  snowTerrainColor: string;
  cabinWindowGlow: number;
  skyColor: string;
  snowflakeCount: number;
  snowOrbCount: number;
  snowFallSpeed: number;
  driftEnabled: boolean;
  driftSpeed: number;
  cloudSpinSpeed: number;
  seed: number;
}

export interface UnifiedCardConfig {
  headline: string;
  subtitle: string;
  recipientName: string;
  senderName: string;
  greetingTitle: string;
  letterMessage: string;
  holdHintText: string;
  floatingWishes: string;
  photos: string[];
  useFallbackIllustrations: boolean;

  theme: CardThemeId;
  accentColor: string;
  glowColor: string;
  snowEnabled: boolean;
  snowIntensity: number;
  soundEnabled: boolean;

  initialStage: GreetingCardStageId;
  showStageNavigation: boolean;
  seed: number;

  card9: {
    year: number;
    startDate: string;
    targetDate: string;
    targetLabel: string;
    finalMessage: string;
    animationSpeed: number;
    autoplay: boolean;
  };
  card13: {
    titleText: string;
    subtitleText: string;
    treeHeight: number;
    asciiCharset: AsciiCharsetMode;
    autoRotate: boolean;

  };
  card21: {
    recipientName: string;
    senderName: string;
    greetingTitle: string;
    letterMessage: string;
    holdHintText: string;
    revealSpeed: number;
    autoStartOpened: boolean;
  };
  card25: {
    wishesText: string;
    photoScale: number;
    driftSpeed: number;
    showVillageProps: boolean;
  };
}

export interface ThemePalette {
  id: CardThemeId;
  name: string;
  accentDefault: string;
  glowDefault: string;
  bgDeep: string;
  calendarColor: string;
  paperColor: string;
  inkColor: string;
  plaidColor: string;
  treeBg: string;
  treeFoliage: string;
  treeHighlight: string;
  starColor: string;
  ledBg: string;
  ledRibbon: string;
  c12TextColor: string;
  c12SecondaryColor: string;
  c16Top: string;
  c16Bottom: string;
  c21Backdrop: string;
  c24Backdrop: string;
  c25Sky: string;
  c25Terrain: string;
  c25Text: string;
  c26Backdrop: string;
  c26Highlight: string;
  c26Text: string;
  c50Foliage: string;
  c50Highlight: string;
  c50SkyTop: string;
  c50SkyHorizon: string;
}

export const THEME_PALETTES: Record<CardThemeId, ThemePalette> = {
  'classic-holiday': {
    id: 'classic-holiday',
    name: 'Giáng Sinh Cổ Điển',
    accentDefault: '#ff2e4c',
    glowDefault: '#4cc9ff',
    bgDeep: '#05162d',
    calendarColor: '#8f182b',
    paperColor: '#fbf7ee',
    inkColor: '#2d1c12',
    plaidColor: '#8d332f',
    treeBg: '#05162d',
    treeFoliage: '#10b981',
    treeHighlight: '#6ee7b7',
    starColor: '#fde047',
    ledBg: '#04060c',
    ledRibbon: '#f0f9ff',
    c12TextColor: '#E5CFA8',
    c12SecondaryColor: '#B9D3CD',
    c16Top: '#962b22',
    c16Bottom: '#c9543e',
    c21Backdrop: '#05162d',
    c24Backdrop: '#24160e',
    c25Sky: '#05162d',
    c25Terrain: '#5b7694',
    c25Text: '#ffffff',
    c26Backdrop: '#5c050d',
    c26Highlight: '#ab101e',
    c26Text: '#ffffff',
    c50Foliage: '#315944',
    c50Highlight: '#4c7b5f',
    c50SkyTop: '#8fa9b1',
    c50SkyHorizon: '#b5c8cd',
  },
  'aurora-emerald': {
    id: 'aurora-emerald',
    name: 'Bắc Cực Quang Ngọc Lục Bảo',
    accentDefault: '#10b981',
    glowDefault: '#34d399',
    bgDeep: '#03171b',
    calendarColor: '#16533e',
    paperColor: '#f3ead8',
    inkColor: '#1f2b24',
    plaidColor: '#245343',
    treeBg: '#03171b',
    treeFoliage: '#10b981',
    treeHighlight: '#a7f3d0',
    starColor: '#fef08a',
    ledBg: '#020b0c',
    ledRibbon: '#ecfdf5',
    c12TextColor: '#A7F3D0',
    c12SecondaryColor: '#E5CFA8',
    c16Top: '#0f3d2e',
    c16Bottom: '#1c5d45',
    c21Backdrop: '#03171b',
    c24Backdrop: '#13241d',
    c25Sky: '#03171b',
    c25Terrain: '#486c82',
    c25Text: '#f0fdfa',
    c26Backdrop: '#082c26',
    c26Highlight: '#115e59',
    c26Text: '#ecfdf5',
    c50Foliage: '#1d5e4a',
    c50Highlight: '#3d8f72',
    c50SkyTop: '#6b949e',
    c50SkyHorizon: '#9dc0c4',
  },
  'warm-cocoa-gold': {
    id: 'warm-cocoa-gold',
    name: 'Lò Sưởi Ca Cao & Vàng Kim',
    accentDefault: '#f59e0b',
    glowDefault: '#fbbf24',
    bgDeep: '#120a10',
    calendarColor: '#7a3320',
    paperColor: '#f5ead7',
    inkColor: '#2b1c15',
    plaidColor: '#6d3b2e',
    treeBg: '#120a10',
    treeFoliage: '#15803d',
    treeHighlight: '#fde047',
    starColor: '#fef08a',
    ledBg: '#0b0604',
    ledRibbon: '#fef3c7',
    c12TextColor: '#FDE68A',
    c12SecondaryColor: '#E5CFA8',
    c16Top: '#58121f',
    c16Bottom: '#8f2536',
    c21Backdrop: '#120a10',
    c24Backdrop: '#24160e',
    c25Sky: '#120a10',
    c25Terrain: '#5c728d',
    c25Text: '#fffdf0',
    c26Backdrop: '#45120d',
    c26Highlight: '#7c2d12',
    c26Text: '#fffbeb',
    c50Foliage: '#2f5233',
    c50Highlight: '#507d4f',
    c50SkyTop: '#9c9288',
    c50SkyHorizon: '#c9bfb5',
  },
  'frost-moonlight': {
    id: 'frost-moonlight',
    name: 'Băng Giá Ánh Trăng',
    accentDefault: '#38bdf8',
    glowDefault: '#7dd3fc',
    bgDeep: '#030c1f',
    calendarColor: '#233b5c',
    paperColor: '#f1f5f9',
    inkColor: '#1e293b',
    plaidColor: '#2c4364',
    treeBg: '#030c1f',
    treeFoliage: '#0ea5e9',
    treeHighlight: '#bae6fd',
    starColor: '#fef08a',
    ledBg: '#020612',
    ledRibbon: '#f8fafc',
    c12TextColor: '#BAE6FD',
    c12SecondaryColor: '#E2E8F0',
    c16Top: '#162c49',
    c16Bottom: '#2d4d75',
    c21Backdrop: '#030c1f',
    c24Backdrop: '#121b2e',
    c25Sky: '#030c1f',
    c25Terrain: '#6485ab',
    c25Text: '#f8fafc',
    c26Backdrop: '#1e1b4b',
    c26Highlight: '#312e81',
    c26Text: '#f8fafc',
    c50Foliage: '#2c5364',
    c50Highlight: '#4d7c8f',
    c50SkyTop: '#7f9cb5',
    c50SkyHorizon: '#b7cde0',
  },
};

export const defaults: UnifiedCardConfig = {
  headline: cardData.headline,
  subtitle: cardData.subtitle,
  recipientName: cardData.recipientName,
  senderName: cardData.senderName,
  greetingTitle: cardData.greetingTitle,
  letterMessage: cardData.letterMessage,
  holdHintText: cardData.holdHintText,
  floatingWishes: cardData.floatingWishes,
  photos: [...cardData.photos],
  useFallbackIllustrations: false,

  theme: cardData.theme,
  accentColor: cardData.accentColor,
  glowColor: cardData.glowColor,
  snowEnabled: cardData.snowEnabled,
  snowIntensity: 1.0,
  soundEnabled: cardData.soundEnabled,

  initialStage: 'card-9',
  showStageNavigation: true,
  seed: 42,

  card9: {
    year: 2026,
    startDate: '2026-12-21',
    targetDate: '2026-12-25',
    targetLabel: 'Giáng Sinh An Lành',
    finalMessage: '',
    animationSpeed: 1.0,
    autoplay: false,
  },
  card13: {
    titleText: '',
    subtitleText: '',
    treeHeight: 3.4,
    asciiCharset: 'classic',
    autoRotate: true,

  },
  card21: {
    recipientName: '',
    senderName: '',
    greetingTitle: '',
    letterMessage: '',
    holdHintText: '',
    revealSpeed: 22,
    autoStartOpened: false,
  },
  card25: {
    wishesText: '',
    photoScale: 0.85,
    driftSpeed: 0.36,
    showVillageProps: true,
  },
};

export function isValidHexColor(val: unknown): boolean {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val);
}

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(Math.max(val, min), max);
}

function cleanText(val: unknown, fallback: string, maxLen: number): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed.slice(0, maxLen) : fallback;
}

function isDateStr(val: unknown): val is string {
  return typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val);
}

export function sanitizeMediaUrl(val: unknown): string {
  if (typeof val !== 'string') return '';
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

function parseThemeId(val: unknown): CardThemeId {
  if (
    val === 'classic-holiday' ||
    val === 'aurora-emerald' ||
    val === 'warm-cocoa-gold' ||
    val === 'frost-moonlight'
  ) {
    return val;
  }
  return defaults.theme;
}

function parseStageId(val: unknown): GreetingCardStageId {
  const valid: GreetingCardStageId[] = ['card-9', 'card-13', 'card-21', 'card-25'];
  if (typeof val === 'string' && valid.includes(val as GreetingCardStageId)) {
    return val as GreetingCardStageId;
  }
  return defaults.initialStage;
}

function parseAsciiCharset(val: unknown): AsciiCharsetMode {
  if (val === 'classic' || val === 'code' || val === 'festive') return val;
  return defaults.card13.asciiCharset;
}







export function parseWishesList(wishesText: string): string[] {
  const parts = wishesText
    .split(/[|\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  return parts.length > 0
    ? parts
    : ['Giáng sinh vui vẻ', 'Giáng sinh an lành', 'Merry Christmas'];
}

export type ConfigValidationResult<C> =
  | { success: true; data: C }
  | { success: false; errors: Array<{ path: string; message: string }> };

export const configCodec = {
  parse(input: unknown): ConfigValidationResult<UnifiedCardConfig> {
    if (!input || typeof input !== 'object') {
      return { success: false, errors: [{ path: '', message: 'Config must be an object' }] };
    }
    const obj = input as Record<string, unknown>;
    const c9Raw = (obj.card9 && typeof obj.card9 === 'object' ? obj.card9 : {}) as Record<string, unknown>;
    const c13Raw = (obj.card13 && typeof obj.card13 === 'object' ? obj.card13 : {}) as Record<string, unknown>;
    const c21Raw = (obj.card21 && typeof obj.card21 === 'object' ? obj.card21 : {}) as Record<string, unknown>;
    const c25Raw = (obj.card25 && typeof obj.card25 === 'object' ? obj.card25 : {}) as Record<string, unknown>;
    const rawPhotos = Array.isArray(obj.photos) ? obj.photos : defaults.photos;
    const sanitizedPhotos = rawPhotos
      .map((item) => sanitizeMediaUrl(item))
      .filter((u) => u.length > 0)
      .slice(0, 12);

    const data: UnifiedCardConfig = {
      headline: cleanText(obj.headline, defaults.headline, 60),
      subtitle: typeof obj.subtitle === 'string' ? obj.subtitle.slice(0, 90) : defaults.subtitle,
      recipientName: cleanText(obj.recipientName, defaults.recipientName, 40),
      senderName: cleanText(obj.senderName, defaults.senderName, 40),
      greetingTitle: cleanText(obj.greetingTitle, defaults.greetingTitle, 60),
      letterMessage: cleanText(obj.letterMessage, defaults.letterMessage, 700),
      holdHintText: cleanText(obj.holdHintText, defaults.holdHintText, 70),
      floatingWishes: typeof obj.floatingWishes === "string" && obj.floatingWishes.trim().length > 0 ? obj.floatingWishes.slice(0, 1200) : defaults.floatingWishes,
      photos: sanitizedPhotos,
      useFallbackIllustrations: typeof obj.useFallbackIllustrations === "boolean" ? obj.useFallbackIllustrations : defaults.useFallbackIllustrations,

      theme: parseThemeId(obj.theme),
      accentColor: isValidHexColor(obj.accentColor) ? (obj.accentColor as string) : defaults.accentColor,
      glowColor: isValidHexColor(obj.glowColor) ? (obj.glowColor as string) : defaults.glowColor,
      snowEnabled: typeof obj.snowEnabled === 'boolean' ? obj.snowEnabled : defaults.snowEnabled,
      snowIntensity: clampNumber(obj.snowIntensity, 0.3, 1.6, defaults.snowIntensity),
      soundEnabled: typeof obj.soundEnabled === "boolean" ? obj.soundEnabled : defaults.soundEnabled,

      initialStage: parseStageId(obj.initialStage),
      showStageNavigation: typeof obj.showStageNavigation === 'boolean' ? obj.showStageNavigation : defaults.showStageNavigation,
      seed: Math.round(clampNumber(obj.seed, 1, 9999, defaults.seed)),

      card9: {
        year: Math.round(clampNumber(c9Raw.year, 2000, 2100, defaults.card9.year)),
        startDate: isDateStr(c9Raw.startDate) ? c9Raw.startDate : defaults.card9.startDate,
        targetDate: isDateStr(c9Raw.targetDate) ? c9Raw.targetDate : defaults.card9.targetDate,
        targetLabel: cleanText(c9Raw.targetLabel, defaults.card9.targetLabel, 60),
        finalMessage: typeof c9Raw.finalMessage === 'string' ? c9Raw.finalMessage.slice(0, 80) : defaults.card9.finalMessage,
        animationSpeed: clampNumber(c9Raw.animationSpeed, 0.5, 2.0, defaults.card9.animationSpeed),
        autoplay: typeof c9Raw.autoplay === 'boolean' ? c9Raw.autoplay : defaults.card9.autoplay,
      },
      card13: {
        titleText: typeof c13Raw.titleText === 'string' ? c13Raw.titleText.slice(0, 60) : defaults.card13.titleText,
        subtitleText: typeof c13Raw.subtitleText === 'string' ? c13Raw.subtitleText.slice(0, 90) : defaults.card13.subtitleText,
        treeHeight: clampNumber(c13Raw.treeHeight, 2.2, 5.0, defaults.card13.treeHeight),
        asciiCharset: parseAsciiCharset(c13Raw.asciiCharset),
        autoRotate: typeof c13Raw.autoRotate === 'boolean' ? c13Raw.autoRotate : defaults.card13.autoRotate,

      },
      card21: {
        recipientName: typeof c21Raw.recipientName === 'string' ? c21Raw.recipientName.slice(0, 40) : defaults.card21.recipientName,
        senderName: typeof c21Raw.senderName === 'string' ? c21Raw.senderName.slice(0, 40) : defaults.card21.senderName,
        greetingTitle: typeof c21Raw.greetingTitle === 'string' ? c21Raw.greetingTitle.slice(0, 60) : defaults.card21.greetingTitle,
        letterMessage: typeof c21Raw.letterMessage === 'string' ? c21Raw.letterMessage.slice(0, 700) : defaults.card21.letterMessage,
        holdHintText: typeof c21Raw.holdHintText === 'string' ? c21Raw.holdHintText.slice(0, 70) : defaults.card21.holdHintText,
        revealSpeed: Math.round(clampNumber(c21Raw.revealSpeed, 8, 55, defaults.card21.revealSpeed)),
        autoStartOpened: typeof c21Raw.autoStartOpened === 'boolean' ? c21Raw.autoStartOpened : defaults.card21.autoStartOpened,
      },
      card25: {
        wishesText: typeof c25Raw.wishesText === 'string' ? c25Raw.wishesText.slice(0, 1200) : defaults.card25.wishesText,
        photoScale: clampNumber(c25Raw.photoScale, 0.4, 1.6, defaults.card25.photoScale),
        driftSpeed: clampNumber(c25Raw.driftSpeed, 0.0, 1.5, defaults.card25.driftSpeed),
        showVillageProps: typeof c25Raw.showVillageProps === 'boolean' ? c25Raw.showVillageProps : defaults.card25.showVillageProps,
      },
    };

    return { success: true, data };
  },
};

export interface SynchronizedCardsBundle {
  syncedPhotos: string[];
  card9: Card9SyncedConfig;
  card13: Card13SyncedConfig;
  card21: Card21SyncedConfig;
  card25: Card25SyncedConfig;
}

export function resolveSynchronizedCards(config: UnifiedCardConfig): SynchronizedCardsBundle {
  const palette = THEME_PALETTES[config.theme] || THEME_PALETTES['classic-holiday'];
  const effectiveAccent = config.accentColor !== defaults.accentColor ? config.accentColor : palette.accentDefault;
  const _effectiveGlow = config.glowColor !== defaults.glowColor ? config.glowColor : palette.glowDefault;
  const effectiveGlow = _effectiveGlow;
  void effectiveGlow;
  const snowMult = Math.max(0.3, Math.min(1.6, config.snowIntensity));

  const customPhotos = config.photos
    .map((u) => sanitizeMediaUrl(u))
    .filter((u) => u.length > 0);

  let syncedPhotos: string[];
  if (customPhotos.length > 0) {
    syncedPhotos = config.useFallbackIllustrations
      ? [
          ...customPhotos,
          ...SHARED_WINTER_PLACEHOLDERS.slice(0, Math.max(0, 6 - customPhotos.length)),
        ]
      : customPhotos;
  } else {
    syncedPhotos = [...SHARED_WINTER_PLACEHOLDERS];
  }

  const baseWishes = parseWishesList(config.floatingWishes);
  const enrichedWishes: string[] = [];
  const seen = new Set<string>();
  const pushUniqueWish = (w: string) => {
    const trimmed = w.trim();
    if (!trimmed) return;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      enrichedWishes.push(trimmed);
    }
  };
  pushUniqueWish(config.headline);
  for (const w of baseWishes) pushUniqueWish(w);

  const card9: Card9SyncedConfig = {
    year: config.card9.year,
    startDate: config.card9.startDate,
    targetDate: config.card9.targetDate,
    targetLabel: config.card9.targetLabel,
    finalMessage: config.card9.finalMessage.trim() || `${config.headline} ♥`,
    backgroundColor: palette.bgDeep,
    calendarColor: palette.calendarColor,
    paperColor: palette.paperColor,
    accentColor: effectiveAccent,
    animationSpeed: config.card9.animationSpeed,
    flipDuration: 0.42,
    flipInterval: 0.12,
    curlIntensity: 0.65,
    paperStiffness: 0.55,
    heartDrawDuration: 0.6,
    heartParticleCount: config.snowEnabled ? Math.round(16 * snowMult) : 10,
    particleIntensity: 0.6,
    autoplay: config.card9.autoplay,
    showStartButton: true,
  };

  const card13: Card13SyncedConfig = {
    treeHeight: config.card13.treeHeight,
    treeRadius: 1.45,
    tierCount: 7,
    asciiCharset: config.card13.asciiCharset,
    glyphDensity: 4600,
    glyphSize: 0.95,
    foliageColor: palette.treeFoliage,
    foliageHighlightColor: palette.treeHighlight,
    garlandEnabled: true,
    garlandColor: effectiveAccent,
    garlandTurns: 4.5,
    ornamentDensity: 130,
    starEnabled: true,
    starColor: palette.starColor,
    giftsEnabled: true,
    backgroundColor: palette.treeBg,
    snowEnabled: config.snowEnabled,
    snowCount: config.snowEnabled ? Math.round(450 * snowMult) : 0,
    autoRotate: config.card13.autoRotate,
    autoRotateSpeed: 0.35,
    buildAnimation: true,
    buildDuration: 5.5,
    showCaption: true,
    titleText: config.card13.titleText.trim() || config.headline,
    subtitleText: config.card13.subtitleText.trim() || config.subtitle,

  };

  const card21: Card21SyncedConfig = {
    recipientName: config.card21.recipientName.trim() || config.recipientName,
    senderName: config.card21.senderName.trim() || config.senderName,
    greetingTitle: config.card21.greetingTitle.trim() || config.greetingTitle,
    letterMessage: config.card21.letterMessage.trim() || config.letterMessage,
    holdHintText: config.card21.holdHintText.trim() || config.holdHintText,
    holdDuration: 1.0,
    revealSpeed: config.card21.revealSpeed,
    revealStyle: 'glow-flow',
    fontSize: 16,
    inkColor: palette.inkColor,
    accentColor: effectiveAccent,
    backdropColor: palette.c21Backdrop,
    snowEnabled: config.snowEnabled,
    soundEnabled: config.soundEnabled,
    autoStartOpened: config.card21.autoStartOpened,
  };

  const c25Wishes = config.card25.wishesText.trim()
    ? parseWishesList(config.card25.wishesText)
    : enrichedWishes;
  const card25: Card25SyncedConfig = {
    wishes: c25Wishes,
    textCount: 68,
    textColor: palette.c25Text,
    glowEnabled: true,
    glowColor: effectiveGlow,
    glowIntensity: 1.2,
    glowSpread: 0.75,
    textScale: 1.0,
    photoCount: Math.max(10, Math.min(20, syncedPhotos.length * 3)),
    photoScale: config.card25.photoScale,
    photoCornerRadius: 0.1,
    photos: syncedPhotos,
    showVillageProps: config.card25.showVillageProps,
    pineDensity: 120,
    snowTerrainColor: palette.c25Terrain,
    cabinWindowGlow: 1.45,
    skyColor: palette.c25Sky,
    snowflakeCount: config.snowEnabled ? Math.round(220 * snowMult) : 15,
    snowOrbCount: config.snowEnabled ? Math.round(180 * snowMult) : 15,
    snowFallSpeed: 0.85 * Math.max(0.45, Math.min(1.4, snowMult)),
    driftEnabled: true,
    driftSpeed: config.card25.driftSpeed,
    cloudSpinSpeed: 0.85,
    seed: config.seed,
  };

  return {
    syncedPhotos,
    card9,
    card13,
    card21,
    card25,
  };
}
