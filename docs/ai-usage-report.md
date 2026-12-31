# Báo Cáo Sử Dụng Công Cụ AI (AI Usage Disclosure — Mục 14 & 21)

Tài liệu này khai báo minh bạch toàn bộ quá trình nhóm **PhysicsSim (BTL-04 CSE122)** sử dụng công cụ AI, phân định rõ **phần AI sinh**, **phần nhóm tự phát hiện lỗi & chỉnh sửa**, **cách kiểm chứng** và **ranh giới Mock vs Thật**.

---

## 1. Công cụ AI đã sử dụng

| Công cụ | Mục đích sử dụng chính |
| :--- | :--- |
| **Google Gemini** | Lên ý tưởng sản phẩm, phân tích yêu cầu đề bài BTL-04, thiết kế luồng sư phạm và viết **Master Prompt** chi tiết (kiến trúc 4 vai trò, 6 chương / 30 mô phỏng 3D, lộ trình nâng cấp P1–P3). |
| **Antigravity (Agentic Coding IDE + Figma MCP / Playwright)** | Thực hiện phần **AI sinh** mã nguồn (HTML5/CSS3/ES6+, 7 động cơ Three.js, Canvas 2D, `db.json`), đồng bộ 23 màn hình & 567 kết nối Figma Prototype và hỗ trợ kiểm thử tự động. Trong quá trình sinh mã có phát sinh nhiều lỗi về vật lý, giao diện và kỹ thuật nhưng nhóm đều đã rà soát, kiểm chứng và **khắc phục triệt để** (xem Mục 4). |

---

## 2. Các nhóm Prompt chính đã sử dụng

1. **Kiến trúc & Design System (HTML/CSS/JS thuần):**
   - Thiết kế bộ Design Tokens `css/style.css` & `css/responsive.css` hỗ trợ Dark/Light mode với 3 breakpoints không dùng bundler.
   - Thiết kế Navbar động theo 4 vai trò, Role Switcher, Route Guard (`403`/`404`) và lớp `js/api.js` (JSON Server + fallback `localStorage`).
2. **Dựng 7 động cơ mô phỏng 3D Procedural Three.js:**
   - Viết `sim-hero-3d.js`, `sim-projectile-3d.js`, `sim-fbd-3d.js`, `sim-thermo-3d.js`, `sim-circuit-3d.js`, `sim-magnetism-3d.js`, `sim-optics-3d.js`, `sim-waves-3d.js` dựng trực tiếp từ phương trình vật lý (không dùng file `.glb/.gltf`).
3. **Phân tích chuyên sâu từ 3 góc nhìn (Giáo viên / Chuyên gia / Học sinh) & nâng cấp P1–P3:**
   - Sửa sai lệch vật lý cốt lõi (đoạn nhiệt, Carnot 4 kỳ, Lorentz, sóng dừng, phản xạ toàn phần thứ cấp, RK4, $\mu_s/\mu_k$, mạch song song + $r$).
   - Xây dựng `sim-charts.js` (đồ thị 2D thời gian thực), `poe-challenges.js` (dự đoán POE), `physics-toolkit.js` (Sổ tay Hằng số & đổi đơn vị), nâng cấp `fbd-interactive.js` (6 bài) và Data Logger (lưu `localStorage`, xuất CSV, vẽ đồ thị thực nghiệm).
4. **Dữ liệu Mock API & công cụ giảng viên:**
   - Sinh `db.json` gồm 6 chương (Cơ – Nhiệt – Điện – Từ – Quang – Sóng), 30 ví dụ mô phỏng, 10 bài giảng, 24 flashcards, 24 câu hỏi (gắn `simId` và `misconceptionTag`), 6 đề thi, 40 tài khoản và 60 bài nộp mẫu (mở rộng bằng `seed-db.js`).
   - Thêm modal tạo câu hỏi MCQ/Numeric ở `assignment-manager.html` và bảng Misconception Analytics ở `class-stats.html`.
5. **Đồng bộ Figma, tài liệu & kiểm chứng:**
   - Capture 23 màn hình lên Figma, nối Prototype, chụp ảnh kiểm chứng, cập nhật `README.md`, `docs/screen-list.md`, `design/figma-link.txt` và `docs/ai-usage-report.md`.
