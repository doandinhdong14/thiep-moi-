import type { InvitationContent } from "@/lib/templates/schema";
import { cardData, type CardThemeId } from "./cardData";
import { configCodec, defaults, THEME_PALETTES, type UnifiedCardConfig } from "./config";

export const BIRTHDAY_CARD_70_DEFAULT_BGM_URL = "/audio/romantic-musicbox.wav";

export const BIRTHDAY_CARD_70_DEFAULT_COVER_URL = "/previews/birthday-card-70.webp";

export const BIRTHDAY_CARD_70_DEFAULT_TEXTS = {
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
  cutsRequired: cardData.cutsRequired,
};

function resolveThemeId(val: unknown): CardThemeId {
  if (
    val === "blush-ruby-classic" ||
    val === "sweet-strawberry-milk" ||
    val === "peach-champagne-warm" ||
    val === "lavender-rose-dream"
  ) {
    return val;
  }
  return defaults.theme;
}

/**
 * Maps user-editable content (title, message, photos, theme, stage labels, music)
 * from InvitationContent into birthday-card-70's UnifiedCardConfig while keeping all
 * built-in 3D WebGL effects intact.
 */
export function buildBirthdayCard70Config(content: InvitationContent): {
  cardConfig: UnifiedCardConfig;
  photos: string[];
  musicUrl: string | null;
} {
  const b70 = content.birthdayCard70 || {};

  // Resolve celebrant/recipient name from people[] (in editor, birthday templates put celebrant at index 0)
  const people = Array.isArray(content.people) ? content.people : [];
  const celebrantPerson =
    people.find((p) =>
      ["celebrant", "recipient", "bride", "guest"].includes((p.role || "").toLowerCase())
    ) || people[0];
  const celebrantName = (celebrantPerson?.displayName || "").trim();

  // Collect user-uploaded memory photos (up to 12)
  // Ignore the default preview cover unless user uploaded their own cover/gallery photos.
  const collectedPhotos: string[] = [];
  const pushUnique = (u?: string) => {
    const clean = (u || "").trim();
    if (
      !clean ||
      clean === BIRTHDAY_CARD_70_DEFAULT_COVER_URL ||
      clean === "/cards/birthday-card-70/fallback.svg"
    ) {
      return;
    }
    if (!collectedPhotos.includes(clean)) {
      collectedPhotos.push(clean);
    }
  };
  pushUnique(content.coverImageUrl);
  if (Array.isArray(content.galleryUrls)) {
    for (const u of content.galleryUrls) pushUnique(u);
  }
  const photos = collectedPhotos.slice(0, 12);

  const theme = resolveThemeId(b70.theme);
  const palette = THEME_PALETTES[theme] || THEME_PALETTES["blush-ruby-classic"];

  const introTitle =
    (b70.introTitle || "").trim() ||
    (content.title || "").trim() ||
    BIRTHDAY_CARD_70_DEFAULT_TEXTS.introTitle;

  const cakeHeadlineTop =
    (b70.cakeHeadlineTop || "").trim() ||
    BIRTHDAY_CARD_70_DEFAULT_TEXTS.cakeHeadlineTop;

  const cakeHeadlineBottom =
    (b70.cakeHeadlineBottom || "").trim() ||
    BIRTHDAY_CARD_70_DEFAULT_TEXTS.cakeHeadlineBottom;

  const letterTitle =
    (b70.letterTitle || "").trim() ||
    (b70.letterTitle === undefined && celebrantName
      ? `Happy birthday ${celebrantName}`
      : BIRTHDAY_CARD_70_DEFAULT_TEXTS.letterTitle);

  const letterMessage =
    (content.message || "").trim() ||
    BIRTHDAY_CARD_70_DEFAULT_TEXTS.letterMessage;

  const cubeHintText =
    (b70.cubeHintText || "").trim() ||
    BIRTHDAY_CARD_70_DEFAULT_TEXTS.cubeHintText;

  const blowButtonText =
    (b70.blowButtonText || "").trim() ||
    BIRTHDAY_CARD_70_DEFAULT_TEXTS.blowButtonText;

  const cutPromptText =
    (b70.cutPromptText || "").trim() ||
    BIRTHDAY_CARD_70_DEFAULT_TEXTS.cutPromptText;

  const replayButtonText =
    (b70.replayButtonText || "").trim() ||
    BIRTHDAY_CARD_70_DEFAULT_TEXTS.replayButtonText;

  const rawConfig: UnifiedCardConfig = {
    ...defaults,
    introTitle,
    cakeHeadlineTop,
    cakeHeadlineBottom,
    cubeHintText,
    blowButtonText,
    cutPromptText,
    letterTitle,
    letterMessage,
    replayButtonText,
    typingSpeed:
      typeof b70.typingSpeed === "number" && Number.isFinite(b70.typingSpeed)
        ? b70.typingSpeed
        : defaults.typingSpeed,
    theme,
    ...palette,
    photos,
    cubeAutoPeek:
      typeof b70.cubeAutoPeek === "boolean" ? b70.cubeAutoPeek : defaults.cubeAutoPeek,
    cutsRequired:
      typeof b70.cutsRequired === "number" && Number.isFinite(b70.cutsRequired)
        ? b70.cutsRequired
        : defaults.cutsRequired,
    showDecorStickers:
      typeof b70.showDecorStickers === "boolean"
        ? b70.showDecorStickers
        : defaults.showDecorStickers,
    showPartyHat:
      typeof b70.showPartyHat === "boolean" ? b70.showPartyHat : defaults.showPartyHat,
    showStageNavigation: false,
  };

  const parsed = configCodec.parse(rawConfig);
  const cardConfig = parsed.success ? parsed.data : rawConfig;

  const rawMusic = content.features?.backgroundMusicUrl;
  const musicUrl =
    rawMusic === null
      ? null
      : typeof rawMusic === "string" && rawMusic.trim().length > 0
      ? rawMusic.trim()
      : BIRTHDAY_CARD_70_DEFAULT_BGM_URL;

  return {
    cardConfig,
    photos,
    musicUrl,
  };
}
