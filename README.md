# PhysicsSim — Hệ thống Hỗ trợ Giảng dạy & Học tập Vật lý Đại cương 3D (BTL-04 CSE122)

**PhysicsSim** là nền tảng Web Frontend phục vụ giảng dạy và học tập môn **Vật lý đại cương** phủ trọn **6 chương (Cơ – Nhiệt – Điện – Từ – Quang – Sóng)** với **30 kịch bản thí nghiệm 3D tương tác**. Dự án được xây dựng hoàn toàn bằng **HTML5 ngữ nghĩa, CSS3 hiện đại, JavaScript ES6+ Modules thuần** và **Three.js qua CDN** (100% Procedural Geometry — không dùng framework React/Vue, không bundler và không tải file `.glb/.gltf` ngoài).

---

## 1. Liên kết Chính thức của Dự án

| Hạng mục | Liên kết |
| :--- | :--- |
| **Kho mã nguồn GitHub** (`main` & `dev`) | https://github.com/vukhanhminh1601-png/cse122-physicssim-team-bo-tu-thieu-1 |
| **Nhánh phát triển (`dev`)** | https://github.com/vukhanhminh1601-png/cse122-physicssim-team-bo-tu-thieu-1/tree/dev |
| **Trang Demo Live (GitHub Pages)** | https://vukhanhminh1601-png.github.io/cse122-physicssim-team-bo-tu-thieu-1/ |
| **Figma Design (23 Screens — 1 Page, Warm Editorial)** | https://www.figma.com/design/teBHt54kGjxHNUHiaULeYI?node-id=28-2 |
| **Figma Interactive Prototype (567 Connections)** | https://www.figma.com/proto/teBHt54kGjxHNUHiaULeYI?node-id=124-2&starting-point-node-id=124-2 |
| **Bảng công việc Trello (5 cột — Public)** | https://trello.com/b/HKcyvlbo/btl-04-physicssim-qu%E1%BA%A3n-l%C3%BD-d%E1%BB%B1-%C3%A1n-cse122 |

---

## 2. Tổng quan Tính năng Nổi bật

- **Đủ 4 vai trò & 23 màn hình:** Khách (`3`), Sinh viên (`5`), Giảng viên (`4`), Quản trị viên (`3`), Dùng chung (`8`) có Route Guard bảo vệ quyền (`403.html` / `404.html`).
- **6 chương × 5 ví dụ = 30 mô phỏng 3D WebGL thời gian thực:**
  - **Cơ học:** Ném xiên (tích phân số **RK4**, quỹ đạo bóng mờ chân không, ghim so sánh quỹ đạo, năng lượng $W_đ/W_t/W$ & $v_y(t)$) và Biểu đồ lực FBD mặt nghiêng (tách **ma sát nghỉ $\mu_s$ / ma sát trượt $\mu_k$**).
  - **Nhiệt học:** Xi-lanh 42 phân tử khí, chọn **N₂ ($i=5, \gamma=1.40$)** hoặc **He ($i=3, \gamma=1.67$)**, sửa chuẩn quá trình **Đoạn nhiệt ($TV^{\gamma-1}=\text{const}$)**, **Chu trình Carnot 4 kỳ tách biệt** và giản đồ $p–V$.
  - **Điện học:** Mạch kín **Nối tiếp / Song song**, **điện trở trong nguồn $r$**, đổi **4 vạch màu IEC 60062** trên thân điện trở 3D theo giá trị $R$, chuyển đổi chiều Electron / Quy ước.
  - **Từ học:** Nam châm thẳng + 12 kim la bàn, ống dây Solenoid (quy tắc nắm tay phải), hạt mang điện chịu lực Lorentz $\vec{F}_L = q(\vec{v}\times\vec{B})$ quỹ đạo tròn / xoắn ốc.
  - **Quang học:** Lăng kính khúc xạ theo định luật Snell, tán sắc ánh sáng trắng 7 màu (Cauchy), **truy vết tia thứ cấp phản xạ toàn phần (TIR)** và đồ thị góc lệch $D(i_1)$.
  - **Sóng:** Sóng ngang, sóng dọc âm học (miền nén/dãn), sóng dừng (đúng $\lambda = 2L/n$) và giao thoa mặt nước 3D có **đầu dò tương tác $M(x, z)$** đo trực tiếp $d_1, d_2, \Delta d$.
