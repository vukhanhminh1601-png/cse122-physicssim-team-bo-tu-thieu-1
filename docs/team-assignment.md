# Phân Công Nhóm 3 Sinh Viên & Quy Trình Làm Việc (Mục 15 – 18)

## 1. Phân công theo Vai trò & Trách nhiệm chéo

| Mã SV | Họ và tên | Mảng giao diện chính | Trách nhiệm chéo kỹ thuật |
| :--- | :--- | :--- | :--- |
| **SV1** | **Vũ Khánh Minh** *(Khách & Sinh viên)* | `index.html`, `courses.html`, `sim-library.html`, `lesson-view.html`, `simulation.html`, `practice.html`, `exam-taking.html`, `my-progress.html` | Hệ thống CSS Responsive (`responsive.css`), các module `sim-hero-3d.js`, `sim-projectile-3d.js`, `sim-fbd-3d.js`, `fbd-interactive.js` & `sim-charts.js` |
| **SV2** | **Lê Hoàng Phúc** *(Giảng viên & Dữ liệu)* | `lesson-editor.html`, `sim-editor.html`, `assignment-manager.html`, `class-stats.html`, `profile.html`, `notifications.html` | CSS phân hệ Giảng viên (`teacher.css`), lớp Mock API (`api.js`, `db.json`, `seed-db.js`), kiểm tra form (`validation.js`), `sim-thermo-3d.js`, `sim-circuit-3d.js`, `sim-magnetism-3d.js`, `sim-optics-3d.js`, `sim-waves-3d.js` |
| **SV3** | **Nguyễn Ngọc Mạnh** *(Quản trị & Tích hợp)* | `admin-users.html`, `admin-topics.html`, `admin-dashboard.html`, `login.html`, `register.html`, `forgot-password.html`, `settings.html`, `403.html`, `404.html` | Design Tokens (`style.css`), Navbar/Role Switcher/Route Guard (`main.js`), `step-visualizer.js`, `flashcards.js`, `physics-toolkit.js`, đồng bộ Figma & phát hành GitHub Pages |

## 2. Quy trình Git & Quy ước Commit
- **Nhánh chuẩn:** `main` (ổn định / triển khai GitHub Pages), `dev` (tích hợp), `feature/<ten-chuc-nang>` (từng thành viên phát triển).
- **Quy ước commit (Conventional Commits):**
  - `feat: ...` (thêm chức năng/màn hình mới)
  - `fix: ...` (sửa lỗi logic vật lý hoặc UI)
  - `style: ...` (chỉnh CSS/Responsive)
  - `docs: ...` (cập nhật README, tài liệu `docs/`, liên kết Figma)
  - *Lưu ý:* Không đặt commit chung chung như `update`, `done`, `final`.

## 3. Quy trình Quay Video OBS Minh chứng
1. Mở mockup Figma tương ứng (`https://www.figma.com/design/teBHt54kGjxHNUHiaULeYI?node-id=28-2`) và giới thiệu vị trí màn hình trong 5 Section.
2. Mở tệp HTML/CSS/JS trong VS Code, giải thích cấu trúc layout, DOM/JS và công thức vật lý (đặc biệt các hàm `sim-*.js`, `sim-charts.js`, `fbd-interactive.js`, `step-visualizer.js`, `poe-challenges.js`).
3. Thao tác trực tiếp trên trình duyệt + thực hiện một thay đổi nhỏ tại chỗ (ví dụ: chỉnh màu/nhãn/filter/tham số) và chạy lại kiểm chứng.
4. Commit thay đổi nhỏ để chứng minh (ví dụ commit mẫu `0499bdd: fix(charts): prevent y-axis label overlap with chart titles in sim-charts`) và lưu tên file đúng chuẩn `SVx-xx-screen-name.mp4`.
