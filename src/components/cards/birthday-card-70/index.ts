import manifest from './manifest.json';
import { cardData } from './cardData';
import { configCodec, defaults, resolveSynchronizedCards, THEME_PALETTES } from './config';
import { controls } from './controls';
import { presets } from './presets';
import { CARD70_STAGES, GreetingCard } from './GreetingCard';

export const stages = CARD70_STAGES;

export const greetingCardDefinition = {
  manifest,
  defaults,
  configCodec,
  controls,
  presets,
  stages,
  Component: GreetingCard,
};

export {
  GreetingCard,
  GreetingCard as BirthdayCard70,
  manifest,
  cardData,
  defaults,
  configCodec,
  controls,
  presets,
  resolveSynchronizedCards,
  THEME_PALETTES,
};

export type {
  UnifiedCardConfig,
  Card70SyncedConfig,
  SynchronizedCardsBundle,
  PhotoMemoryItem,
  GreetingCardStageId,
} from './config';
export type { CardDataInput, CardThemeId } from './cardData';
export type { GreetingCardProps, GreetingCardStageMeta } from './GreetingCard';
export type { CardEvent, CardRuntime, CardQuality } from './runtime';
export default GreetingCard;
