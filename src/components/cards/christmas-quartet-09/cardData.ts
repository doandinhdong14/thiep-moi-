/**
 * ============================================================================
 * FILE DỮ LIỆU TRUNG TÂM CỦA THIỆP — CHỈNH 1 LẦN, ĐỒNG BỘ TOÀN BỘ 4 CARD!
 * ============================================================================
 * Bạn có thể sửa nhanh các trường chung ở trên để đồng bộ cả 4 Card,
 * hoặc mở mục chi tiết từng Card trong Studio để tùy chỉnh riêng từng màn.
 */

export type CardThemeId =
  | 'classic-holiday'
  | 'aurora-emerald'
  | 'warm-cocoa-gold'
  | 'frost-moonlight';

export interface CardDataInput {
  /** Tiêu đề chính đồng bộ toàn thiệp */
  headline: string;
  /** Dòng phụ đề đồng bộ các màn cây thông / kết thúc */
  subtitle: string;
  /** Tên người nhận (đồng bộ cho cây thông tên, bưu thiếp & trái tim chữ bay) */
  recipientName: string;
  /** Tên người gửi trên bưu thiếp */
  senderName: string;
  /** Lời chào đầu thư */
  greetingTitle: string;
  /** Nội dung bức thư dài */
  letterMessage: string;
  /** Gợi ý nhấn giữ con dấu để mở thư */
  holdHintText: string;
  /** Các câu chúc bay trong vũ trụ 3D (ngăn cách bằng dấu |) */
  floatingWishes: string;
  /** Danh sách ảnh kỷ niệm đồng bộ cho các Card có hỗ trợ ảnh */
  photos: string[];
  /** Bảng màu chủ đề chung cho cả 4 Card */
  theme: CardThemeId;
  /** Màu nhấn chủ đạo */
  accentColor: string;
  /** Màu hào quang ánh sáng */
  glowColor: string;
  /** Bật/tắt tuyết rơi đồng bộ */
  snowEnabled: boolean;
  /** Bật/tắt âm thanh chuông mở thiệp */
  soundEnabled: boolean;
}

export const cardData: CardDataInput = {
  headline: 'MERRY CHRISTMAS',
  subtitle: 'A WINTER NIGHT, WRITTEN IN LIGHT',
  recipientName: 'MINH ANH',
  senderName: 'Santa Claus 🎅',
  greetingTitle: 'Gửi người thương mến,',
  letterMessage:
    '🎄 ❤️ Chúc bạn một mùa Giáng sinh an lành, luôn vui vẻ, hạnh phúc và được yêu thương thật nhiều. Mong mọi điều dịu dàng nhất sẽ đến với bạn trong đêm Noel ấm áp này. Merry Christmas! 🎁 ✨',
  holdHintText: 'Giữ vào con dấu để mở thư',
  floatingWishes: 'Giáng sinh vui vẻ | Giáng sinh an lành | Yêu thương mùa Giáng sinh | Merry Christmas',
  photos: [],
  theme: 'classic-holiday',
  accentColor: '#ff2e4c',
  glowColor: '#4cc9ff',
  snowEnabled: true,
  soundEnabled: true,
};
