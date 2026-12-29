# Sơn Hà · Báo cáo nâng cấp hình ảnh

[Chơi ngay](https://huando200666.github.io/lac-van-tong-3d/) · [Xưởng kiếm tu](https://huando200666.github.io/lac-van-tong-3d/?xuong) · [Thử Kỳ Lân ở Mộ Lan](https://huando200666.github.io/lac-van-tong-3d/?vung=mo-lan&linh=ky-lan) · [Thử Tiên Hạc ở Thiên Vân](https://huando200666.github.io/lac-van-tong-3d/?vung=thien-van&linh=tien-hac)

![Lạc Vân Tông trên biển mây](son-ha.jpg)

Ảnh trong báo cáo chụp trực tiếp từ cảnh WebGL ở mức Cao với giao diện ẩn. Các góc máy được đặt để tiện đối chiếu cảnh quan. Bộ dựng hình dùng WebGL 2 và JavaScript do dự án phát triển. Mô hình, chất liệu và chuyển động vẫn mang phong cách cách điệu.

## Cách trải nghiệm

Bấm **nút hiện tên mức đồ họa và FPS**, sau đó chọn **Linh thú**. Tùy chọn **Tự nhiên** giữ các loài tại nơi chúng sinh sống. Chọn một trong sáu loài để gọi bạn đồng hành. Khi chơi lại trên cùng trình duyệt, game nhớ lựa chọn này. Tham số `?linh=` có thể đặt trước lựa chọn cho lần mở trang. Linh thú đi cùng chỉ làm bạn đồng hành. Thanh Long tiếp tục tuần tra quanh tông môn.

- **F** chuyển nhanh Thấp, Trung bình, Cao và Ultra. **T** đổi ánh sáng. Mục **Thời tiết** có Tự động và bảy trạng thái.
- **F2** mở Đại thế giới. Chọn điểm, bấm **Dẫn đường**, dùng **O** xoay về hướng đi. Hành trình tới Loạn Tinh Hải vẫn phải vượt biển.
- **Space** cất hoặc hạ cánh. **X** mở Phong Lôi Sí, giữ **Shift** tăng tốc, **Z** dịch chuyển. **B** bật góc nhìn chân dung.
- **2–7** dùng sáu pháp thuật. **J** chém kiếm, **R** thi triển Đại Canh Kiếm Trận. **K** đả tọa.

![Vân Đài và đàn Tiên Hạc](van-dai.jpg)

## Phân bố và chuyển động

| Vùng | Điểm có thể quan sát |
|---|---|
| Lạc Vân Tông và Thiên Nam | Thanh Long mang dải sáng chuyển động theo sống lưng, Tiên Hạc lượn quanh Vân Đài, lá và cánh hoa theo gió, sen ở hồ, Linh Hồ gần Thanh Khê |
| Mộ Lan | Đàn ngựa trên thảo nguyên, Bạch Hổ gần thánh điện, hoa dại, cỏ và cờ thêu |
| Đại Tấn | Kỳ Lân bên hoàng cung, bóng cây, sen, liễu ven kênh, ánh sáng trên mái và cửa |
| Thiên Vân và Linh Thú Sơn Mạch | Thác đổ, hồ sen, dây leo, sương, tinh thể, Kỳ Lân và Bạch Hổ |
| Loạn Tinh Hải | Huyền Vũ ở vùng nước ngoài cảng, phản xạ bầu trời, lớp bọt biển thay đổi theo gió |
| Hư Thiên Điện | Chu Tước, cột sáng chuyển động và phản chiếu trên các chi tiết kim loại |

![Linh Hồ ở trại Mộ Lan](linh-ho.jpg)

![Huyền Vũ tại Loạn Tinh Hải](huyen-vu.jpg)

![Chu Tước ở Hư Thiên Điện](chu-tuoc.jpg)

![Thác nước Thiên Vân](thac-thien-van.jpg)

![Toàn cảnh hoàng cung Đại Tấn](hoang-cung.jpg)

## Hệ thống dựng hình

| Thành phần | Triển khai |
|---|---|
| [SkyVault](../Assets/Core/vault.js) | Dùng chung yêu cầu đang tải, GLB/glTF 2.0 nội bộ, dữ liệu animation theo kênh, Meshopt, KTX2, HDRI. Worker riêng giải mã texture. Trình duyệt có thể dùng bộ nhớ đệm HTTP |
| [Vật liệu](../Assets/Shaders/silk-road.js) | Albedo, pháp tuyến, độ nhám, GGX, ánh sáng môi trường, chiếu texture theo ba trục cho đá ở cảnh chi tiết. Nước có Fresnel, sương tăng theo khoảng cách |
| [Hậu kỳ](../Assets/Shaders/cinema.js) | Lọc cạnh, bloom, làm dịu vùng sáng theo đường cong ACES trên ảnh màu. Mức Cao và Ultra thêm ước lượng che sáng từ độ sâu và tia nắng. Ultra hỗ trợ mờ theo tiêu cự khi quay phim hoặc xem chân dung |
| [Địa hình](../Assets/Materials/east.js) | Ô lưới 160 m, lấy mẫu độ cao cách 8 m, hai mức chỉ số, giữ cạnh nối, nạp đón hướng bay, tái sử dụng VAO và bộ đệm. Phần cảnh đông được giải phóng sau 38 giây ở phía tây |
| [Thiên Nam](../Assets/Core/sector-cache.js) | Gộp vùng chỉ số đang thấy trong bộ nhớ GPU, dùng lại khi góc máy không đổi. Mức Thấp có chương trình tô bóng gọn riêng cho cả hai miền |
| [Nhân vật](../kiem-tu.js) | Giữ rig, chuyển động theo trạng thái, khớp vải, tóc, kiếm và dữ liệu người chơi. Bổ sung thủ thế, nghiêng khi đổi hướng, phản ứng khi va vật cản lúc tăng tốc hoặc bị phản lực từ hộ thể của thủ lĩnh. Không thêm sát thương |
| [Linh thú](../Assets/Creatures/kin.js) | Thân, chân, cổ, cánh và đuôi ghép bằng khớp cứng theo từng loài. Các bộ phận cùng loại dùng chung lượt vẽ. Chuyển động được tính trong game. Thủ lĩnh dạng sói cũng dùng rig mới |
| [Kỹ năng](../vfx.js) | Tận dụng lưới, vệt kiếm và hạt cũ. Thêm dấu va chạm trên mặt đất, vệt tàn, vòng hộ thể và méo không gian tại điểm phóng thích. Tọa độ điều chỉnh khi đổi gốc qua biển |
| [Khí hậu](../Assets/Regions/frontier.js) | Lịch riêng theo vùng, chuyển độ ẩm, mây và gió trong 5 giây khi chuyển thời tiết tự động. Mưa, giông, tuyết, trăng và lá rơi tác động lên cảnh theo từng mức |

## Tài sản

[Bảng kê từng lưới và gói dữ liệu](../Assets/catalog.json) · [Nguồn, tác giả và giấy phép](../Assets/SOURCES.md) · [Cách bố trí thế giới gốc](dai-the-gioi.md)

Bảng kê kiểm tra tên 139 lưới, gồm cả các phần khớp và biến thể LOD. 28 tệp dữ liệu gồm 7 gói GLB, 5 atlas KTX2, 1 bầu trời HDR, 4 tệp nhị phân của thế giới cũ và 11 biểu tượng. Dung lượng tải của mỗi gói được ghi riêng với dung lượng lưới đã giải nén. Kích thước atlas là kích thước toàn bộ ảnh ghép bốn ô.

| Mức | Atlas màu | Atlas pháp tuyến và độ nhám | Mặc định |
|---|---:|---:|---|
| Thấp | 1.024 | 1.024 | Tầm nhìn ngắn, ít cỏ và hạt, tắt hậu kỳ, ưu tiên màu nền |
| Trung bình | 2.048 | 2.048 | Lọc cạnh, bloom nhẹ, bóng đổ ở miền đông |
| Cao | 2.048 | 2.048 | HDRI, che sáng theo độ sâu, bóng mềm, phản chiếu |
| Ultra | 4.096 | 2.048 | Tầm nhìn xa hơn, mật độ chi tiết cao hơn, hiệu ứng tiêu cự |

Khi hạ cấu hình, hệ thống thu hồi texture thay thế và bầu trời HDR. Khi tắt hậu kỳ, hệ thống xóa bộ đệm màu và độ sâu riêng. Độ phân giải có thể giảm trong khi bay nếu tải cao.

## Giới hạn

Các mô hình mới do dự án tự dựng. Một số bề mặt vẫn dùng màu đỉnh và nhiễu thủ tục. Dự án chưa có bộ xương mới theo chuẩn Mixamo, mô phỏng vải hoàn chỉnh, bóng đổ nhiều tầng hay mây thể tích tính theo đường đi của tia sáng. Xưởng hỗ trợ nhập mẫu GLB theo rig của dự án. Các tệp từ Fab, Quixel, Sketchfab và Mixamo cần có tài sản cụ thể kèm quyền phân phối lại trước khi đưa vào kho công khai.

## Kiểm tra bản dựng

Đã chạy bằng Chromium trên hồ sơ mới. Bộ kiểm tra trong [tests](../tests/) chỉ điều khiển khung thời gian để có thể lặp lại thao tác.

- **Điều khiển**. Đã gửi 11 phím thật ở ba mức hiệu ứng. Kiểm tra hoạt ảnh, biến mất sau thi triển, hồi chiêu và 72 kiếm khi khai trận. Trong lần chạy riêng, đọc lại bộ đệm màu ở hai thời điểm trong chiêu và sau khi kết thúc cho từng phím. Cả 33 khung hình có màu và không báo lỗi WebGL.
- **Thế giới**. Kiểm tra đường nối, cầu, bậc thang, cửa thành, leo núi, nhiệm vụ, mua bán, bảo toàn số dư và tùy chọn khi tải lại. Đã mở bản đồ ở kích thước 390 × 844. Đã thử xuất GLB từ xưởng và nạp lại trong cùng phiên.
- **Tài nguyên**. Đã render cả 12 cảnh miền đông, Loạn Tinh Hải và Hư Thiên Điện. Đã duyệt 24 lần đổi cảnh kết hợp bốn mức chất lượng và bảy trạng thái trời. Đã kiểm tra chuyển động sáu loài đồng hành, thu hồi các ô địa hình và nạp lại. Khi chuyển từ Ultra về Thấp, HDRI và bộ đệm hậu kỳ được giải phóng.

## Hiệu năng trên máy kiểm thử

[Toàn bộ mẫu đo](son-ha-benchmark.json) · [Mã so sánh](../tests/pair.mjs) · [Bản gốc](https://github.com/huando200666/lac-van-tong-3d/commit/ffb1aef593216e4ab6703871dee08a453e6245e9) · [Bản được đo](https://github.com/huando200666/lac-van-tong-3d/commit/fd1830491ca52f68cc8f9c62040ba7ee127311c6)

Hai trang độc lập chạy trên cùng Chromium 158.0.8127.0, ANGLE và SwiftShader, mức Thấp. Khung trình duyệt 640 × 360, bộ đệm 480 × 270. Cùng điểm đặt camera, ba khung làm nóng, 12 mẫu cho mỗi phiên bản tại mỗi điểm. Thứ tự cũ và mới được đảo sau từng cặp. Mỗi lần đo gồm cập nhật, vẽ và đọc lại một pixel để chờ GPU hoàn thành. Bảng dùng thời gian trung vị, càng thấp càng tốt. Số tam giác lấy từ bộ đếm của renderer ở khung cuối.

| Điểm đo | Cũ (ms) | Sơn Hà (ms) | Thời gian thay đổi | Tam giác cũ | Tam giác mới |
|---|---:|---:|---:|---:|---:|
| Vân Đài | 2.225,90 | 1.287,40 | −42,2% | 584.760 | 534.136 |
| Mộ Lan | 92,45 | 94,20 | +1,9% | 127.261 | 117.981 |
| Đại Tấn | 112,25 | 89,55 | −20,2% | 193.229 | 181.561 |
| Thiên Vân | 202,00 | 106,35 | −47,4% | 266.559 | 221.915 |

Vân Đài vẫn tốn thời gian nhất. Ở Mộ Lan, chênh lệch 1,75 ms nhỏ so với dao động giữa các mẫu. Chưa có cơ sở kết luận cảnh này nhanh hơn. SwiftShader dựng hình bằng CPU. Các phép đo này chưa xác minh mục tiêu 60 FPS trên máy tính hoặc 30 FPS trên điện thoại thật.

## Chạy lại

Đặt Playwright Core và Chromium trong môi trường kiểm thử riêng. Phục vụ thư mục dự án qua HTTP. Tham số cuối trong mỗi lệnh là đường dẫn thực đến Chromium. Với phép so sánh, dùng hai cổng phục vụ riêng bản gốc và bản mới.

```sh
node tests/check.mjs http://127.0.0.1:8000/ /usr/bin/chromium
node tests/frames.mjs http://127.0.0.1:8000/ /usr/bin/chromium
node tests/pair.mjs http://127.0.0.1:8001/ http://127.0.0.1:8000/ /usr/bin/chromium
```