- **Công cụ Sư phạm & Trực quan hóa:**
  - Studio 3 cột với **4 tab tích hợp** (`Tổng quan` / `Sơ đồ 2D SVG` / `Số liệu` / `Toán học`), đồ thị 2D đồng bộ thời gian thực (`sim-charts.js`), công thức **KaTeX bất đồng bộ + thế số trực tiếp** *(ghi chú: `poe-challenges.js` và Data Logger từng tích hợp ở bản trước nhưng đã được gỡ khỏi `simulation.html` ở commit `4c6ed25` khi chuyển sang giao diện Studio 4 tab)*.
  - Điều khiển tốc độ **`0.25x / 0.5x / 1x / 2x`**, tiến từng bước **`+0.05s`**, **Chế độ Giảng đường (`Projector Mode`)**, **chụp ảnh PNG kèm số liệu**.
  - **Luyện tập:** Flashcards 3D CSS (lọc thẻ chưa thuộc), **6 bài kéo-vẽ FBD tương tác** (ẩn gợi ý, chẩn đoán lỗi hiểu nhầm, nhắc tỉ lệ độ dài), Trắc nghiệm & Kiểm tra hỗ trợ câu hỏi **tự nhập số + đơn vị (± sai số %)** gắn nút **🔬 Kiểm chứng bằng Lab 3D**.
  - **Giảng viên & Sổ tay toàn cục:** Modal tạo câu hỏi mới (`MCQ`/`Numeric`), bảng **Misconception Analytics** kèm link 3D, và **Sổ tay Vật lý nhanh (`📐`)** mở từ Navbar trên cả 23 trang.
- **Hệ thiết kế Warm Editorial Paper (`Be Vietnam Pro` / `Space Grotesk` / `IBM Plex Mono`):** Light Mode nền giấy ấm (`#f6f5f0`), Dark Mode Navy (`#0a111b`), chuyển sắc Sky → Indigo (`#0284c7 → #6366f1`) đồng bộ toàn bộ 23 trang.
- **Phòng Lab 3D Studio 3 cột không cần cuộn trang (`simulation.html`):** Sidebar 6 chương / 30 ví dụ, sân khấu WebGL + **HUD Ứng dụng thực tế** cho cả 30 thí nghiệm (`js/modules/realworld-apps.js`), cột phải gộp thông số, telemetry `tabular-nums` và đồ thị thời gian thực.
- **Trang Tiến độ học tập (`my-progress.html`):** Vòng tròn tiến độ SVG chuyển sắc, 3 KPI, thanh tiến độ 6 chuyên đề, lưới 6 huy hiệu thành tích, biểu đồ nhịp học 7 ngày và nút xuất dữ liệu JSON.
- **Không gian Giảng viên hợp nhất 4 tab (`class-stats.html`) & Soạn bài WYSIWYG (`lesson-editor.html`):** Tab `Lớp học` (ghi chú trực tiếp & modal hồ sơ SV), `Chấm bài` (nhập điểm nhanh trực tiếp + xem chi tiết câu trả lời & nhận xét nhanh), `Học liệu` (thêm bài bổ sung nhanh), `Thông báo lớp`; kèm **trình soạn thảo trực quan như Word (`contenteditable`)** và bảng công thức từng dòng không cần HTML hay cú pháp `|`.
- **Bảng điều khiển Quản trị 2 cột (`admin-dashboard.html` & `admin-users.html`):** Quản lý tài khoản trực tiếp (lọc, duyệt, khóa/mở, thêm mới), cấu hình vận hành, chuyển Dark Mode, xuất/đặt lại dữ liệu JSON và báo cáo nội dung 6 chương.

---

## 3. Cấu trúc Thư mục Dự án

