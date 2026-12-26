# Báo Cáo Sử Dụng Công Cụ AI (AI Usage Disclosure — Mục 14 & 21)

## 1. Công cụ AI đã sử dụng
- Trợ lý lập trình AI hỗ trợ thiết kế cấu trúc module ES6+, phác thảo hình học Three.js Procedural và sinh dữ liệu mẫu `db.json`.

## 2. Các nhóm Prompt chính đã sử dụng
1. **Thiết kế kiến trúc & CSS Tokens:** Xây dựng `css/style.css` và `css/responsive.css` hỗ trợ Dark/Light mode với 3 breakpoints không dùng bundler.
2. **Dựng mô phỏng 3D Procedural Three.js:** Viết các module `sim-projectile-3d.js`, `sim-fbd-3d.js`, `sim-thermo-3d.js`, `sim-circuit-3d.js`, `sim-magnetism-3d.js`, `sim-optics-3d.js`, `sim-waves-3d.js` trực tiếp từ công thức vật lý.
3. **Dựng công cụ sư phạm tương tác (Mục 11):** Tạo `fbd-interactive.js` (kéo vẽ vector lực & chấm điểm sai số góc) và `step-visualizer.js` (minh họa tiến/lùi từng bước).
4. **Dữ liệu Mock API (`db.json`):** Sinh bộ 6 chương (Cơ – Nhiệt – Điện – Từ – Quang – Sóng), 30 ví dụ mô phỏng, 24 flashcards, 24 câu hỏi và bảng chấm bài.

## 3. Lỗi đã phát hiện & Phần nhóm tự chỉnh sửa / kiểm chứng
- **Lỗi hướng vector trọng lực trong thí nghiệm Ném xiên:** Bản nháp ban đầu dùng màu đỏ/hồng cho thành phần vận tốc đứng $v_y$ khiến mũi tên đỏ hướng lên ở nửa đầu quỹ đạo (dễ nhầm với trọng lực). Nhóm đã sửa lại bằng cách tách riêng **`arrowG` màu đỏ cố định hướng `(0, -1, 0)`** luôn chỉ xuống dưới tỷ lệ với $g$, và đổi $v_y$ sang màu xanh lá.
- **Mở rộng đủ 6 chương theo ngữ cảnh Mục 03:** Đã bổ sung thêm 3 động cơ 3D độc lập (`sim-thermo-3d.js`, `sim-magnetism-3d.js`, `sim-waves-3d.js`) để mỗi chương đều có đủ 5 ví dụ tương tác thay vì dùng chung mô hình.
- **Bổ sung luồng nghiệp vụ Giảng viên & Mục 11:** Tự rà soát theo bảng kiểm kê trên hệ thống CSE122 để bổ sung chấm điểm/nhận xét ở `assignment-manager.html`, cảnh báo SV yếu ở `class-stats.html`, lọc học kỳ/Syllabus ở `courses.html`, bài tập vẽ FBD ở `practice.html` và minh họa từng bước ở `lesson-view.html`.

## 4. Tính năng Mock vs Thật
- **Chạy thật trên trình duyệt (Client-side):** Toàn bộ tính toán vật lý 3D/2D, render WebGL Three.js, chấm điểm tự động FBD/Quiz/Exam, lọc/tìm kiếm, validation form và xuất CSV.
- **Mock API (`db.json` + `localStorage`):** Lưu trữ người dùng, khóa học, bài nộp, điểm số, thông báo và gửi mã OTP giả lập trong `forgot-password.html`.
