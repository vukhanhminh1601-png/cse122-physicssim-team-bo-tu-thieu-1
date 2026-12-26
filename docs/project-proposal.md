# Đề xuất Dự án: PhysicsSim — Hệ thống Hỗ trợ Giảng dạy & Học tập Vật lý Đại cương (BTL-04 CSE122)

## 1. Bối cảnh & Bài toán (P1 – P4)
- **P1:** Sinh viên khó hình dung các hiện tượng Vật lý (ném xiên, chu trình nhiệt, dòng electron, từ trường Solenoid, lực Lorentz, khúc xạ ánh sáng) khi chỉ học qua công thức tĩnh.
- **P2:** Kỹ năng vẽ biểu đồ lực tự do (Free-Body Diagram) và xác định phương chiều các vector lực thường sai khi giải bài toán Định luật Newton.
- **P3:** Thiết bị thí nghiệm vật lý thực tế hạn chế về số lượng và thời gian, sinh viên thiếu môi trường đo đạc trực quan.
- **P4:** Bài tập, bài nộp và tiến độ theo từng chương rời rạc; giảng viên khó chấm, nhận xét và phát hiện sớm sinh viên yếu.

## 2. Mục tiêu Sản phẩm (O1 – O6)
- **O1:** Xây dựng ứng dụng Web Frontend hoàn chỉnh với hành trình rõ ràng cho 4 vai trò: **Khách, Sinh viên, Giảng viên, Quản trị viên**.
- **O2:** Đủ toàn bộ 15 màn hình nghiệp vụ bắt buộc và 8 màn hình dùng chung/bổ trợ (tổng **23 màn hình**).
- **O3:** Thực hiện CRUD đầy đủ qua lớp `js/api.js` (JSON Server + tự động fallback `localStorage` từ `db.json`).
- **O4:** Bao phủ đầy đủ **6 chương Vật lý đại cương (Cơ – Nhiệt – Điện – Từ – Quang – Sóng)**, mỗi chương gồm **5 ví dụ & mô hình 3D WebGL (30 thí nghiệm)** dựng hoàn toàn bằng Procedural Geometry Three.js.
- **O5:** Đạt cả 4 phương pháp truyền đạt kiến thức trực quan (Mục 11):
  1. Phòng thí nghiệm 3D thời gian thực + Data Logger (`simulation.html`).
  2. Bài tập kéo-thả vẽ Biểu đồ lực FBD tương tác & chấm điểm tự động (`practice.html`).
  3. Trình minh họa từng bước Tiến/Lùi nhúng trực tiếp trong bài học (`lesson-view.html`).
  4. Thẻ ghi nhớ lật 3D CSS (Flashcards) & Trắc nghiệm nhanh (`practice.html`).

## 3. Công nghệ sử dụng
- **Frontend thuần:** HTML5 ngữ nghĩa, CSS3 (Design tokens, Dark/Light mode, Responsive 3 breakpoints), JavaScript ES6+ Modules.
- **Đồ họa 3D & 2D:** Three.js qua CDN (`importmap`) + `OrbitControls` và HTML5 Canvas 2D.
- **Mock API:** `db.json` tương thích `json-server` kèm `localStorage` fallback.