6. **Nâng cấp UX, Hệ thiết kế Warm Editorial & Quy trình Giáo viên/Quản trị:**
   - Áp dụng bảng màu Warm Editorial Paper (`#f6f5f0` / `#0a111b`, điểm nhấn `#0284c7 → #6366f1`) và bộ font `Be Vietnam Pro` / `Space Grotesk` / `IBM Plex Mono`.
   - Thiết kế Lab 3D Studio 3 cột không cuộn trang kèm HUD Ứng dụng thực tế (`realworld-apps.js`), trang Tiến độ học tập có vòng tròn SVG & nhịp học 7 ngày, Không gian Giảng viên hợp nhất 4 tab, trình soạn thảo bài giảng WYSIWYG như Word + bảng công thức từng dòng, và Bảng điều khiển Quản trị 2 cột.

---

## 3. Phần do AI sinh (AI-generated scaffolding)

- Bộ khung CSS tokens, layout responsive và hiệu ứng lật thẻ 3D CSS (`css/style.css`, `css/responsive.css`).
- Khung mã nguồn ban đầu cho 7 module mô phỏng Three.js (`js/modules/sim-*-3d.js`) và nguyên mẫu `sim-charts.js`, `poe-challenges.js`, `physics-toolkit.js`.
- Khung mã nguồn tương tác Canvas 2D cho `fbd-interactive.js` và `step-visualizer.js`.
- Bộ dữ liệu khởi tạo `db.json` (tài khoản demo, 30 cấu hình tham số, câu hỏi, flashcards, bài nộp mẫu).
- Kịch bản hỗ trợ capture & nối Prototype tự động trên Figma thông qua Plugin API.

---

## 4. Phần nhóm tự rà soát, phát hiện lỗi & tự chỉnh sửa

