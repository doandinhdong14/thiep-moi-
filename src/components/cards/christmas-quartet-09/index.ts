import manifest from './manifest.json';
import { defaults, configCodec } from './config';
import { controls } from './controls';
import { presets } from './presets';
import { GreetingCard, CARD_STAGES, type GreetingCardStageMeta } from './GreetingCard';

export { GreetingCard, CARD_STAGES } from './GreetingCard';
export type { GreetingCardProps, GreetingCardStageId, GreetingCardStageMeta } from './GreetingCard';
export { cardData, type CardDataInput, type CardThemeId } from './cardData';
export { defaults, configCodec, resolveSynchronizedCards, THEME_PALETTES, type UnifiedCardConfig } from './config';
export { controls } from './controls';
export { presets } from './presets';
export default GreetingCard;

export const greetingCardDefinition = {
  manifest: manifest as {
    manifestVersion: number;
    id: string;
    name: string;
    version: string;
    configVersion: number;
    sourceCards: string[];
    photoCards?: string[];
    description: string;
    tags: string[];
    status: 'draft' | 'review' | 'approved' | 'needs-fix';
    thumbnail: string;
    fallback: string;
    portable: boolean;
    peerDependencies?: string[];
    licenses?: string[];
  },
  defaults,
  configCodec,
  controls,
  presets,
  stages: CARD_STAGES as GreetingCardStageMeta[],
  Component: GreetingCard,
};
