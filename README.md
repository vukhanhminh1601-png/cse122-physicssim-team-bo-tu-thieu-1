# PhysicsSim — Hệ thống Hỗ trợ Giảng dạy & Học tập Vật lý Đại cương 3D (BTL-04 CSE122)

**PhysicsSim** là sản phẩm Web Frontend phục vụ giảng dạy và học tập môn **Vật lý đại cương** đủ **6 chương (Cơ – Nhiệt – Điện – Từ – Quang – Sóng)**, xây dựng hoàn toàn bằng **HTML5 ngữ nghĩa, CSS3 hiện đại, JavaScript ES6+ Modules thuần** và **Three.js qua CDN** (100% Procedural Geometry — không dùng React/Vue/bundler hay file `.glb/.gltf` ngoài).

---

## 1. Cấu trúc Thư mục Dự án

```text
PhysicsSim/
├── index.html                    # Trang chủ + Hero 3D (Nguyên tử Bohr / Con lắc Newton)
├── db.json                       # Dữ liệu mẫu (5 chương, 25 mô phỏng 3D, bài giảng, đề thi, thông báo)
├── README.md                     # Hướng dẫn chạy & tài khoản demo
├── docs/                         # Tài liệu kiểm kê & báo cáo BTL-04
│   ├── project-proposal.md       # Đề xuất dự án (P1-P4, O1-O6)
│   ├── screen-list.md            # Bảng kiểm kê 23 màn hình & tên Video OBS
│   ├── team-assignment.md        # Phân công 3 sinh viên & quy trình Git/OBS
│   └── ai-usage-report.md        # Khai báo sử dụng AI (Mục 14 & 21)
├── design/
│   └── figma-link.txt            # Liên kết bản thiết kế Figma / Canva
├── css/
│   ├── style.css                 # Design tokens, Light/Dark mode, components, 3D flashcards
│   └── responsive.css            # Responsive 3 breakpoints (Desktop / Tablet / Mobile)
├── js/
│   ├── main.js                   # Navbar động theo vai trò, Role Switcher, Theme, Route Guard
│   ├── api.js                    # CRUD wrapper (JSON Server + tự động fallback LocalStorage)
│   ├── validation.js             # Helper kiểm tra hợp lệ biểu mẫu
│   └── modules/
│       ├── sim-hero-3d.js        # Mô hình Nguyên tử Bohr 3D & Con lắc Newton 3D
│       ├── sim-projectile-3d.js  # Thí nghiệm 3D Ném xiên (có vector trọng lực g⃗ luôn hướng xuống)
│       ├── sim-fbd-3d.js         # Biểu đồ lực 3D trên mặt phẳng nghiêng (5 vector lực)
│       ├── sim-thermo-3d.js      # Nhiệt học 3D (Xi-lanh, Piston, 42 phân tử khí & Chu trình Carnot)
│       ├── sim-circuit-3d.js     # Mạch điện 3D (Electron, công tắc K, độ sáng đèn theo công suất P)
│       ├── sim-magnetism-3d.js   # Từ học 3D (Nam châm & 12 la bàn, Solenoid, Lực Lorentz)
│       ├── sim-optics-3d.js      # Quang học 3D (Lăng kính, định luật Snell, phản xạ toàn phần, tán sắc)
│       ├── sim-waves-3d.js       # Sóng 3D (Sóng ngang, Sóng dọc âm học, Sóng dừng, Giao thoa mặt nước)
│       ├── fbd-interactive.js    # Bài tập kéo-vẽ Biểu đồ lực FBD tương tác & chấm điểm tự động
│       ├── step-visualizer.js    # Minh họa từng bước Tiến/Lùi nhúng trong bài giảng
│       └── flashcards.js         # Thẻ ghi nhớ lật 3D CSS & Trắc nghiệm nhanh
└── pages/ (22 trang con + index.html = 23 màn hình)
    ├── login.html, register.html, forgot-password.html, profile.html, settings.html, notifications.html, 403.html, 404.html
    ├── courses.html, sim-library.html
    ├── lesson-view.html, simulation.html, practice.html, exam-taking.html, my-progress.html
    ├── lesson-editor.html, sim-editor.html, assignment-manager.html, class-stats.html
    └── admin-users.html, admin-topics.html, admin-dashboard.html
```

---

## 2. Hướng dẫn Chạy Dự án

Dự án sử dụng **ES6 Modules** (`type="module"`) và nạp `db.json` qua `fetch`, cần chạy qua một HTTP server tĩnh:

### Cách 1: VS Code Live Server (Khuyên dùng)
1. Mở thư mục `PhysicsSim` trong VS Code.
2. Nhấn chuột phải vào `index.html` → chọn **Open with Live Server**.

### Cách 2: Python HTTP Server
```bash
python -m http.server 8080
```
Mở trình duyệt tại `http://localhost:8080`.

### Cách 3: Kết nối JSON Server thật (tùy chọn)
```bash
npx json-server --watch db.json --port 3001
```
Nếu không chạy `json-server`, `js/api.js` tự động nạp `db.json` vào `localStorage` để mọi thao tác CRUD (thêm/sửa/lưu trữ/chấm điểm/nhận xét) hoạt động bình thường.

---

## 3. Tài khoản Demo & Bộ chuyển Vai trò nhanh

Mật khẩu chung cho các tài khoản mẫu: **`123456`** (hoặc dùng dropdown **Vai trò** trên Navbar):

| Vai trò | Họ và tên | Email | Mật khẩu |
| :--- | :--- | :--- | :--- |
| **Sinh viên** | Phạm Hoàng Nam | `sv.nam@physicssim.edu.vn` | `123456` |
| **Giảng viên** | TS. Trần Quốc An | `gv.an@physicssim.edu.vn` | `123456` |
| **Quản trị viên** | Nguyễn Minh Anh | `admin@physicssim.edu.vn` | `123456` |
