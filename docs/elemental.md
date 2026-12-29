# Lạc Vân Tông · Hiệu ứng pháp thuật

[Đến Đại Tấn](https://huando200666.github.io/lac-van-tong-3d/?vung=dai-tan) · [Đến Thiên Vân](https://huando200666.github.io/lac-van-tong-3d/?vung=thien-van)

Đứng ở chỗ thoáng, hướng mặt về phía khoảng sân trống và nhấn **R**. Trong 12 giây, 72 thanh kiếm tụ thành vòng tròn, bay lên thành trận trên cao rồi cùng hạ xuống với thiên kiếm. Ở giữa hai giai đoạn, phù văn phía trước mờ đi để lộ đường bay của kiếm. Hai đợt xung kích lan ra khi kiếm chạm đất.

![Vòng kiếm khi khai trận ở Thiên Vân](elemental/khai-tran.jpg)

![Thiên kiếm giáng xuống Đại Tấn](elemental/thien-kiem.jpg)

## Thử từng chiêu

| Phím | Pháp thuật | Chi tiết mới |
|---|---|---|
| 2 | Vạn Kiếm Quy Tông | Mỗi đợt kiếm có đuôi sáng uốn cong theo quỹ đạo và dấu ấn ở đích |
| 3 | Tử Tiêu Thần Lôi | Hai tầng lôi trận, lõi điện tím, dải xoắn nối trời với mặt đất |
| 4 | Xích Diệm Lưu Tinh | Đuôi lửa cuộn quanh thiên thạch, cột lửa và mặt đất nứt đỏ ở mức Trung bình và Cao |
| 5 | Huyền Băng Quyết | Ấn sáu cánh, vân lạnh chạy trong tinh thể và viền băng tán sắc |
| 6 | Kim Liên Hộ Thể | Màng sáng ôm đài sen, gợn sóng và phù văn trên đỉnh kết giới |
| 7 | Thanh Mộc Hồi Xuân | Ấn thảo mộc xoay dưới chân, hạt sáng men theo các luồng sinh khí |
| X | Phong Lôi Sí | Từng dải khí bám vào đầu cánh, kéo dài khi tăng tốc |
| Z | Dịch chuyển | Hai cửa không gian nối bằng vệt xanh khi đang bay |
| Space | Hạ cánh | Nhấn khi đang bay để đáp xuống, mở vòng sóng và cột linh quang |
| J | Chém | Hai vệt cong phủ theo lưỡi kiếm khí, đốm sáng ở đỉnh cung |
| R | Đại Canh Kiếm Trận | Phù văn nhiều tầng, trụ sáng, thiên kiếm và hai đợt xung kích |

![Tử Tiêu Thần Lôi](elemental/than-loi.jpg)

![Xích Diệm Lưu Tinh](elemental/luu-tinh.jpg)

![Huyền Băng Quyết](elemental/huyen-bang.jpg)

![Thanh Mộc Hồi Xuân](elemental/hoi-xuan.jpg)

Ảnh lấy trực tiếp từ khung hình WebGL của game ở mức Cao, ẩn giao diện. Chọn **FPS → Hiệu ứng** để đổi riêng mức Thấp, Trung bình hoặc Cao. Trên thiết bị yếu, mức Thấp giảm số dải sáng, bớt chi tiết mặt đất và giữ lại dấu ấn điểm trúng.

## Cách tích hợp

Các shader được chuyển từ [Elemental Sandbox](https://github.com/achrefelouafi/LinearAbiltyCastingExtendedThreeJS/tree/8c377c886ac2c68b26bc65c8f3507905818b974a) theo [giấy phép MIT](../Assets/SOURCES.md#hiệu-ứng-elemental-sandbox). Game vẽ trực tiếp vào cảnh WebGL 2 đang chơi. Phím bấm, sát thương, tầm tác dụng, điểm nhận tu vi và thời gian hồi chiêu do hệ thống cũ quyết định.

- [Vật liệu GLSL](../Assets/Shaders/Elemental/materials.js) tạo hình phù văn, luồng sáng, vân đá, cột sáng và xung kích.
- [Bộ dựng hiệu ứng](../Assets/Shaders/Elemental/pass.js) tái sử dụng một bộ đệm cho các lần thi triển. Mỗi loại vật liệu đang hiện cần một lần gọi vẽ. Khi không có hiệu ứng, lớp này không gọi vẽ.
- [Chuyển động từng chiêu](../Assets/Shaders/Elemental/casts.js) nhận tọa độ nhân vật, điểm đích và thời gian từ [VFX](../vfx.js). Đồng hồ của game điều khiển toàn bộ chuyển động, kể cả khi tạm dừng.

## Kiểm thử

[Kiểm tra bổ sung](../tests/elemental.mjs) gửi 11 phím ở ba mức hiệu ứng và đối chiếu bộ đệm màu ngay trước và sau lượt vẽ mới. Cả 33 tổ hợp có thay đổi hình ảnh qua thời gian. Sau khi tắt cánh hoặc kết thúc chiêu, số hiệu ứng của lượt vẽ mới trở về 0. Bài thử sáu phép đồng thời ở khung dọc 390 × 844 ghi nhận 96 đối tượng trong 10 lần gọi vẽ bổ sung, không có lỗi WebGL hay đối tượng vượt dung lượng bộ đệm.

Để chạy lại với Playwright Core và Chromium, phục vụ thư mục game qua HTTP rồi chạy lệnh sau với đường dẫn Chromium trên máy.

```sh
node tests/elemental.mjs http://127.0.0.1:8000/ /usr/bin/chromium
```

Kết quả trên kiểm tra hình ảnh và hành vi bằng Chromium với SwiftShader. FPS trên điện thoại thật còn phụ thuộc vào GPU và độ phân giải.