| Vấn đề / Lỗi phát hiện | Cách nhóm xử lý & chỉnh sửa |
| :--- | :--- |
| **Vector trọng lực trong Ném xiên dễ gây nhầm lẫn** | Bản nháp ban đầu dùng màu đỏ cho $v_y$ khiến mũi tên đỏ hướng lên ở nửa đầu quỹ đạo. Nhóm tách riêng `arrowG` màu đỏ cố định hướng `(0, -1, 0)` tỷ lệ với $g$, và đổi $v_y$ sang xanh lá. |
| **Quá trình Đoạn nhiệt & Carnot chưa đúng vật lý (`sim-thermo-3d.js`)** | Bản đầu giữ $T$ độc lập với $V$ ở chế độ `adiabatic`, tính nội năng $i=3$ cho khí $N_2$ và vẽ Carnot dạng elip `sin/cos`. Đã sửa theo đúng $T \cdot V^{\gamma-1}=\text{const}$, thêm tùy chọn `N₂ (i=5, γ=1.40)` / `He (i=3, γ=1.67)` và tách đúng 4 kỳ Carnot. |
| **Dấu tích có hướng Lực Lorentz & lệch đường xoắn ốc (`sim-magnetism-3d.js`)** | Kiểm chứng bằng toán học vector $\vec{v}\times\vec{B}$ trong hệ tay phải Three.js với $\vec{B}=+B\hat{y}$ khẳng định cần $q\omega > 0$ để $\vec{F}_L$ luôn hướng vào tâm (`-6.00 < 0` cho cả Proton & Electron). Đồng thời đồng bộ chung tham số đường xoắn ốc `u` để hạt không lệch khỏi ống `pathTube`. |
| **Bước sóng Sóng dừng lệch số liệu (`sim-waves-3d.js`)** | Hình vẽ dùng $\lambda = 2L/n$ nhưng telemetry vẫn trả giá trị thanh trượt. Đã sửa trả đúng `lambda = 8.00 m` / `v = 12.00 m/s` (khi $n=3, f=1.5\text{ Hz}$) và thêm đầu dò giao thoa $M(x, z)$. |
| **Tia phản xạ toàn phần xuyên qua đáy lăng kính (`sim-optics-3d.js`)** | Viết lại phần truy vết tia thứ cấp khi TIR tại mặt bên phải để giao cắt mặt đáy/mặt trái, dựng pháp tuyến thứ 2 và áp dụng Snell tại mặt ló. |
| **Tích phân Euler trôi năng lượng & thiếu so sánh (`sim-projectile-3d.js`, `sim-fbd-3d.js`, `sim-circuit-3d.js`)** | Nâng Ném xiên lên **RK4** + quỹ đạo bóng mờ chân không + nút ghim so sánh; tách **ma sát nghỉ $\mu_s$ / trượt $\mu_k$**; thêm **mạch song song**, **điện trở trong $r$** và **4 vạch màu IEC 60062** động. |
| **Gợi ý bài tập FBD lộ sẵn đáp án (`fbd-interactive.js`)** | Ẩn gợi ý sau nút `💡 Xem gợi ý`, bổ sung thêm Bài 5 (kéo lên dốc) & Bài 6 (ép vào tường dọc) kèm chẩn đoán lỗi hiểu nhầm phổ biến. |
| **KaTeX chặn `DOMContentLoaded` trên `simulation.html`** | Phát hiện khi kiểm thử trình duyệt cục bộ rằng `<link rel="stylesheet">` KaTeX ở `<head>` chặn tải trang khi CDN chậm/offline → chuyển sang hàm `loadKatexAsync()` nạp bất đồng bộ không chặn render. |
| **Nhãn trục `v_y (m/s)` chạm tiêu đề đồ thị (`sim-charts.js`)** | Phát hiện trực tiếp từ ảnh render Figma (`131:2`) và chỉnh tọa độ nhãn trong commit sửa tại chỗ `0499bdd`. |
| **Đồng bộ số liệu tài liệu `5 chương / 25` → `6 chương / 30`** | Rà soát và đồng bộ lại toàn bộ `practice.html`, `simulation.html`, `README.md`, `docs/project-proposal.md`, `docs/screen-list.md`, `docs/ai-usage-report.md` và cập nhật tên thật 3 thành viên. |
| **SV3 — Lỗi ghi đè `order` khi sửa chủ đề (`admin-topics.html`)** | Phát hiện khi bấm **Sửa** một chuyên đề cũ, hàm submit ghi đè `order: topics.length + 1` làm nhảy thứ tự chương. Đã sửa giữ nguyên `order` gốc, bổ sung sắp xếp `↑`/`↓`, tìm kiếm/lọc và panel xem danh sách bài giảng thuộc chương. |
| **SV3 — Thiếu luồng duyệt tài khoản & tự khóa Admin (`admin-users.html`, `register.html`, `login.html`)** | Bổ sung trạng thái `pending` (Chờ duyệt) / `rejected` (Bị từ chối), nút **Duyệt / Từ chối / Duyệt lại**, kiểm tra trùng email, chặn Admin tự khóa chính mình và đồng bộ thông báo rõ ràng khi đăng ký/đăng nhập. |
| **SV3 — Thiếu cấu hình hệ thống (`U`) & trạng thái Loading/Empty/Error/Disabled** | Bổ sung thẻ **Cấu hình hệ thống** trên `admin-dashboard.html` (tên hệ thống, ngưỡng điểm đạt, yêu cầu duyệt tài khoản, chế độ bảo trì), tách KPI thí nghiệm `published`/hoạt động, bộ lọc nhật ký, badge số thông báo chưa đọc trên Navbar (`main.js`), trạng thái Loading/Empty/Error/Disabled trên các trang Quản trị/Auth/Settings và sửa comment cũ `4`/`5` → `6` chuyên đề (`main.js`, `step-visualizer.js`). |
| **Ký tự mũi tên vector Unicode (`U+20D7`) hiển thị lệch** | Phát hiện trên trình duyệt ký tự kết hợp `U+20D7` làm lệch dấu mũi tên → loại bỏ toàn bộ ở `simulation.html`, `step-visualizer.js`, `poe-challenges.js`, `db.json` và tự động làm sạch cache `localStorage` trong `js/api.js`. |
| **Rung số liệu tọa độ ở Chế độ Giảng đường & cột trái kéo dài trống** | Bổ sung `tabular-nums`, `white-space: nowrap`, mở rộng cột sidebar máy chiếu, khóa `grid-template-rows: minmax(0, 1fr)` cho `.studio-2pane` / `.studio-shell` và nâng cấp `simulation.html` thành Studio 3 cột không cần cuộn. |
| **Nhập công thức dấu phân cách và HTML thô gây khó cho giáo viên mới (`lesson-editor.html`)** | Dấu phân cách dọc (`&#124;`) trong công thức `x(t), y(t)` xung đột bộ tách dòng và thẻ `<h3>`, `<p>`, `<strong>` gây rối → thay hoàn toàn bằng bảng công thức từng dòng (`Tên · Biểu thức · Ghi chú`) và trình soạn thảo WYSIWYG trực quan như Word (`contenteditable`) có làm sạch HTML (`sanitizeLessonHtml`). |
| **SV2 — Dọn CSS inline, trễ API tĩnh & thông báo trùng (`css/teacher.css`, `js/api.js`, `seed-db.js`)** | Gỡ toàn bộ `style="..."` trên 6 trang SV2 (`lesson-editor`, `sim-editor`, `assignment-manager`, `class-stats`, `profile`, `notifications`) sang `css/teacher.css` và thẻ `<progress>`; bỏ qua dò `localhost:3000/3001` trên môi trường triển khai tĩnh (`github.io`) để hết `ERR_CONNECTION_REFUSED` và độ trễ khởi tạo; thay 12 mẫu thông báo trùng trong `seed-db.js`/`db.json`; bổ sung đóng modal bằng `Escape`, viền nút `Nhân bản`, cân chiều cao select `Khóa học`. |
| **Tràn nút `Thoát` ở Navbar Giảng viên (`1440px`) & xuống dòng nhãn biểu đồ** | Phát hiện qua kiểm thử trình duyệt trực tiếp trên GitHub Pages: thu gọn padding/nhãn Navbar (`Soạn bài`, `Bài tập & Đề`), thêm breakpoint `<=1280px`, mở rộng cột số `.bar-row` lên `72px` (`white-space: nowrap`) và đặt Light Mode `#f6f5f0` làm mặc định (`d027f82`). |

