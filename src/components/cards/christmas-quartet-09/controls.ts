import type { UnifiedCardConfig } from './config';

export interface NumberControl {
  type: 'number';
  label: string;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  description?: string;
}

export interface ToggleControl {
  type: 'toggle';
  label: string;
  description?: string;
}

export interface ColorControl {
  type: 'color';
  label: string;
  description?: string;
}

export interface TextControl {
  type: 'text';
  label: string;
  maxLength?: number;
  placeholder?: string;
  description?: string;
}

export interface SelectControl {
  type: 'select';
  label: string;
  options: Array<{ label: string; value: string | number }>;
  description?: string;
}

export interface GroupControl {
  type: 'group';
  label: string;
  description?: string;
  collapsed?: boolean;
  controls: Record<string, CardControlDefinition>;
}

export type CardControlDefinition =
  | NumberControl
  | ToggleControl
  | ColorControl
  | TextControl
  | SelectControl
  | GroupControl;

export type CardControlsSchema = Partial<Record<keyof UnifiedCardConfig, CardControlDefinition>> &
  Record<string, CardControlDefinition>;

export const controls: CardControlsSchema = {
  headline: {
    type: 'text',
    label: 'Tiêu đề chính (đồng bộ cả 4 Card)',
    maxLength: 60,
    placeholder: 'MERRY CHRISTMAS',
  },
  subtitle: {
    type: 'text',
    label: 'Phụ đề chung',
    maxLength: 90,
    placeholder: 'A WINTER NIGHT, WRITTEN IN LIGHT',
  },
  recipientName: {
    type: 'text',
    label: 'Tên người nhận (đồng bộ)',
    maxLength: 40,
    placeholder: 'MINH ANH',
  },
  senderName: {
    type: 'text',
    label: 'Tên người gửi trên bưu thiếp',
    maxLength: 40,
    placeholder: 'Santa Claus 🎅',
  },
  greetingTitle: {
    type: 'text',
    label: 'Lời chào đầu thư',
    maxLength: 60,
  },
  letterMessage: {
    type: 'text',
    label: 'Nội dung bức thư chung',
    maxLength: 700,
  },
  holdHintText: {
    type: 'text',
    label: 'Gợi ý mở con dấu thư',
    maxLength: 70,
  },
  floatingWishes: {
    type: 'text',
    label: 'Các câu chúc bay trong vũ trụ (ngăn cách bởi |)',
    maxLength: 1200,
  },
  theme: {
    type: 'select',
    label: 'Chủ đề màu sắc đồng bộ',
    options: [
      { label: 'Giáng Sinh Cổ Điển', value: 'classic-holiday' },
      { label: 'Bắc Cực Quang (Ngọc Lục Bảo)', value: 'aurora-emerald' },
      { label: 'Lò Sưởi Ca Cao & Vàng Kim', value: 'warm-cocoa-gold' },
      { label: 'Băng Giá Ánh Trăng', value: 'frost-moonlight' },
    ],
  },
  accentColor: { type: 'color', label: 'Màu nhấn chủ đạo' },
  glowColor: { type: 'color', label: 'Màu hào quang ánh sáng' },
  snowEnabled: { type: 'toggle', label: 'Tuyết rơi đồng bộ cả 4 Card' },
  snowIntensity: { type: 'number', label: 'Mật độ tuyết rơi chung', min: 0.3, max: 1.6, step: 0.1, unit: 'x' },
  soundEnabled: { type: 'toggle', label: 'Âm thanh chuông mở thiệp' },
  useFallbackIllustrations: { type: 'toggle', label: 'Trộn thêm tranh mùa đông khi ít ảnh' },
  initialStage: {
    type: 'select',
    label: 'Màn mở đầu khi vào thiệp',
    options: [
      { label: '1. Lịch Đếm Ngược Trái Tim (Card 9)', value: 'card-9' },
      { label: '2. Cây Thông ASCII 3D (Card 13)', value: 'card-13' },
      { label: '3. Bưu Thiếp Ông Già Noel (Card 21)', value: 'card-21' },
      { label: '4. Vũ Trụ Tuyết & Ảnh Kỷ Niệm (Card 25)', value: 'card-25' },
    ],
  },
  card9: {
    type: 'group',
    label: 'Chi tiết Card 9 — Lịch Xé Trái Tim',
    collapsed: true,
    controls: {
      startDate: { type: 'text', label: 'Ngày bắt đầu (YYYY-MM-DD)', maxLength: 10 },
      targetDate: { type: 'text', label: 'Ngày đích (YYYY-MM-DD)', maxLength: 10 },
      targetLabel: { type: 'text', label: 'Nhãn ngày đặc biệt', maxLength: 60 },
      finalMessage: {
        type: 'text',
        label: 'Lời chúc cuối lịch (để trống = theo Tiêu đề chính)',
        maxLength: 80,
        placeholder: 'Để trống để đồng bộ Tiêu đề chính',
      },
      animationSpeed: { type: 'number', label: 'Tốc độ lật lịch', min: 0.5, max: 2.0, step: 0.1, unit: 'x' },
      autoplay: { type: 'toggle', label: 'Tự động lật ngay khi mở' },
    },
  },
  card13: {
    type: 'group',
    label: 'Chi tiết Card 13 — Cây Thông ASCII 3D',
    collapsed: true,
    controls: {
      titleText: {
        type: 'text',
        label: 'Tiêu đề dưới cây thông (để trống = theo Tiêu đề chính)',
        maxLength: 60,
        placeholder: 'Để trống để đồng bộ Tiêu đề chính',
      },
      subtitleText: {
        type: 'text',
        label: 'Phụ đề cây thông (để trống = theo Phụ đề chung)',
        maxLength: 90,
        placeholder: 'Để trống để đồng bộ Phụ đề chung',
      },
      treeHeight: { type: 'number', label: 'Chiều cao cây thông', min: 2.2, max: 5.0, step: 0.1, unit: 'm' },
      asciiCharset: {
        type: 'select',
        label: 'Bộ ký tự ASCII',
        options: [
          { label: 'Cổ điển (* # + ~ . @)', value: 'classic' },
          { label: 'Mã lập trình (0 1 { } < >)', value: 'code' },
          { label: 'Lễ hội (✦ ❄ ★ ♥ *)', value: 'festive' },
        ],
      },
      autoRotate: { type: 'toggle', label: 'Tự động xoay cây thông' },

    },
  },
  card21: {
    type: 'group',
    label: 'Chi tiết Card 21 — Bưu Thiếp Ông Già Noel',
    collapsed: true,
    controls: {
      recipientName: { type: 'text', label: 'Người nhận riêng (để trống = đồng bộ)', maxLength: 40, placeholder: 'Để trống để đồng bộ chung' },
      senderName: { type: 'text', label: 'Người gửi riêng (để trống = đồng bộ)', maxLength: 40, placeholder: 'Để trống để đồng bộ chung' },
      greetingTitle: { type: 'text', label: 'Lời chào đầu thư (để trống = đồng bộ)', maxLength: 60, placeholder: 'Để trống để đồng bộ chung' },
      letterMessage: { type: 'text', label: 'Nội dung thư riêng (để trống = đồng bộ)', maxLength: 700, placeholder: 'Để trống để đồng bộ chung' },
      holdHintText: { type: 'text', label: 'Gợi ý mở dấu bưu điện (để trống = đồng bộ)', maxLength: 70, placeholder: 'Để trống để đồng bộ chung' },
      revealSpeed: { type: 'number', label: 'Tốc độ chạy chữ', min: 8, max: 55, step: 1, unit: 'ch/s' },
      autoStartOpened: { type: 'toggle', label: 'Mở sẵn bưu thiếp' },
    },
  },
  card25: {
    type: 'group',
    label: 'Chi tiết Card 25 — Vũ Trụ Tuyết & Ảnh Kỷ Niệm',
    collapsed: true,
    controls: {
      wishesText: { type: 'text', label: 'Lời chúc riêng (ngăn cách |, để trống = đồng bộ)', maxLength: 1200, placeholder: 'Để trống để đồng bộ chung' },
      photoScale: { type: 'number', label: 'Cỡ khung ảnh 3D', min: 0.4, max: 1.6, step: 0.05 },
      driftSpeed: { type: 'number', label: 'Tốc độ ảnh & chữ bay lên', min: 0.0, max: 1.5, step: 0.05 },
      showVillageProps: { type: 'toggle', label: 'Hiện ngôi làng & rừng thông tuyết' },
    },
  },
};