```text
PhysicsSim/
├── index.html                        # Trang chủ + Hero 3D (Nguyên tử Bohr / Con lắc Newton)
├── db.json                           # Dữ liệu mẫu (6 chương, 30 mô phỏng 3D, 10 bài giảng, 24 câu hỏi có simId & misconceptionTag, 24 flashcards, 6 đề thi, 40 tài khoản, 60 bài nộp, 16 thông báo)
├── seed-db.js                        # Script Node.js sinh đồng bộ db.json & js/db-fallback.js và kiểm tra khóa ngoại
├── README.md                         # Tài liệu tổng quan, giải thích Figma/Code, hướng dẫn chạy & phân công
├── docs/                             # Tài liệu dự án BTL-04
│   ├── project-proposal.md           # Đề xuất dự án (P1–P4, O1–O6)
│   ├── screen-list.md                # Bảng kiểm kê 23 màn hình & quy ước Video OBS
│   ├── team-assignment.md            # Phân công 3 thành viên & quy trình Git/OBS
│   └── ai-usage-report.md            # Báo cáo sử dụng AI & kiểm chứng (Mục 14 & 21)
├── design/
│   └── figma-link.txt                # Liên kết Figma Design & Prototype
├── css/
│   ├── style.css                     # Design tokens, Light/Dark mode, components, Projector mode, Toolkit drawer, 3D Flashcards
│   ├── responsive.css                # Responsive 3 breakpoints (Desktop / Tablet / Mobile)
│   └── teacher.css                   # Stylesheet riêng cho 6 trang SV2 (không inline CSS, thẻ <progress>)
├── js/
│   ├── main.js                       # Navbar động theo vai trò, Role Switcher, Theme, Route Guard, gắn nút Toolkit
│   ├── api.js                        # CRUD wrapper (JSON Server trên localhost + tự fallback db.json/localStorage `physicssim_db_v8`)
│   ├── db-fallback.js                # Dữ liệu dự phòng tự sinh bởi seed-db.js khi mở file:///
│   ├── validation.js                 # Helper kiểm tra hợp lệ biểu mẫu
│   └── modules/
│       ├── sim-hero-3d.js            # Nguyên tử Bohr 3D & Con lắc Newton 3D (Trang chủ)
│       ├── sim-projectile-3d.js      # Ném xiên 3D (RK4, bóng mờ chân không, ghim quỹ đạo, năng lượng)
│       ├── sim-fbd-3d.js             # Biểu đồ lực 3D mặt nghiêng (5 vector lực, μ_s / μ_k)
│       ├── sim-thermo-3d.js          # Nhiệt học 3D (N₂/He, đoạn nhiệt đúng, chu trình Carnot 4 kỳ)
│       ├── sim-circuit-3d.js         # Mạch điện 3D (nối tiếp/song song, r, vạch màu IEC 60062)
│       ├── sim-magnetism-3d.js       # Từ học 3D (Nam châm, Solenoid, Lorentz pN & xoắn ốc)
│       ├── sim-optics-3d.js          # Quang học 3D (Snell, tán sắc Cauchy, TIR thứ cấp, D_min)
│       ├── sim-waves-3d.js           # Sóng 3D (ngang, dọc, dừng, giao thoa + đầu dò M)
│       ├── sim-schematic-2d.js       # Sơ đồ kỹ thuật 2D đồng bộ với mô phỏng 3D
│       ├── sim-style-3d.js           # Style/helper dùng chung cho vật liệu & nhãn 3D
│       ├── sim-charts.js             # Đồ thị 2D đồng bộ thời gian thực cho cả 7 động cơ 3D
│       ├── poe-challenges.js         # Bộ câu hỏi dự đoán POE cho cả 6 chương (module lưu giữ sau commit 4c6ed25)
│       ├── realworld-apps.js         # Dữ liệu ứng dụng thực tế cho toàn bộ 30 thí nghiệm 3D
│       ├── physics-toolkit.js        # Slide-over Sổ tay Hằng số SI, Đổi đơn vị & Công thức 6 chương
│       ├── fbd-interactive.js        # 6 bài kéo-vẽ Biểu đồ lực FBD tương tác & chẩn đoán lỗi
│       ├── step-visualizer.js        # Minh họa từng bước Tiến/Lùi trong bài giảng
│       ├── flashcards.js             # Flashcards 3D CSS (lọc thẻ chưa thuộc) & Quick Quiz gắn link 3D
│       ├── student-service.js        # Dịch vụ dữ liệu phân hệ Sinh viên
│       ├── teacher-service.js        # Dịch vụ dữ liệu phân hệ Giảng viên
│       └── admin-service.js          # Dịch vụ dữ liệu phân hệ Quản trị viên
└── pages/ (22 trang con + index.html = 23 màn hình)
    ├── Khách: courses.html, sim-library.html
    ├── Sinh viên: lesson-view.html, simulation.html, practice.html, exam-taking.html, my-progress.html
    ├── Giảng viên: lesson-editor.html, sim-editor.html, assignment-manager.html, class-stats.html
    ├── Quản trị viên: admin-dashboard.html, admin-users.html, admin-topics.html
    └── Dùng chung: login.html, register.html, forgot-password.html, profile.html, settings.html, notifications.html, 403.html, 404.html
```

---

## 4. Giải thích Thiết kế Figma & Kiến trúc Code HTML / CSS / JS

