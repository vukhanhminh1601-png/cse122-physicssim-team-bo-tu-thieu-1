# Phân Công Nhóm 3 Sinh Viên & Quy Trình Làm Việc (Mục 15 – 18)

## 1. Phân công theo Vai trò & Trách nhiệm chéo

| Thành viên | Mảng giao diện chính | Trách nhiệm chéo kỹ thuật |
|---|---|---|
| **SV1** *(Khách & Sinh viên)* | `index.html`, `courses.html`, `sim-library.html`, `lesson-view.html`, `simulation.html`, `practice.html`, `exam-taking.html`, `my-progress.html` | Hệ thống CSS Responsive (`responsive.css`), các module mô phỏng 3D (`sim-hero-3d.js`, `sim-projectile-3d.js`, `sim-fbd-3d.js`) & `fbd-interactive.js` |
| **SV2** *(Giảng viên & Dữ liệu)* | `lesson-editor.html`, `sim-editor.html`, `assignment-manager.html`, `class-stats.html`, `profile.html`, `notifications.html` | Lớp Mock API (`api.js`, `db.json`), kiểm tra hợp lệ biểu mẫu (`validation.js`), mô phỏng Nhiệt/Điện/Từ/Quang & review PR |
| **SV3** *(Quản trị & Tích hợp)* | `admin-users.html`, `admin-topics.html`, `admin-dashboard.html`, `login.html`, `register.html`, `forgot-password.html`, `settings.html`, `403.html`, `404.html` | Design Tokens (`style.css`), Navbar/Role Switcher/Route Guard (`main.js`), tích hợp & phát hành GitHub Pages |

## 2. Quy trình Git & Quy ước Commit
- **Nhánh chuẩn:** `main` (ổn định), `dev` (tích hợp), `feature/<ten-chuc-nang>` (từng thành viên phát triển).
- **Quy ước commit (Conventional Commits):**
  - `feat: ...` (thêm chức năng/màn hình mới)
  - `fix: ...` (sửa lỗi logic vật lý hoặc UI)
  - `style: ...` (chỉnh CSS/Responsive)
  - `docs: ...` (cập nhật README, tài liệu `docs/`)
  - *Lưu ý:* Không đặt commit chung chung như `update`, `done`, `final`.

## 3. Quy trình Quay Video OBS Minh chứng
1. Mở mockup Figma/Canva tương ứng màn hình đang trình bày.
2. Mở tệp HTML/CSS/JS trong VS Code, giải thích cấu trúc layout, DOM/JS và công thức vật lý (đặc biệt các hàm `sim-*.js`, `fbd-interactive.js`, `step-visualizer.js`).
3. Thao tác trực tiếp trên trình duyệt + thực hiện một thay đổi nhỏ tại chỗ (sửa filter/style/tham số) và chạy lại kiểm chứng.
4. Lưu tên file đúng chuẩn `SVx-xx-screen-name.mp4`.
