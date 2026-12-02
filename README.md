# PhysicsSim — Hệ thống Hỗ trợ Giảng dạy & Học tập Vật lý Đại cương 3D

**PhysicsSim** là ứng dụng web EdTech phục vụ giảng dạy và học tập môn Vật lý đại cương (**Cơ – Nhiệt – Điện – Quang**), tích hợp phòng thí nghiệm WebGL 3D tương tác thời gian thực xây dựng hoàn toàn bằng **HTML5 ngữ nghĩa, CSS3 hiện đại, JavaScript ES6+ Modules thuần** và **Three.js qua CDN** (Procedural Geometry — không phụ thuộc React/Vue/bundler hay file `.glb/.gltf` ngoài).

---

## 1. Cấu trúc Thư mục

```text
PhysicsSim/
├── index.html                   # Trang chủ (Hero 3D Nguyên tử / Con lắc Newton)
├── db.json                      # Dữ liệu mẫu (users, topics, courses, lessons, simulations...)
├── README.md                    # Tài liệu hướng dẫn
├── css/
│   ├── style.css                # Design tokens, Light/Dark mode, components, 3D flashcards
│   └── responsive.css           # Responsive 3 breakpoints (Desktop / Tablet / Mobile)
├── js/
│   ├── main.js                  # Navbar động theo vai trò, Role Switcher, Theme, Toast, Route Guard
│   ├── api.js                   # CRUD wrapper (JSON Server + tự động fallback LocalStorage)
│   ├── validation.js            # Bộ kiểm tra hợp lệ biểu mẫu dùng chung
│   └── modules/
│       ├── sim-hero-3d.js       # Mô hình Nguyên tử Bohr 3D & Con lắc Newton 3D
│       ├── sim-projectile-3d.js # Thí nghiệm 3D Ném xiên (quỹ đạo, vector v/vx/vy, trọng trường, lực cản)
│       ├── sim-fbd-3d.js        # Biểu đồ lực 3D trên mặt phẳng nghiêng (5 vector lực P, Px, Py, N, Fms)
│       ├── sim-circuit-3d.js    # Mạch điện 3D (hạt electron, công tắc K, độ sáng đèn theo công suất P)
│       ├── sim-optics-3d.js     # Quang học 3D (lăng kính, định luật Snell, phản xạ toàn phần, tán sắc 7 màu)
│       └── flashcards.js        # Thẻ ghi nhớ lật 3D CSS & Trắc nghiệm nhanh
└── pages/
    ├── login.html, register.html, profile.html, 403.html, 404.html
    ├── courses.html, sim-library.html
    ├── lesson-view.html, simulation.html, practice.html, exam-taking.html, my-progress.html
    ├── lesson-editor.html, sim-editor.html, assignment-manager.html, class-stats.html
    └── admin-users.html, admin-topics.html, admin-dashboard.html
```

---

## 2. Hướng dẫn Chạy Dự án

Vì dự án sử dụng **ES6 Modules** (`type="module"`) và nạp `db.json` qua `fetch`, cần chạy thông qua một HTTP server tĩnh (không mở trực tiếp bằng `file://`):

### Cách 1: VS Code Live Server (Khuyên dùng)
1. Mở thư mục `PhysicsSim` bằng VS Code.
2. Nhấn chuột phải vào `index.html` → chọn **Open with Live Server**.
3. Trình duyệt mở tại `http://127.0.0.1:5500/index.html`. Khi không chạy `json-server`, `js/api.js` tự động nạp dữ liệu mẫu từ `db.json` vào `localStorage` để mọi thao tác CRUD hoạt động mượt mà.

### Cách 2: Python HTTP Server (có sẵn trên hầu hết máy tính)
```bash
python -m http.server 8080
```
Sau đó truy cập `http://localhost:8080`.

### Cách 3: Kết hợp JSON Server thật (tùy chọn)
Nếu muốn lưu thay đổi trực tiếp vào tệp `db.json`:
```bash
npx json-server --watch db.json --port 3001
```
`js/api.js` sẽ tự phát hiện `http://localhost:3001` và chuyển sang chế độ **Kết nối JSON Server (Live)**.

---

## 3. Tài khoản Demo & Bộ chuyển Vai trò nhanh

Bạn có thể chuyển nhanh giữa 4 vai trò (**Khách / Sinh viên / Giảng viên / Quản trị**) ngay trên thanh điều hướng (Navbar), hoặc đăng nhập tại `pages/login.html` với mật khẩu chung **`123456`**:

| Vai trò | Họ và tên | Email đăng nhập | Mật khẩu | Các màn hình chính |
| :--- | :--- | :--- | :--- | :--- |
| **Sinh viên** | Phạm Hoàng Nam | `sv.nam@physicssim.edu.vn` | `123456` | Khóa học, Bài giảng, Phòng Lab 3D, Luyện tập, Kiểm tra, Tiến độ |
| **Giảng viên** | TS. Trần Quốc An | `gv.an@physicssim.edu.vn` | `123456` | Soạn bài giảng, Cấu hình kịch bản 3D, Bài tập & Đề thi, Thống kê lớp |
| **Quản trị viên** | Nguyễn Minh Anh | `admin@physicssim.edu.vn` | `123456` | Tổng quan hệ thống, Quản lý người dùng, Quản lý chủ đề |

---

## 4. Điểm nổi bật Kỹ thuật

- **100% Procedural 3D Three.js:** Toàn bộ hình học (`BoxGeometry`, `SphereGeometry`, `CylinderGeometry`, `TubeGeometry`, `ExtrudeGeometry`, `TorusGeometry`, `ArrowHelper`) được sinh bằng code gắn trực tiếp với công thức vật lý thực (Ném xiên có lực cản, Định luật II Newton trên mặt phẳng nghiêng, Định luật Ohm & Joule-Lenz, Định luật Snell & tán sắc Cauchy).
- **Dark / Light Mode đồng bộ:** Lưu trạng thái người dùng trong `localStorage`.
- **Phân quyền bảo vệ trang (Route Guard):** Các trang Giảng viên/Quản trị tự kiểm tra quyền và chuyển hướng sang `pages/403.html` nếu chưa đủ quyền, kèm nút chuyển vai trò demo để kiểm thử nhanh.
- **Data Logger & Xuất CSV:** Sinh viên ghi nhận nhiều phép đo thí nghiệm 3D để so sánh; giảng viên có thể xuất bảng điểm lớp ra tệp `.csv`.