---

## 5. Cách kiểm chứng & Phân định Mock vs Thật

### 5.1. Phương pháp kiểm chứng đã thực hiện
1. **Kiểm tra cú pháp & liên kết ES6 Modules:** Chạy `node --check` trên toàn bộ file `js/**/*.js` và kiểm tra cú pháp inline `<script type="module">` + đường dẫn import/named export trên 7 trang HTML trọng tâm → **0 lỗi**.
2. **Kiểm thử vật lý runtime (`db.json` 30/30 kịch bản):** Chạy kịch bản kiểm thử Node.js nạp cả 7 động cơ 3D với toàn bộ 30 preset → **0 `NaN`**, xác nhận:
   - Đoạn nhiệt nén `12L → 5L`: nhiệt độ tăng `300 K → 426 K`.
   - Lorentz: $\vec{F}_L \cdot \hat{r} = -6.00 < 0$ (luôn hướng vào tâm) cho cả Proton và Electron.
   - Sóng dừng ($n=3, L=12, f=1.5$): $\lambda = 8.00\text{ m}, v = 12.00\text{ m/s}$; giao thoa ngược pha tại trung trực báo đúng `Cực tiểu giao thoa`.
   - Ném xiên RK4 (`drag=0`): cơ năng bảo toàn `261.6 J` vs `261.6 J` (độ trôi `4.55e-13 J`).
   - Mạch song song ($E=12\text{ V}, R=8\Omega, R_{\text{đèn}}=6\Omega, r=1\Omega$): $I = 2.71\text{ A}, U_{\text{ng}} = 9.29\text{ V}, P_{\text{đèn}} = 14.39\text{ W}$.