### 4.1. Thiết kế Figma (Đồng bộ trực tiếp từ giao diện thực tế)
- **Tổ chức 1 trang duy nhất (`PhysicsSim — All 23 Screens`, `node-id=28-2`)** gồm **5 Section dọc** theo vai trò để dễ trình bày và kiểm kê:
  1. `01 - Khách (3)`: Trang chủ (`124:2`), Khóa học, Thư viện 3D.
  2. `02 - Sinh viên (5)`: Bài giảng, Phòng Lab 3D (`131:2`), Luyện tập, Kiểm tra, Tiến độ.
  3. `03 - Giảng viên (4)`: Soạn bài giảng, Cấu hình 3D, Bài tập & Đề thi, Thống kê lớp (`137:2`).
  4. `04 - Quản trị viên (3)`: Tổng quan Admin, Quản lý người dùng, Quản lý chủ đề.
  5. `05 - Dùng chung (8)`: Đăng nhập, Đăng ký, Quên mật khẩu, Lỗi 403, Lỗi 404, Hồ sơ, Cài đặt, Thông báo.
- **Prototype tương tác (`node-id=124-2`):** **567 kết nối** (`ON_CLICK` → `NAVIGATE`, `DISSOLVE 0.15s EASE_OUT`, `resetScrollPosition: true`), đã đồng bộ lại theo bảng màu **Warm Editorial Paper** và typography mới (`Be Vietnam Pro` / `Space Grotesk` / `IBM Plex Mono`), dựng lại chi tiết 4 màn hình trọng tâm (`my-progress.html`, `lesson-editor.html`, `class-stats.html`, `admin-dashboard.html`). 23/23 màn hình có kết nối đi ra; toàn bộ 21 màn hình chính đều có đường đi vào (riêng trang lỗi `403`/`404` truy cập theo điều kiện Route Guard).

### 4.2. Kiến trúc HTML5
- Mỗi vai trò có file HTML riêng trong `pages/` sử dụng thẻ ngữ nghĩa (`<header id="app-navbar">`, `<main>`, `<section>`, `<aside>`, `<article>`, `<footer id="app-footer">`).
- Các trang 3D khai báo `<script type="importmap">` để import trực tiếp `three` và `OrbitControls` từ CDN mà không cần Webpack/Vite.
- Thư viện **KaTeX** trên `simulation.html` được **nạp bất đồng bộ bằng JS** (`loadKatexAsync`) nên không bao giờ chặn `DOMContentLoaded` khi mạng chậm hoặc offline.

### 4.3. Kiến trúc CSS3 (`css/style.css` & `css/responsive.css`)
- **Design Tokens:** Định nghĩa tập trung biến `:root` (`--bg-body: #f6f5f0`, `--bg-surface: #ffffff`, `--bg-surface-2: #f1f0ea`, `--primary: #0284c7`, `--primary-2: #6366f1`, `--border-color: #e2e0d6`, `--radius-*`) cùng bộ font `Be Vietnam Pro` / `Space Grotesk` / `IBM Plex Mono`, giúp chuyển **Sáng / Tối (`[data-theme="dark"]`, `#0a111b`)** đồng bộ trên cả DOM và biểu đồ Canvas 2D.
- **Layout & Component:** Kết hợp CSS Grid/Flexbox cho `.sim-workspace`, `.telemetry-grid`, `.datalog-chart-wrap`, hiệu ứng lật 3D CSS cho Flashcards (`perspective`, `transform-style: preserve-3d`), chế độ phóng lớn `.projector-mode` và ngăn kéo trượt `.toolkit-drawer`.
- **Responsive:** `css/responsive.css` xử lý gọn 3 mốc Desktop (`1440px`), Tablet và Mobile (menu hamburger, xếp cột dọc bảng thông số & canvas).

### 4.4. Kiến trúc JavaScript ES6+ Modules
- **Tầng lõi:** `js/main.js` khởi tạo Navbar/Footer động, chuyển vai trò nhanh, theme, toast, Route Guard và nút `📐` mở Sổ tay Vật lý; `js/api.js` cung cấp CRUD thống nhất (tự dò `http://localhost:3001` của `json-server`, nếu không bật thì fallback về `localStorage` với dữ liệu khởi tạo từ `db.json`); `js/validation.js` kiểm tra biểu mẫu đầu vào.
- **Tầng động cơ 3D (`js/modules/sim-*-3d.js`):** Áp dụng cùng một contract trả về `{ setParams, getParams, getTelemetry, setTimeScale, step, getCanvas, play, pause, togglePlay, reset, resetCamera, dispose }` giúp `simulation.html` và `sim-editor.html` gắn/tháo mô phỏng sạch sẽ (hủy `requestAnimationFrame`, ngắt `ResizeObserver`, `dispose()` WebGL).
- **Tầng trực quan & sư phạm:** `sim-charts.js` vẽ đồ thị 2D theo cùng hệ màu theme; `fbd-interactive.js` xử lý bắt sự kiện `pointerdown/move/up` để kéo vector lực và chấm sai số góc; `step-visualizer.js` minh họa tiến/lùi từng bước trong bài học; `poe-challenges.js` quản lý câu hỏi dự đoán; `physics-toolkit.js` chuyển đổi đơn vị hai chiều theo thời gian thực.

