/**
 * ============================================================================
 * FILE DỮ LIỆU TRUNG TÂM CỦA THIỆP CARD 70 — CHỈNH 1 LẦN, ĐỒNG BỘ TOÀN BỘ!
 * ============================================================================
 * Khi copy folder `birthday-card-70` sang dự án React khác, bạn chỉ cần sửa
 * file này (hoặc truyền prop `config` cho `<GreetingCard />`).
 */

export type CardThemeId =
  | 'blush-ruby-classic'
  | 'sweet-strawberry-milk'
  | 'peach-champagne-warm'
  | 'lavender-rose-dream';

export interface CardDataInput {
  /** Tiêu đề viết tay mở đầu phía trên khối ảnh 3D */
  introTitle: string;
  /** Chữ nổi dòng 1 phía trên bánh kem */
  cakeHeadlineTop: string;
  /** Chữ nổi dòng 2 phía trên bánh kem */
  cakeHeadlineBottom: string;
  /** Gợi ý chạm khối ảnh 3D ở màn mở đầu */
  cubeHintText: string;
  /** Nhãn nút thổi nến */
  blowButtonText: string;
  /** Hướng dẫn vuốt cắt bánh */
  cutPromptText: string;
  /** Tiêu đề trong bức thư giấy xé viền */
  letterTitle: string;
  /** Nội dung lời chúc gõ chữ trong lá thư */
  letterMessage: string;
  /** Nhãn nút xem lại ở màn kết */
  replayButtonText: string;
  /**
   * Danh sách URL ảnh kỷ niệm (hiển thị trên khối 3D, bánh kem, nến, lá thư & Polaroid).
   * Để trống `[]` sẽ dùng bộ 5 ảnh minh họa mặc định đóng gói sẵn trong `assets/`.
   */
  photos: string[];
  /** Chủ đề bảng màu đồng bộ */
  theme: CardThemeId;
  /** Tốc độ gõ chữ trong thư (ký tự/giây) */
  typingSpeed: number;
  /** Tốc độ xoay khối ảnh 3D */
  cubeSpinSpeed: number;
  /** Tốc độ xoay bánh kem 3D */
  cakeSpinSpeed: number;
  /** Tự động hé mở khối ảnh theo nhịp */
  cubeAutoPeek: boolean;
  /** Số nhát vuốt để cắt bánh */
  cutsRequired: number;
  /** Hiển thị dây cờ tam giác & sticker trang trí */
  showDecorStickers: boolean;
  /** Hiển thị mũ tiệc kim tuyến trên chữ Happy */
  showPartyHat: boolean;
  /** Mật độ pháo tim sao bung nổ */
  confettiIntensity: number;
  /** Tốc độ đường hầm ảnh Polaroid 3D */
  polaroidTunnelSpeed: number;
  /** Hiển thị thanh chuyển màn nhanh ở cạnh dưới */
  showStageNavigation: boolean;
}

export const cardData: CardDataInput = {
  introTitle: 'Happy birthday bé iu',
  cakeHeadlineTop: 'Happy',
  cakeHeadlineBottom: 'Birthday',
  cubeHintText: 'Chạm khối ảnh để mở • Kéo để xoay',
  blowButtonText: 'Thổi nến',
  cutPromptText: 'Vuốt xuyên qua bánh 3 nhát để cắt',
  letterTitle: 'Happy birthday',
  letterMessage:
    'Em yêu của anh. Em là một cô gái rất đặc biệt. Anh luôn thầm cảm ơn vì em đã đến trong cuộc đời anh! Anh luôn muốn em có tất cả mọi điều tốt đẹp nhất trên thế giới này. Chúc em tuổi mới thật rạng rỡ, bình an và mãi hạnh phúc bên anh nhé!',
  replayButtonText: 'Xem lại từ đầu',
  photos: [],
  theme: 'blush-ruby-classic',
  typingSpeed: 24,
  cubeSpinSpeed: 0.55,
  cakeSpinSpeed: 0.34,
  cubeAutoPeek: false,
  cutsRequired: 3,
  showDecorStickers: true,
  showPartyHat: true,
  confettiIntensity: 1.0,
  polaroidTunnelSpeed: 1.0,
  showStageNavigation: true,
};
