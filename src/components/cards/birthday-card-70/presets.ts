import { defaults, THEME_PALETTES, type UnifiedCardConfig } from './config';

export interface CardPreset {
  id: string;
  name: string;
  description?: string;
  config: UnifiedCardConfig;
  isDefault?: boolean;
}

export const presets: CardPreset[] = [
  {
    id: 'blush-ruby-classic',
    name: 'Hồng Phấn Đỏ Ruby (Chuẩn Card 70)',
    description:
      'Bảng màu hồng phấn kem, chữ Happy Birthday đỏ ruby mũ kim tuyến và thư giấy xé đỏ đô.',
    isDefault: true,
    config: {
      ...defaults,
      theme: 'blush-ruby-classic',
      ...THEME_PALETTES['blush-ruby-classic'],
    },
  },
  {
    id: 'sweet-strawberry-milk',
    name: 'Sữa Dâu Ngọt Ngào',
    description: 'Tông hồng dâu sữa tươi sáng, dịu dàng và ngọt ngào.',
    config: {
      ...defaults,
      theme: 'sweet-strawberry-milk',
      ...THEME_PALETTES['sweet-strawberry-milk'],
    },
  },
  {
    id: 'peach-champagne-warm',
    name: 'Đào Mật & Vàng Champagne',
    description: 'Tông đào ấm cổ điển kết hợp sắc vàng champagne ấm áp.',
    config: {
      ...defaults,
      theme: 'peach-champagne-warm',
      ...THEME_PALETTES['peach-champagne-warm'],
    },
  },
  {
    id: 'lavender-rose-dream',
    name: 'Oải Hương Hồng Mơ Mộng',
    description: 'Biến thể pastel tím hồng mơ mộng cho không khí sinh nhật lãng mạn.',
    config: {
      ...defaults,
      theme: 'lavender-rose-dream',
      ...THEME_PALETTES['lavender-rose-dream'],
    },
  },
];
