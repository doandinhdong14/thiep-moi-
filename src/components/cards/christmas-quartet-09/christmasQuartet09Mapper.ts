import type { InvitationContent } from "@/lib/templates/schema";
import { cardData, type CardThemeId } from "./cardData";
import {
  configCodec,
  defaults,
  THEME_PALETTES,
  type AsciiCharsetMode,
  type UnifiedCardConfig,
} from "./config";

export const CHRISTMAS_QUARTET_DEFAULT_BGM_URL = "/audio/christmas-bell.wav";

export const CHRISTMAS_QUARTET_DEFAULT_COVER_URL =
  "/cards/christmas-quartet-09/cover.webp";

export const CHRISTMAS_QUARTET_DEFAULT_WISHES = cardData.floatingWishes
  .split("|")
  .map((w) => w.trim())
  .filter(Boolean);

export const CHRISTMAS_QUARTET_DEFAULT_TEXTS = {
  headline: cardData.headline,
  subtitle: cardData.subtitle,
  senderName: cardData.senderName,
  recipientName: cardData.recipientName,
  greetingTitle: cardData.greetingTitle,
  letterMessage: cardData.letterMessage,
  holdHintText: cardData.holdHintText,
  card9StartDate: defaults.card9.startDate,
  card9TargetDate: defaults.card9.targetDate,
  card9TargetLabel: defaults.card9.targetLabel,
  card9FinalMessage: defaults.card9.finalMessage,
  card13TitleText: defaults.card13.titleText,
  card13SubtitleText: defaults.card13.subtitleText,
  card13AsciiCharset: defaults.card13.asciiCharset,
};

function resolveThemeId(val: unknown): CardThemeId {
  if (
    val === "classic-holiday" ||
    val === "aurora-emerald" ||
    val === "warm-cocoa-gold" ||
    val === "frost-moonlight"
  ) {
    return val;
  }
  return defaults.theme;
}

function resolveAsciiCharset(val: unknown): AsciiCharsetMode {
  if (val === "classic" || val === "code" || val === "festive") {
    return val;
  }
  return defaults.card13.asciiCharset;
}

/**
 * Maps user-editable content (text, names, photos, wishes, theme, per-stage labels, music)
 * from InvitationContent into christmas-quartet-09's UnifiedCardConfig while keeping all
 * built-in 3D/canvas/shader effects intact.
 */
export function buildChristmasQuartet09Config(content: InvitationContent): {
  cardConfig: UnifiedCardConfig;
  photos: string[];
  musicUrl: string | null;
} {
  const cq = content.christmasQuartet09 || {};

  // Resolve sender & recipient names from people[]
  const people = Array.isArray(content.people) ? content.people : [];
  const senderPerson =
    people.find((p) =>
      ["sender", "groom", "partner1"].includes((p.role || "").toLowerCase())
    ) || people[0];
  const recipientPerson =
    people.find((p) =>
      ["recipient", "bride", "guest", "partner2"].includes(
        (p.role || "").toLowerCase()
      )
    ) || (people.length > 1 ? people[1] : undefined);

  const senderName =
    (senderPerson?.displayName || "").trim() ||
    CHRISTMAS_QUARTET_DEFAULT_TEXTS.senderName;
  const recipientName =
    (recipientPerson?.displayName || "").trim() ||
    CHRISTMAS_QUARTET_DEFAULT_TEXTS.recipientName;

  // Collect user-uploaded memory photos (up to 12) for Card 25
  // Ignore the default cover illustration unless user uploaded their own cover/gallery photos.
  const collectedPhotos: string[] = [];
  const pushUnique = (u?: string) => {
    const clean = (u || "").trim();
    if (!clean || clean === CHRISTMAS_QUARTET_DEFAULT_COVER_URL) return;
    if (!collectedPhotos.includes(clean)) {
      collectedPhotos.push(clean);
    }
  };
  pushUnique(content.coverImageUrl);
  if (Array.isArray(content.galleryUrls)) {
    for (const u of content.galleryUrls) pushUnique(u);
  }
  const photos = collectedPhotos.slice(0, 12);

  // Floating wishes for Card 25 (from content.loveMessages or default)
  const userWishes = Array.isArray(content.loveMessages)
    ? content.loveMessages.map((w) => w.trim()).filter(Boolean)
    : [];
  const floatingWishes =
    userWishes.length > 0
      ? userWishes.join(" | ")
      : cardData.floatingWishes;

  const theme = resolveThemeId(cq.theme);
  const palette = THEME_PALETTES[theme] || THEME_PALETTES["classic-holiday"];

  const headline =
    (content.title || "").trim() ||
    (cq.headline || "").trim() ||
    CHRISTMAS_QUARTET_DEFAULT_TEXTS.headline;
  const subtitle =
    (content.subtitle || "").trim() || CHRISTMAS_QUARTET_DEFAULT_TEXTS.subtitle;
  const letterMessage =
    (content.message || "").trim() ||
    CHRISTMAS_QUARTET_DEFAULT_TEXTS.letterMessage;
  const greetingTitle =
    (cq.greetingTitle || "").trim() ||
    CHRISTMAS_QUARTET_DEFAULT_TEXTS.greetingTitle;
  const holdHintText =
    (cq.holdHintText || "").trim() ||
    CHRISTMAS_QUARTET_DEFAULT_TEXTS.holdHintText;

  const rawConfig: UnifiedCardConfig = {
    ...defaults,
    headline,
    subtitle,
    recipientName,
    senderName,
    greetingTitle,
    letterMessage,
    holdHintText,
    floatingWishes,
    photos,
    useFallbackIllustrations:
      typeof cq.useFallbackIllustrations === "boolean"
        ? cq.useFallbackIllustrations
        : false,
    theme,
    accentColor: palette.accentDefault,
    glowColor: palette.glowDefault,
    snowEnabled:
      typeof cq.snowEnabled === "boolean" ? cq.snowEnabled : defaults.snowEnabled,
    soundEnabled: defaults.soundEnabled,
    showStageNavigation: true,
    card9: {
      ...defaults.card9,
      startDate:
        (cq.card9StartDate || "").trim() ||
        CHRISTMAS_QUARTET_DEFAULT_TEXTS.card9StartDate,
      targetDate:
        (cq.card9TargetDate || "").trim() ||
        CHRISTMAS_QUARTET_DEFAULT_TEXTS.card9TargetDate,
      targetLabel:
        (cq.card9TargetLabel || "").trim() ||
        CHRISTMAS_QUARTET_DEFAULT_TEXTS.card9TargetLabel,
      finalMessage: (cq.card9FinalMessage || "").trim(),
    },
    card13: {
      ...defaults.card13,
      titleText: (cq.card13TitleText || "").trim(),
      subtitleText: (cq.card13SubtitleText || "").trim(),
      asciiCharset: resolveAsciiCharset(cq.card13AsciiCharset),
    },
    card21: {
      ...defaults.card21,
    },
    card25: {
      ...defaults.card25,
    },
  };

  const parsed = configCodec.parse(rawConfig);
  const cardConfig = parsed.success ? parsed.data : rawConfig;

  const rawMusic = content.features?.backgroundMusicUrl;
  const musicUrl =
    rawMusic === null
      ? null
      : typeof rawMusic === "string" && rawMusic.trim().length > 0
      ? rawMusic.trim()
      : CHRISTMAS_QUARTET_DEFAULT_BGM_URL;

  return {
    cardConfig,
    photos,
    musicUrl,
  };
}
