import { defaults, THEME_PALETTES, type UnifiedCardConfig } from './config';

export interface GreetingCardPreset {
  id: string;
  name: string;
  description?: string;
  config: UnifiedCardConfig;
  isDefault?: boolean;
}

export const presets: GreetingCardPreset[] = [
  {
    id: 'classic-holiday',
    name: 'Giáng Sinh Cổ Điển (Mặc định)',
    description: 'Giữ nguyên bản sắc 4 Card Giáng Sinh được ghép theo đúng thứ tự.',
    isDefault: true,
    config: { ...defaults },
  },
  {
    id: 'aurora-emerald',
    name: 'Bắc Cực Quang Ngọc Lục Bảo',
    description: 'Đồng bộ sắc xanh ngọc lục bảo huyền ảo xuyên suốt 4 màn.',
    config: {
      ...defaults,
      theme: 'aurora-emerald',
      accentColor: THEME_PALETTES['aurora-emerald'].accentDefault,
      glowColor: THEME_PALETTES['aurora-emerald'].glowDefault,
    },
  },
  {
    id: 'warm-cocoa-gold',
    name: 'Lò Sưởi Ca Cao & Vàng Kim',
    description: 'Gam nâu ấm nồng phối ánh vàng kim lễ hội đồng bộ cả 4 màn.',
    config: {
      ...defaults,
      theme: 'warm-cocoa-gold',
      accentColor: THEME_PALETTES['warm-cocoa-gold'].accentDefault,
      glowColor: THEME_PALETTES['warm-cocoa-gold'].glowDefault,
      subtitle: 'WARM CANDLELIGHT & GOLDEN WISHES',
    },
  },
  {
    id: 'frost-moonlight',
    name: 'Băng Giá Ánh Trăng',
    description: 'Sắc xanh băng tinh khiết cùng mật độ tuyết rơi dày hơn.',
    config: {
      ...defaults,
      theme: 'frost-moonlight',
      accentColor: THEME_PALETTES['frost-moonlight'].accentDefault,
      glowColor: THEME_PALETTES['frost-moonlight'].glowDefault,
      snowIntensity: 1.35,
    },
  },

];
