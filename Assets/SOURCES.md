# Vật liệu và công cụ đóng gói Sơn Hà

Các tệp gốc dùng cho vật liệu tự nhiên và bầu trời được tải từ chính nhà phát hành, theo [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Tất cả nội dung cần cho game được phục vụ tại chỗ. Không gọi API hay CDN bên ngoài trong lúc chơi.

| Tác phẩm | Tác giả | Nguồn | Quyền sử dụng | Tệp sử dụng trong game |
|---|---|---|---|---|
| Rock Face | Greg Zaal, Dario Barresi | [Poly Haven](https://polyhaven.com/a/rock_face) | [CC0](https://polyhaven.com/license) | Phần trên phải của atlas |
| Brown Planks 03 | Rob Tuytel | [Poly Haven](https://polyhaven.com/a/brown_planks_03) | [CC0](https://polyhaven.com/license) | Phần dưới trái |
| Stone Brick Wall 001 | Dimitrios Savva, Rico Cilliers | [Poly Haven](https://polyhaven.com/a/stone_brick_wall_001) | [CC0](https://polyhaven.com/license) | Phần dưới phải |
| Ground 037 | ambientCG, Lennart Demes | [ambientCG](https://ambientcg.com/view?id=Ground037) | [CC0](https://docs.ambientcg.com/license/) | Phần trên trái |
| Kloofendal 48d Partly Cloudy (Pure Sky) | Greg Zaal, Jarod Guest | [Poly Haven](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) | [CC0](https://polyhaven.com/license) | HDRI/kloofendal.hdr |


| Thư viện đi kèm | Tác giả | Nguồn | Giấy phép |
|---|---|---|---|
| meshopt_decoder.js 0.24.0 | Arseny Kapoulkine | [meshoptimizer](https://github.com/zeux/meshoptimizer/tree/v0.24) | [MIT](Vendor/meshoptimizer-LICENSE.md) |
| basis_transcoder.js và .wasm | Binomial LLC và cộng tác viên | [Basis Universal](https://github.com/BinomialLLC/basis_universal) qua [three r180](https://github.com/mrdoob/three.js/tree/r180/examples/jsm/libs/basis) | [Apache 2.0](Vendor/Basis-LICENSE.txt), [thông báo three](Vendor/three-LICENSE.txt) |

Lưới bổ sung do dự án tự dựng. Không có tài sản của Fab, Quixel, Sketchfab hoặc Mixamo được đóng gói. Muốn đưa mô hình của các kho đó vào bản công khai cần tệp đã được cấp quyền và điều khoản cho phép phân phối trong dự án web mã nguồn mở.

Dùng ImageMagick 7 và BasisU 1.16.3 chạy `bash /duong/dan/tools/compile-tiles.sh` từ thư mục chứa Ground037_1K-JPG và ba bộ JPG 2K của Poly Haven. Dùng hậu tố `_Diffuse.jpg`, `_arm.jpg` và `_nor_gl.jpg` sau mã từng bộ Poly Haven. Bản đồ màu kết hợp albedo với kênh che sáng môi trường. Bản đồ vector chứa hai thành phần pháp tuyến và độ nhám tuyến tính.

Chạy `npm install --no-save meshoptimizer@0.24.0` trong một bản sao dùng để dựng tài sản. Sau đó chạy `node tools/forge.mjs` và `node tools/catalog.mjs`. Bộ đóng gói giải mã lại và so sánh từng khối dữ liệu với nguyên bản trước khi ghi tệp linh thú. Phiên bản chạy trên web không cần cài Node.
