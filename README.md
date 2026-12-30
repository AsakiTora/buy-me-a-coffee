# Đảo Tinh Thể • AsakiTora

Đưa toàn bộ thư mục lên hosting tĩnh HTTPS với index.html ở thư mục gốc. Chạy thử bằng máy chủ HTTP cục bộ để tải hai file OGG. Bản Donate.html độc lập có thể mở trực tiếp trên Chrome hoặc Edge.

- app.js chứa bốn mã gốc từ ảnh, thông tin người nhận và hàm tạo VietQR. Xóa hết số trong ô Số tiền để dùng nguyên mã gốc. QR được tạo trên máy, không gửi dữ liệu ngân hàng đến ICQR. Không có hệ thống theo dõi hay xác nhận giao dịch.
- Cây VietQR được vẽ tại chỗ từ dữ liệu chuyển khoản. Chạm vào cây để xem mã phẳng hoặc tải PNG. Trang không mở website khác.
- Nhạc Shore dùng bgm_shore_bed.ogg và bgm_shore_lead.ogg của ASA Horizon, nhánh canhpd, Assets/_AsakiTora/WorldAudio/Clips. Bấm nút nhạc để phát. Kiểm tra quyền phát hành tài nguyên riêng trước khi công khai.
- water.js điều khiển hiệu ứng. style.css chứa giao diện. Thư viện qrcode, Lucide, Be Vietnam Pro và Lora có giấy phép kèm theo.

Cây 3D dùng Three.js đóng gói trong crystal.js. Mỗi ô tối của VietQR tương ứng với một khối lá. Không tải từ CDN.
Chọn Khám phá cây VietQR 3D, sau đó chạm vào cây hoặc dùng phím Space khi cây có tiêu điểm. Các nút Xuân, Hạ, Thu và Đông đổi cây và màu mã. Mã QR tiêu chuẩn và file PNG tải xuống luôn dùng bản đen trắng. Hiệu ứng đầy đủ cần WebGL 2. Khi thiếu WebGL, trang dùng canvas đơn giản hơn.
Để sửa cây, chỉnh crystal-source.js rồi chạy npx esbuild crystal-source.js --bundle --minify --outfile=crystal.js trong môi trường đã cài three và esbuild.


wind.js dựng buồm và cụm lá bằng Three.js, có phương án Canvas khi thiếu WebGL 2. Tệp này được đóng gói cùng crystal-source.js. water.js điều khiển sao băng, đom đóm, thác, ánh sáng và nhịp gió chung. Dùng nút góc phải để tạm dừng. Nền tự nghỉ khi hộp thanh toán mở hoặc khi chuyển tab.
atmosphere.js vẽ trăng khuyết, mây và các lớp sóng trên mặt nước. Vùng chuyển động dùng cùng hệ tọa độ với ảnh nền.
details.js điều khiển cờ trên tàu, đèn treo, hoa cỏ và ánh lửa dọc bậc đá. Các hiệu ứng dùng chung nhịp gió và nút tạm dừng của nền.

Pha lê và bốn đèn treo dùng chung đồng hồ với cờ, hoa và mặt nước. Khi cập nhật mã hiệu ứng, thay tham số phiên bản trong index.html để trình duyệt tải lại các tệp liên quan.

harbor.png là nền bến tàu. island.png cung cấp chất liệu thân tàu. wind.js dựng tàu, cột và buồm trong cùng hệ tọa độ. water.js tính gió, độ cao mặt nước ở mũi và đuôi, góc nghiêng và các vệt phản chiếu từ vị trí đèn trong details.js. Đổi phiên bản CSS và JS cùng lúc khi triển khai.