---

## 5. Hướng dẫn Chạy Dự án

Dự án sử dụng **ES6 Modules** (`type="module"`) và nạp `db.json` qua `fetch`, cần chạy qua HTTP server (không mở trực tiếp bằng `file://`):

### Cách 1: VS Code Live Server *(Khuyên dùng)*
1. Mở thư mục `PhysicsSim` bằng VS Code.
2. Nhấn chuột phải vào `index.html` → chọn **Open with Live Server**.

### Cách 2: Python HTTP Server
```bash
python -m http.server 8080
```
Mở trình duyệt tại `http://localhost:8080`.

### Cách 3: Kết nối JSON Server thật *(Tùy chọn)*
```bash
npx json-server --watch db.json --port 3000
```
*(Hỗ trợ cả cổng `3001` khi chạy cục bộ.)* Nếu không chạy `json-server`, `js/api.js` tự động nạp `db.json` vào `localStorage` (`physicssim_db_v8`) để toàn bộ thao tác CRUD (thêm câu hỏi, tạo đề, chấm điểm, nhận xét) hoạt động mượt mà offline. Trên bản triển khai tĩnh (`github.io`), `api.js` tự bỏ qua bước dò `localhost` để không gây lỗi console hay độ trễ khởi tạo.

> **Lưu ý khi chạy mô phỏng 3D:** Trình duyệt cần kết nối Internet để tải Three.js (`cdn.jsdelivr.net`) và KaTeX. Các trang không dùng WebGL vẫn hoạt động bình thường khi offline.

---

## 6. Tài khoản Demo & Bộ chuyển Vai trò nhanh

Mật khẩu chung cho các tài khoản mẫu: **`123456`** (hoặc chọn nhanh ở dropdown **Vai trò** trên thanh điều hướng):

| Vai trò | Họ và tên | Email | Mật khẩu |
| :--- | :--- | :--- | :--- |
| **Sinh viên** | Phạm Hoàng Nam | `sv.nam@physicssim.edu.vn` | `123456` |
| **Giảng viên** | TS. Trần Quốc An | `gv.an@physicssim.edu.vn` | `123456` |
| **Quản trị viên** | Nguyễn Minh Anh | `admin@physicssim.edu.vn` | `123456` |

---

## 7. Phân công Thành viên (Nhóm 3 Sinh viên)

Chi tiết quy trình Git & quay video OBS xem tại [`docs/team-assignment.md`](docs/team-assignment.md).

| Mã SV | Họ và tên | Mảng giao diện chính | Trách nhiệm kỹ thuật chéo |
| :--- | :--- | :--- | :--- |
| **SV1** | **Vũ Khánh Minh** *(Khách & Sinh viên)* | `index.html`, `courses.html`, `sim-library.html`, `lesson-view.html`, `simulation.html`, `practice.html`, `exam-taking.html`, `my-progress.html` | Responsive (`responsive.css`), `sim-hero-3d.js`, `sim-projectile-3d.js`, `sim-fbd-3d.js`, `fbd-interactive.js`, `sim-charts.js` |
| **SV2** | **Lê Hoàng Phúc** *(Giảng viên & Dữ liệu)* | `lesson-editor.html`, `sim-editor.html`, `assignment-manager.html`, `class-stats.html`, `profile.html`, `notifications.html` | Lớp Mock API (`api.js`, `db.json`), kiểm tra form (`validation.js`), `sim-thermo-3d.js`, `sim-circuit-3d.js`, `sim-magnetism-3d.js`, `sim-optics-3d.js`, `sim-waves-3d.js`, `poe-challenges.js` |
| **SV3** | **Nguyễn Ngọc Mạnh** *(Quản trị & Tích hợp)* | `admin-dashboard.html`, `admin-users.html`, `admin-topics.html`, `login.html`, `register.html`, `forgot-password.html`, `settings.html`, `403.html`, `404.html` | Design Tokens (`style.css`), Navbar/Role Switcher/Route Guard (`main.js`), `step-visualizer.js`, `flashcards.js`, `physics-toolkit.js`, đồng bộ Figma & GitHub Pages |