3. **Kiểm thử trình duyệt thực tế & ảnh render Figma:** Kiểm tra `practice.html`, `assignment-manager.html`, `class-stats.html` và Sổ tay Vật lý (`100°C → 373.15 K`) đạt **0 lỗi console**; đối chiếu ảnh chụp Figma của `index.html`, `simulation.html` và `class-stats.html`. *(Ghi chú cập nhật: thẻ dự đoán POE `#poe-card` và Data Logger từng xuất hiện ở phiên bản trước nhưng đã được gỡ khỏi `simulation.html` ở commit `4c6ed25` khi chuyển sang giao diện Studio 4 tab; file `poe-challenges.js` vẫn được lưu giữ trong kho mã nguồn.)*
4. **Kiểm thử tĩnh toàn bộ, QA trình duyệt live & đồng bộ Figma:** Kiểm tra tĩnh cả **23 tệp HTML + 2 tệp CSS + `db.json`** đạt **0 lỗi**; kiểm thử trực tiếp trên GitHub Pages (`index.html`, `my-progress.html`, `simulation.html`, `class-stats.html`, `lesson-editor.html`, `admin-dashboard.html`, `admin-users.html`) đạt **0 lỗi console / 0 lỗi 404** sau khi sửa tràn Navbar (`d027f82`); đồng bộ lại Figma (`28:2`) theo hệ màu Warm Editorial Paper & dựng lại 4 màn hình trọng tâm, còn **23/23 màn hình** với **567 kết nối Prototype** hoạt động đầy đủ.

### 5.2. Phân định Tính năng Thật vs Mock
| Nhóm | Chạy thật (Client-side) | Giả lập (Mock API) |
| :--- | :--- | :--- |
| **Mô phỏng & Đồ họa** | Toàn bộ tính toán vật lý (RK4, Snell/Cauchy, Ohm, Carnot/Đoạn nhiệt, Lorentz, sóng), render WebGL Three.js, vẽ đồ thị 2D Canvas, xuất PNG. | — |
| **Luyện tập & Chấm điểm** | Kéo-vẽ FBD và chấm sai số góc/chẩn đoán lỗi, chấm MCQ & câu hỏi tự nhập số ± sai số %, lọc Flashcards, đổi đơn vị. | Lưu điểm/tiến độ bằng `localStorage` hoặc `json-server`. |
| **Dữ liệu & Xác thực** | Validate form, lọc/tìm kiếm, phân quyền Route Guard trên client, xuất CSV bảng điểm lớp. | Kho dữ liệu `db.json` (40 tài khoản, 60 bài nộp, 16 thông báo) + `localStorage` (`physicssim_db_v8`), đăng nhập demo, gửi OTP giả lập ở `forgot-password.html`. |

---

## 6. Điều nhóm học được (Lessons Learned)

1. **Tư duy viết Master Prompt với Google Gemini:** Chia rõ vai trò, ràng buộc kỹ thuật (HTML/CSS/JS thuần, không bundler), cấu trúc dữ liệu `db.json` và tiêu chí nghiệm thu giúp phần mã do **Antigravity** sinh bám sát yêu cầu BTL-04 ngay từ đầu.
2. **Không tin mù quáng code AI sinh — luôn kiểm chứng bằng kiến thức Vật lý & test thực tế:** Quá trình AI sinh đã gặp nhiều lỗi thật (mũi tên trọng lực hướng lên, chế độ đoạn nhiệt không đổi nhiệt độ theo thể tích, dấu tích có hướng Lorentz, lệch bước sóng sóng dừng, KaTeX chặn `DOMContentLoaded`, nhãn trục `v_y (m/s)` chạm tiêu đề). Nhờ kiểm tra chéo công thức và chạy test tự động, nhóm phát hiện và sửa được toàn bộ lỗi.
3. **Nắm vững kiến trúc Frontend hiện đại không cần framework:** Hiểu sâu cách tổ chức **ES6+ Modules**, `<script type="importmap">`, CSS Design Tokens (Light/Dark mode), `OrbitControls` / `WebGL` Procedural Geometry, `localStorage` fallback cho Mock API và quy trình nhánh Git/Pull Request để tự tin chỉnh sửa trực tiếp khi bảo vệ.
