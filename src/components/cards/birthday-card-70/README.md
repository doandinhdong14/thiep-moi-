# Thiệp Sinh Nhật: Khối Ảnh 3D & Bánh Kem (`birthday-card-70`)

Đóng gói gọn **toàn bộ trải nghiệm Card 70** vào **1 folder duy nhất** — copy nguyên thư mục `birthday-card-70/` sang bất kỳ dự án React + Three.js nào là chạy ngay, không phụ thuộc hệ thống host/SDK bên ngoài, tối ưu **responsive trên cả điện thoại và máy tính**.

## Trải nghiệm trong Thiệp
1. **Khối ảnh đôi 3D**: Xoay khối lập phương ảnh lồng nhau, rê/chạm để bung vỏ và chạm vào khối ảnh để mở thiệp.
2. **Bánh kem 2 tầng phủ ảnh & Thổi nến**: Chữ nổi Happy Birthday kèm mũ tiệc kim tuyến, bấm **"Thổi nến"** để thổi tắt ngọn lửa cùng làn gió & khói nhẹ.
3. **Vuốt cắt bánh 3D**: Vuốt/kéo 3 nhát xuyên qua bánh (hỗ trợ cả cảm ứng điện thoại & chuột máy tính) để tách bánh thành 8 lát 3D lộ nhân kem.
4. **Thư giấy xé viền gõ chữ**: Hiệu ứng kéo rèm, thư giấy xé viền cuộn mượt trên mọi kích thước màn hình điện thoại kèm bộ ảnh kỷ niệm bấm chuyển.
5. **Pháo tim sao & Đường hầm Polaroid 3D**: Bung pháo sticker và dòng ảnh Polaroid bay 3D tự điều chỉnh theo tỷ lệ màn hình dọc/ngang.

## 1. Cài đặt thư viện ở Project đích
```bash
npm install react react-dom three @react-three/fiber @react-three/drei lucide-react
```

## 2. Chỉnh nội dung & ảnh 1 lần duy nhất
Mở file `cardData.ts` trong thư mục này và sửa chữ, lời chúc, `photos`, hoặc `theme`.

## 3. Nhúng vào component React (Responsive full màn hình điện thoại & desktop)
```tsx
import BirthdayCard70 from './birthday-card-70';

export function App() {
  return (
    <div style={{ width: '100vw', height: '100dvh' }}>
      <BirthdayCard70 />
    </div>
  );
}
```

Hoặc truyền trực tiếp prop `config`:
```tsx
<BirthdayCard70
  config={{
    introTitle: 'Happy birthday Minh Anh',
    cakeHeadlineTop: 'Happy',
    cakeHeadlineBottom: 'Birthday',
    letterTitle: 'Gửi Minh Anh,',
    letterMessage: 'Chúc em tuổi mới thật rạng rỡ và bình an!',
    photos: ['/img/1.jpg', '/img/2.jpg', '/img/3.jpg'],
    theme: 'sweet-strawberry-milk',
  }}
/>
```
