/**
 * js/db-fallback.js (tự động sinh bởi seed-db.js — không sửa tay)
 * Lớp dữ liệu dự phòng cuối cùng khi trình duyệt chặn CORS (mở trực tiếp file:///).
 */
window.APP_FALLBACK_DB = {
  "users": [
    {
      "id": "u-admin-1",
      "name": "Nguyễn Minh Anh",
      "email": "admin@physicssim.edu.vn",
      "password": "123456",
      "role": "admin",
      "status": "active",
      "department": "Ban Quản trị Hệ thống EdTech",
      "bio": "Quản trị viên nền tảng PhysicsSim, phụ trách vận hành, phân quyền và quản lý học liệu số.",
      "createdAt": "2026-08-01T08:00:00Z"
    },
    {
      "id": "u-gv-1",
      "name": "TS. Trần Quốc An",
      "email": "gv.an@physicssim.edu.vn",
      "password": "123456",
      "role": "teacher",
      "status": "active",
      "department": "Bộ môn Vật lý Cơ - Nhiệt",
      "bio": "Giảng viên Vật lý đại cương, chuyên nghiên cứu mô phỏng động lực học và phương pháp giảng dạy trực quan.",
      "createdAt": "2026-08-05T08:30:00Z"
    },
    {
      "id": "u-gv-2",
      "name": "ThS. Lê Thị Bình",
      "email": "gv.binh@physicssim.edu.vn",
      "password": "123456",
      "role": "teacher",
      "status": "active",
      "department": "Bộ môn Điện - Từ - Quang",
      "bio": "Giảng viên chuyên ngành Điện từ học và Quang học ứng dụng, xây dựng hệ thống thí nghiệm ảo WebGL.",
      "createdAt": "2026-08-06T09:00:00Z"
    },
    {
      "id": "u-sv-1",
      "name": "Phạm Hoàng Nam",
      "email": "sv.nam@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-CNTT01",
      "bio": "Sinh viên năm nhất yêu thích Vật lý ứng dụng và lập trình mô phỏng 3D.",
      "createdAt": "2026-09-01T07:45:00Z"
    },
    {
      "id": "u-sv-2",
      "name": "Vũ Thanh Hà",
      "email": "sv.ha@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-CNTT01",
      "bio": "Sinh viên ngành Kỹ thuật Máy tính, quan tâm đến mạch điện, từ trường và quang điện tử.",
      "createdAt": "2026-09-01T08:00:00Z"
    },
    {
      "id": "u-sv-3",
      "name": "Đỗ Ngọc Linh",
      "email": "sv.linh@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-KTDD02",
      "bio": "Sinh viên ngành Kỹ thuật Điện - Điện tử, đam mê thí nghiệm thực hành.",
      "createdAt": "2026-09-02T09:15:00Z"
    },
    {
      "id": "u-sv-4",
      "name": "Ngô Gia Bảo",
      "email": "sv.bao@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "locked",
      "department": "Lớp K26-KTDD02",
      "bio": "Tài khoản tạm khóa do bảo lưu học kỳ.",
      "createdAt": "2026-09-03T10:20:00Z"
    },
    {
      "id": "u-gv-3",
      "name": "TS. Nguyễn Đức Huy",
      "email": "gv.huy@physicssim.edu.vn",
      "password": "123456",
      "role": "teacher",
      "status": "active",
      "department": "Bộ môn Quang học & Sóng",
      "bio": "Giảng viên phụ trách thí nghiệm lăng kính, giao thoa và sóng dừng 3D.",
      "createdAt": "2026-09-05T08:30:00Z"
    },
    {
      "id": "u-gv-4",
      "name": "ThS. Phạm Thu Trang",
      "email": "gv.trang@physicssim.edu.vn",
      "password": "123456",
      "role": "teacher",
      "status": "active",
      "department": "Trung tâm Thí nghiệm Vật lý Ảo",
      "bio": "Biên soạn ngân hàng câu hỏi và bài tập mô phỏng 3D cho sinh viên K26.",
      "createdAt": "2026-09-10T09:00:00Z"
    },
    {
      "id": "u-sv-5",
      "name": "Nguyễn Văn An",
      "email": "sv.van.an.5@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-CNTT01",
      "bio": "Sinh viên năm nhất yêu thích mô phỏng Cơ học và lập trình.",
      "createdAt": "2026-09-21T08:00:00.000Z"
    },
    {
      "id": "u-sv-6",
      "name": "Trần Minh Quân",
      "email": "sv.minh.quan.6@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-KTDD02",
      "bio": "Đang ôn tập Điện học và Từ trường cho bài kiểm tra giữa kỳ.",
      "createdAt": "2026-09-23T09:07:00.000Z"
    },
    {
      "id": "u-sv-7",
      "name": "Lê Thị Hương",
      "email": "sv.thi.huong.7@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-CK03",
      "bio": "Thích học qua mô hình 3D và sơ đồ 2D trực quan.",
      "createdAt": "2026-09-25T10:14:00.000Z"
    },
    {
      "id": "u-sv-8",
      "name": "Phạm Gia Huy",
      "email": "sv.gia.huy.8@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-VL04",
      "bio": "Thành viên câu lạc bộ Khoa học ứng dụng PhysicsSim.",
      "createdAt": "2026-09-27T11:21:00.000Z"
    },
    {
      "id": "u-sv-9",
      "name": "Hoàng Thảo Nhi",
      "email": "sv.thao.nhi.9@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-CNTT01",
      "bio": "Quan tâm đến ứng dụng Quang học, Laser và cảm biến vật lý.",
      "createdAt": "2026-09-29T12:28:00.000Z"
    },
    {
      "id": "u-sv-10",
      "name": "Bùi Tuấn Kiệt",
      "email": "sv.tuan.kiet.10@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-KTDD02",
      "bio": "Sinh viên năm nhất yêu thích mô phỏng Cơ học và lập trình.",
      "createdAt": "2026-10-01T13:35:00.000Z"
    },
    {
      "id": "u-sv-11",
      "name": "Đặng Khánh Ly",
      "email": "sv.khanh.ly.11@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-CK03",
      "bio": "Đang ôn tập Điện học và Từ trường cho bài kiểm tra giữa kỳ.",
      "createdAt": "2026-10-03T14:42:00.000Z"
    },
    {
      "id": "u-sv-12",
      "name": "Vũ Đức Anh",
      "email": "sv.duc.anh.12@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-VL04",
      "bio": "Thích học qua mô hình 3D và sơ đồ 2D trực quan.",
      "createdAt": "2026-10-05T15:49:00.000Z"
    },
    {
      "id": "u-sv-13",
      "name": "Đỗ Minh Thư",
      "email": "sv.minh.thu.13@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-CNTT01",
      "bio": "Thành viên câu lạc bộ Khoa học ứng dụng PhysicsSim.",
      "createdAt": "2026-10-07T16:56:00.000Z"
    },
    {
      "id": "u-sv-14",
      "name": "Hồ Quang Vinh",
      "email": "sv.quang.vinh.14@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-KTDD02",
      "bio": "Quan tâm đến ứng dụng Quang học, Laser và cảm biến vật lý.",
      "createdAt": "2026-10-09T08:03:00.000Z"
    },
    {
      "id": "u-sv-15",
      "name": "Ngô Phương Anh",
      "email": "sv.phuong.anh.15@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-CK03",
      "bio": "Sinh viên năm nhất yêu thích mô phỏng Cơ học và lập trình.",
      "createdAt": "2026-10-11T09:10:00.000Z"
    },
    {
      "id": "u-sv-16",
      "name": "Dương Hoàng Long",
      "email": "sv.hoang.long.16@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-VL04",
      "bio": "Đang ôn tập Điện học và Từ trường cho bài kiểm tra giữa kỳ.",
      "createdAt": "2026-10-13T10:17:00.000Z"
    },
    {
      "id": "u-sv-17",
      "name": "Lý Ngọc Trâm",
      "email": "sv.ngoc.tram.17@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-CNTT01",
      "bio": "Thích học qua mô hình 3D và sơ đồ 2D trực quan.",
      "createdAt": "2026-10-15T11:24:00.000Z"
    },
    {
      "id": "u-sv-18",
      "name": "Phan Tiến Đạt",
      "email": "sv.tien.dat.18@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-KTDD02",
      "bio": "Thành viên câu lạc bộ Khoa học ứng dụng PhysicsSim.",
      "createdAt": "2026-10-17T12:31:00.000Z"
    },
    {
      "id": "u-sv-19",
      "name": "Trịnh Bảo Ngọc",
      "email": "sv.bao.ngoc.19@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-CK03",
      "bio": "Quan tâm đến ứng dụng Quang học, Laser và cảm biến vật lý.",
      "createdAt": "2026-10-19T13:38:00.000Z"
    },
    {
      "id": "u-sv-20",
      "name": "Đinh Nhật Minh",
      "email": "sv.nhat.minh.20@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-VL04",
      "bio": "Sinh viên năm nhất yêu thích mô phỏng Cơ học và lập trình.",
      "createdAt": "2026-10-21T14:45:00.000Z"
    },
    {
      "id": "u-sv-21",
      "name": "Lâm Quỳnh Chi",
      "email": "sv.quynh.chi.21@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-CNTT01",
      "bio": "Đang ôn tập Điện học và Từ trường cho bài kiểm tra giữa kỳ.",
      "createdAt": "2026-10-23T15:52:00.000Z"
    },
    {
      "id": "u-sv-22",
      "name": "Mai Thanh Tùng",
      "email": "sv.thanh.tung.22@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-KTDD02",
      "bio": "Thích học qua mô hình 3D và sơ đồ 2D trực quan.",
      "createdAt": "2026-10-25T16:59:00.000Z"
    },
    {
      "id": "u-sv-23",
      "name": "Cao Hải Yến",
      "email": "sv.hai.yen.23@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-CK03",
      "bio": "Thành viên câu lạc bộ Khoa học ứng dụng PhysicsSim.",
      "createdAt": "2026-10-27T08:06:00.000Z"
    },
    {
      "id": "u-sv-24",
      "name": "Tạ Đình Khôi",
      "email": "sv.dinh.khoi.24@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-VL04",
      "bio": "Quan tâm đến ứng dụng Quang học, Laser và cảm biến vật lý.",
      "createdAt": "2026-10-29T09:13:00.000Z"
    },
    {
      "id": "u-sv-25",
      "name": "Kiều Thu Hà",
      "email": "sv.thu.ha.25@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-CNTT01",
      "bio": "Sinh viên năm nhất yêu thích mô phỏng Cơ học và lập trình.",
      "createdAt": "2026-10-31T10:20:00.000Z"
    },
    {
      "id": "u-sv-26",
      "name": "Võ Trọng Nghĩa",
      "email": "sv.trong.nghia.26@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-KTDD02",
      "bio": "Đang ôn tập Điện học và Từ trường cho bài kiểm tra giữa kỳ.",
      "createdAt": "2026-11-02T11:27:00.000Z"
    },
    {
      "id": "u-sv-27",
      "name": "Lương Ánh Dương",
      "email": "sv.anh.duong.27@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-CK03",
      "bio": "Thích học qua mô hình 3D và sơ đồ 2D trực quan.",
      "createdAt": "2026-11-04T12:34:00.000Z"
    },
    {
      "id": "u-sv-28",
      "name": "Châu Quốc Bảo",
      "email": "sv.quoc.bao.28@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-VL04",
      "bio": "Thành viên câu lạc bộ Khoa học ứng dụng PhysicsSim.",
      "createdAt": "2026-11-06T13:41:00.000Z"
    },
    {
      "id": "u-sv-29",
      "name": "Tô Khánh An",
      "email": "sv.khanh.an.29@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-CNTT01",
      "bio": "Quan tâm đến ứng dụng Quang học, Laser và cảm biến vật lý.",
      "createdAt": "2026-11-08T14:48:00.000Z"
    },
    {
      "id": "u-sv-30",
      "name": "Nghiêm Đức Thịnh",
      "email": "sv.duc.thinh.30@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-KTDD02",
      "bio": "Sinh viên năm nhất yêu thích mô phỏng Cơ học và lập trình.",
      "createdAt": "2026-11-10T15:55:00.000Z"
    },
    {
      "id": "u-sv-31",
      "name": "Quách Mỹ Linh",
      "email": "sv.my.linh.31@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "pending",
      "department": "Lớp K26-CK03",
      "bio": "Đang ôn tập Điện học và Từ trường cho bài kiểm tra giữa kỳ.",
      "createdAt": "2026-11-12T16:02:00.000Z"
    },
    {
      "id": "u-sv-32",
      "name": "Đoàn Anh Khoa",
      "email": "sv.anh.khoa.32@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "pending",
      "department": "Lớp K26-VL04",
      "bio": "Thích học qua mô hình 3D và sơ đồ 2D trực quan.",
      "createdAt": "2026-11-14T08:09:00.000Z"
    },
    {
      "id": "u-sv-33",
      "name": "Thái Ngọc Diệp",
      "email": "sv.ngoc.diep.33@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "pending",
      "department": "Lớp K26-CNTT01",
      "bio": "Thành viên câu lạc bộ Khoa học ứng dụng PhysicsSim.",
      "createdAt": "2026-11-16T09:16:00.000Z"
    },
    {
      "id": "u-sv-34",
      "name": "Lưu Minh Đức",
      "email": "sv.minh.duc.34@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "locked",
      "department": "Lớp K26-KTDD02",
      "bio": "Quan tâm đến ứng dụng Quang học, Laser và cảm biến vật lý.",
      "createdAt": "2026-11-18T10:23:00.000Z"
    },
    {
      "id": "u-sv-35",
      "name": "Chu Hải Nam",
      "email": "sv.hai.nam.35@physicssim.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "department": "Lớp K26-CK03",
      "bio": "Sinh viên năm nhất yêu thích mô phỏng Cơ học và lập trình.",
      "createdAt": "2026-11-20T11:30:00.000Z"
    }
  ],
  "topics": [
    {
      "id": "t-mechanics",
      "slug": "co-hoc",
      "name": "Cơ học",
      "shortName": "Cơ",
      "description": "Động học chất điểm, định luật Newton, chuyển động ném xiên, ma sát và biểu đồ lực 3D.",
      "color": "#3b82f6",
      "icon": "⚙️",
      "status": "active",
      "order": 1
    },
    {
      "id": "t-thermo",
      "slug": "nhiet-hoc",
      "name": "Nhiệt học",
      "shortName": "Nhiệt",
      "description": "Thuyết động học phân tử khí lý tưởng, nguyên lý I & II nhiệt động lực học, chu trình Carnot.",
      "color": "#f97316",
      "icon": "🔥",
      "status": "active",
      "order": 2
    },
    {
      "id": "t-electric",
      "slug": "dien-hoc",
      "name": "Điện học",
      "shortName": "Điện",
      "description": "Dòng điện không đổi, chuyển động trôi electron, định luật Ohm và công suất mạch điện.",
      "color": "#eab308",
      "icon": "⚡",
      "status": "active",
      "order": 3
    },
    {
      "id": "t-magnetism",
      "slug": "tu-hoc",
      "name": "Từ học",
      "shortName": "Từ",
      "description": "Từ trường nam châm thẳng, ống dây Solenoid, quy tắc nắm tay phải và lực Lorentz 3D.",
      "color": "#14b8a6",
      "icon": "🧲",
      "status": "active",
      "order": 4
    },
    {
      "id": "t-optics",
      "slug": "quang-hoc",
      "name": "Quang học",
      "shortName": "Quang",
      "description": "Khúc xạ ánh sáng, định luật Snell, phản xạ toàn phần và tán sắc qua lăng kính.",
      "color": "#a855f7",
      "icon": "🌈",
      "status": "active",
      "order": 5
    },
    {
      "id": "t-waves",
      "slug": "song-hoc",
      "name": "Sóng",
      "shortName": "Sóng",
      "description": "Sóng ngang, sóng dọc (sóng âm), sóng dừng hai đầu cố định và hiện tượng giao thoa sóng mặt nước 3D.",
      "color": "#06b6d4",
      "icon": "🌊",
      "status": "active",
      "order": 6
    }
  ],
  "courses": [
    {
      "id": "c-phys101",
      "code": "PHYS101",
      "title": "Vật lý Đại cương 1: Cơ học & Động lực học",
      "topicId": "t-mechanics",
      "instructorId": "u-gv-1",
      "credits": 3,
      "level": "Cơ bản",
      "durationWeeks": 12,
      "enrolledCount": 148,
      "description": "Khám phá các quy luật chuyển động cơ học từ chuyển động ném xiên trong trường trọng lực đến phân tích biểu đồ lực trên mặt phẳng nghiêng qua mô phỏng 3D trực quan.",
      "objectives": [
        "Thiết lập phương trình chuyển động ném xiên và tính tầm xa, độ cao cực đại",
        "Phân tích đầy đủ biểu đồ lực tự do (FBD) có ma sát trượt và ma sát nghỉ",
        "Vận dụng định luật bảo toàn động lượng và cơ năng trong va chạm"
      ],
      "status": "published",
      "semester": "HK1",
      "syllabus": [
        "Tuần 1-3: Động học chất điểm & Chuyển động ném xiên 3D",
        "Tuần 4-6: Ba định luật Newton & Biểu đồ lực tự do (FBD)",
        "Tuần 7-9: Công, Cơ năng & Định luật bảo toàn động lượng",
        "Tuần 10-12: Dao động điều hòa, Con lắc & Kiểm tra tổng hợp"
      ]
    },
    {
      "id": "c-phys102",
      "code": "PHYS102",
      "title": "Vật lý Đại cương 2: Nhiệt học & Nhiệt động lực học",
      "topicId": "t-thermo",
      "instructorId": "u-gv-1",
      "credits": 2,
      "level": "Cơ bản",
      "durationWeeks": 10,
      "enrolledCount": 112,
      "description": "Nghiên cứu bản chất vi mô của nhiệt độ, phương trình trạng thái khí lý tưởng, các đẳng quá trình và hiệu suất động cơ nhiệt theo nguyên lý nhiệt động lực học.",
      "objectives": [
        "Giải thích mối liên hệ giữa động năng trung bình phân tử và nhiệt độ tuyệt đối",
        "Tính công, nhiệt lượng và độ biến thiên nội năng trong các đẳng quá trình",
        "Đánh giá hiệu suất cực đại của chu trình Carnot thuận nghịch"
      ],
      "status": "published",
      "semester": "HK1",
      "syllabus": [
        "Tuần 1-3: Thuyết động học phân tử & Phương trình Clapeyron",
        "Tuần 4-5: Nguyên lý I Nhiệt động lực học & Các đẳng quá trình",
        "Tuần 6-8: Nguyên lý II, Entropy & Chu trình Carnot",
        "Tuần 9-10: Khí thực, chuyển pha & Thực hành mô phỏng 3D"
      ]
    },
    {
      "id": "c-phys103",
      "code": "PHYS103",
      "title": "Vật lý Đại cương 3: Điện học & Mạch điện",
      "topicId": "t-electric",
      "instructorId": "u-gv-2",
      "credits": 3,
      "level": "Trung bình",
      "durationWeeks": 12,
      "enrolledCount": 134,
      "description": "Trực quan hóa dòng dịch chuyển có hướng của các hạt electron trong mạch điện 3D, phân tích định luật Ohm, định luật Kirchhoff và công suất tiêu thụ trên tải.",
      "objectives": [
        "Phân biệt chiều dòng điện quy ước và chiều dịch chuyển thực của electron tự do",
        "Tính cường độ dòng điện, sụt áp và công suất tỏa nhiệt theo định luật Ohm & Joule-Lenz",
        "Thiết kế và đánh giá mạch điện nối tiếp, song song an toàn"
      ],
      "status": "published",
      "semester": "HK1",
      "syllabus": [
        "Tuần 1-3: Điện trường tĩnh, Điện thế & Tụ điện",
        "Tuần 4-6: Dòng điện không đổi, Electron tự do & Định luật Ohm",
        "Tuần 7-9: Định luật Kirchhoff, Công suất & Joule-Lenz",
        "Tuần 10-12: Thực hành mạch điện 3D & Đánh giá cuối học phần"
      ]
    },
    {
      "id": "c-phys105",
      "code": "PHYS104",
      "title": "Vật lý Đại cương 4: Từ học & Điện từ trường",
      "topicId": "t-magnetism",
      "instructorId": "u-gv-2",
      "credits": 3,
      "level": "Nâng cao",
      "durationWeeks": 10,
      "enrolledCount": 108,
      "description": "Quan sát đường sức từ 3D quanh nam châm thẳng, ống dây Solenoid mang dòng điện theo quy tắc nắm tay phải và quỹ đạo tròn/xoắn ốc của hạt mang điện chịu lực Lorentz.",
      "objectives": [
        "Xác định chiều đường sức từ của nam châm và ống dây Solenoid bằng kim la bàn 3D",
        "Tính cảm ứng từ trong lòng ống dây theo số vòng dây và cường độ dòng điện",
        "Phân tích chuyển động của electron và proton trong từ trường đều dưới tác dụng lực Lorentz"
      ],
      "status": "published",
      "semester": "HK2",
      "syllabus": [
        "Tuần 1-3: Từ trường nam châm thẳng & Quy tắc nắm tay phải",
        "Tuần 4-6: Từ trường ống dây Solenoid & Lực từ Ampère",
        "Tuần 7-8: Lực Lorentz & Quỹ đạo xoắn ốc hạt mang điện",
        "Tuần 9-10: Cảm ứng điện từ Faraday & Kiểm tra tổng hợp"
      ]
    },
    {
      "id": "c-phys104",
      "code": "PHYS105",
      "title": "Vật lý Đại cương 5: Quang học Hình học & Sóng ánh sáng",
      "topicId": "t-optics",
      "instructorId": "u-gv-2",
      "credits": 2,
      "level": "Trung bình",
      "durationWeeks": 10,
      "enrolledCount": 96,
      "description": "Tìm hiểu đường truyền tia sáng qua các môi trường chiết suất khác nhau, hiện tượng phản xạ toàn phần và tán sắc ánh sáng trắng qua lăng kính thủy tinh 3D.",
      "objectives": [
        "Áp dụng định luật khúc xạ Snell xác định góc khúc xạ và góc giới hạn phản xạ toàn phần",
        "Tính góc lệch tia sáng khi đi qua lăng kính theo góc chiết quang A và chiết suất n",
        "Giải thích nguyên nhân tán sắc ánh sáng dựa trên công thức phụ thuộc bước sóng Cauchy"
      ],
      "status": "published",
      "semester": "HK2",
      "syllabus": [
        "Tuần 1-3: Định luật khúc xạ Snell & Phản xạ toàn phần",
        "Tuần 4-6: Lăng kính thủy tinh & Hiện tượng tán sắc ánh sáng",
        "Tuần 7-8: Giao thoa sóng ánh sáng khe Young & Nhiễu xạ",
        "Tuần 9-10: Lượng tử ánh sáng & Thực hành Quang học 3D"
      ]
    },
    {
      "id": "c-phys106",
      "code": "PHYS106",
      "title": "Vật lý Đại cương 6: Dao động & Sóng cơ – Giao thoa",
      "topicId": "t-waves",
      "instructorId": "u-gv-1",
      "credits": 2,
      "level": "Nâng cao",
      "durationWeeks": 10,
      "semester": "HK2",
      "enrolledCount": 118,
      "description": "Khảo sát bản chất truyền sóng cơ học (sóng ngang, sóng dọc), điều kiện hình thành sóng dừng trên dây và giao thoa hai nguồn kết hợp trên mặt nước 3D.",
      "objectives": [
        "Phân biệt sóng ngang và sóng dọc qua hướng dao động phần tử và phương truyền sóng",
        "Thiết lập điều kiện sóng dừng hai đầu cố định và xác định vị trí nút sóng – bụng sóng",
        "Xác định cực đại, cực tiểu giao thoa khi hai nguồn cùng pha hoặc ngược pha"
      ],
      "syllabus": [
        "Tuần 1-3: Đại cương về sóng cơ, bước sóng λ và phương trình truyền sóng",
        "Tuần 4-5: Sóng âm, sóng dọc trong môi trường khí & cường độ âm",
        "Tuần 6-8: Phản xạ sóng & Sóng dừng trên dây hai đầu cố định",
        "Tuần 9-10: Giao thoa hai nguồn kết hợp & Thực hành mô phỏng Sóng 3D"
      ],
      "status": "published"
    }
  ],
  "lessons": [
    {
      "id": "l-mech-1",
      "courseId": "c-phys101",
      "topicId": "t-mechanics",
      "title": "Bài 1: Chuyển động ném xiên trong trường trọng lực đều",
      "summary": "Phân tích độc lập chuyển động theo phương ngang đều và phương thẳng đứng biến đổi đều, tìm tầm xa cực đại.",
      "durationMin": 35,
      "simId": "sim-mech-1",
      "formulas": [
        {
          "name": "Phương trình tọa độ",
          "expression": "x(t) = v₀·cos(θ)·t  |  y(t) = h₀ + v₀·sin(θ)·t − ½·g·t²",
          "note": "Bỏ qua sức cản không khí"
        },
        {
          "name": "Tầm bay xa (h₀ = 0)",
          "expression": "R = (v₀² · sin(2θ)) / g",
          "note": "Đạt cực đại tại θ = 45°"
        },
        {
          "name": "Độ cao cực đại",
          "expression": "H_max = h₀ + (v₀² · sin²(θ)) / (2g)",
          "note": "Tại đỉnh quỹ đạo v_y = 0"
        }
      ],
      "content": "<h3>1. Bản chất vật lý</h3><p>Chuyển động của vật được ném xiên với vận tốc ban đầu <strong>v₀</strong> hợp với phương ngang một góc <strong>θ</strong> là sự tổng hợp của hai chuyển động độc lập:</p><ul><li><strong>Theo phương ngang (Ox):</strong> Không có gia tốc (khi bỏ qua lực cản không khí), vật chuyển động thẳng đều với vận tốc <code>v_x = v₀·cos(θ)</code>.</li><li><strong>Theo phương thẳng đứng (Oy):</strong> Vật chịu tác dụng của gia tốc trọng trường <code>g</code> luôn hướng thẳng đứng xuống dưới, làm vận tốc đứng biến đổi theo <code>v_y(t) = v₀·sin(θ) − g·t</code>.</li></ul><h3>2. Ảnh hưởng của môi trường và lực cản</h3><p>Khi xét đến lực cản không khí hoặc thay đổi hành tinh (Trái Đất, Mặt Trăng, Sao Hỏa), quỹ đạo và tầm bay xa thay đổi rõ rệt. Hãy thử ngay 5 ví dụ Cơ học trong <strong>Phòng thí nghiệm 3D</strong>.</p>",
      "authorId": "u-gv-1",
      "status": "published",
      "updatedAt": "2026-11-20T09:00:00Z"
    },
    {
      "id": "l-mech-2",
      "courseId": "c-phys101",
      "topicId": "t-mechanics",
      "title": "Bài 2: Phân tích biểu đồ lực tự do (FBD) trên mặt phẳng nghiêng",
      "summary": "Cách chiếu hệ lực lên hệ trục tọa độ gắn với mặt phẳng nghiêng và xác định điều kiện trượt của vật.",
      "durationMin": 40,
      "simId": "sim-mech-4",
      "formulas": [
        {
          "name": "Phân tích trọng lực",
          "expression": "P_x = m·g·sin(α)  |  P_y = m·g·cos(α)",
          "note": "α là góc nghiêng mặt phẳng"
        },
        {
          "name": "Phản lực & Ma sát cực đại",
          "expression": "N = m·g·cos(α)  |  F_ms,max = μ·N",
          "note": "μ là hệ số ma sát"
        },
        {
          "name": "Gia tốc trượt",
          "expression": "a = g·(sin(α) − μ·cos(α))",
          "note": "Khi tan(α) > μ"
        }
      ],
      "content": "<h3>1. Chọn hệ trục tọa độ tối ưu</h3><p>Khi khảo sát vật khối lượng <strong>m</strong> đặt trên mặt phẳng nghiêng góc <strong>α</strong>, ta chọn trục <code>Ox</code> song song với mặt nghiêng hướng xuống dưới và trục <code>Oy</code> vuông góc hướng lên trên. Cách chọn này giúp phản lực <strong>N</strong> và lực ma sát <strong>F_ms</strong> nằm trọn trên hai trục.</p><h3>2. Điều kiện cân bằng và trượt</h3><p>Vật chỉ bắt đầu trượt xuống khi thành phần kéo song song <code>P_x = mg·sin(α)</code> vượt quá lực ma sát nghỉ cực đại <code>μ·mg·cos(α)</code>, tương đương <code>tan(α) > μ</code>.</p>",
      "authorId": "u-gv-1",
      "status": "published",
      "updatedAt": "2026-11-21T14:30:00Z"
    },
    {
      "id": "l-thermo-1",
      "courseId": "c-phys102",
      "topicId": "t-thermo",
      "title": "Bài 3: Khí lý tưởng & Nguyên lý I Nhiệt động lực học",
      "summary": "Phương trình Clapeyron-Mendeleev và sự bảo toàn năng lượng giữa nhiệt lượng, công và nội năng.",
      "durationMin": 30,
      "simId": "sim-thermo-1",
      "formulas": [
        {
          "name": "Phương trình trạng thái",
          "expression": "p · V = n · R · T",
          "note": "R = 8.314 J/(mol·K), T tính theo Kelvin"
        },
        {
          "name": "Nguyên lý I NĐLH",
          "expression": "ΔU = Q + A  (hoặc Q = ΔU + A')",
          "note": "A' là công khí thực hiện"
        },
        {
          "name": "Vận tốc căn quân phương",
          "expression": "v_rms = √(3·R·T / M)",
          "note": "Tăng nhiệt độ làm phân tử chuyển động nhanh hơn"
        }
      ],
      "content": "<h3>1. Thuyết động học phân tử</h3><p>Nhiệt độ tuyệt đối <strong>T</strong> của một khối khí lý tưởng là thước đo trực tiếp động năng tịnh tiến trung bình của các phân tử khí chuyển động hỗn loạn không ngừng: <code>E_đ = (3/2)·k_B·T</code>.</p><h3>2. Các đẳng quá trình trong xi-lanh 3D</h3><p>Trong mô phỏng Nhiệt học 3D, bạn có thể quan sát trực tiếp tốc độ va chạm của 42 phân tử khí và chiều cao piston thay đổi trong các quá trình Đẳng tích, Đẳng áp, Đẳng nhiệt và Đoạn nhiệt.</p>",
      "authorId": "u-gv-1",
      "status": "published",
      "updatedAt": "2026-11-22T10:15:00Z"
    },
    {
      "id": "l-thermo-2",
      "courseId": "c-phys102",
      "topicId": "t-thermo",
      "title": "Bài 4: Nguyên lý II Nhiệt động lực học & Chu trình Carnot",
      "summary": "Chiều diễn biến tự nhiên của quá trình nhiệt, khái niệm Entropy và giới hạn hiệu suất động cơ nhiệt.",
      "durationMin": 35,
      "simId": "sim-thermo-5",
      "formulas": [
        {
          "name": "Hiệu suất động cơ nhiệt",
          "expression": "H = A' / Q₁ = 1 − (Q₂ / Q₁)",
          "note": "Q₁: nhiệt nhận nguồn nóng"
        },
        {
          "name": "Hiệu suất Carnot",
          "expression": "H_max = 1 − (T₂ / T₁)",
          "note": "T₁, T₂ tính theo độ K"
        },
        {
          "name": "Độ biến thiên Entropy",
          "expression": "ΔS ≥ ∫ (δQ / T) ⇒ Hệ cô lập (δQ = 0): ΔS ≥ 0",
          "note": "Với hệ cô lập"
        }
      ],
      "content": "<h3>1. Giới hạn của động cơ nhiệt</h3><p>Không thể chế tạo một động cơ nhiệt hoạt động tuần hoàn có thể chuyển hóa hoàn toàn nhiệt lượng nhận từ một nguồn nóng thành công cơ học mà không tỏa ra một phần nhiệt cho nguồn lạnh.</p><h3>2. Chu trình Carnot lý tưởng</h3><p>Gồm hai quá trình đẳng nhiệt và hai quá trình đoạn nhiệt thuận nghịch xen kẽ nhau. Mọi động cơ nhiệt thực tế hoạt động giữa hai nguồn nhiệt <code>T₁</code> và <code>T₂</code> đều có hiệu suất nhỏ hơn hiệu suất Carnot <code>1 - T₂/T₁</code>.</p>",
      "authorId": "u-gv-1",
      "status": "published",
      "updatedAt": "2026-11-23T11:00:00Z"
    },
    {
      "id": "l-elec-1",
      "courseId": "c-phys103",
      "topicId": "t-electric",
      "title": "Bài 5: Dòng điện không đổi, Định luật Ohm & Công suất mạch điện",
      "summary": "Quan sát chuyển động trôi của electron tự do, mối liên hệ U-I-R và độ sáng bóng đèn theo công suất tiêu thụ.",
      "durationMin": 40,
      "simId": "sim-elec-1",
      "formulas": [
        {
          "name": "Định luật Ohm cho đoạn mạch",
          "expression": "I = U / R_tđ",
          "note": "I (A), U (V), R (Ω)"
        },
        {
          "name": "Công suất tiêu thụ trên đèn",
          "expression": "P = U_đèn · I = I² · R_đèn",
          "note": "Độ sáng tỉ lệ thuận với P"
        },
        {
          "name": "Định luật Joule-Lenz",
          "expression": "Q = I² · R · t",
          "note": "Nhiệt lượng tỏa ra trên điện trở"
        }
      ],
      "content": "<h3>1. Bản chất dòng điện trong kim loại</h3><p>Trong dây dẫn kim loại, hạt tải điện là các <strong>electron tự do</strong> mang điện tích âm. Khi đóng công tắc tạo hiệu điện thế <strong>U</strong> giữa hai cực nguồn, electron dịch chuyển có hướng từ cực âm sang cực dương — ngược với chiều dòng điện quy ước.</p><h3>2. Điều chỉnh độ sáng bóng đèn</h3><p>Khi giảm biến trở <code>R</code> hoặc tăng hiệu điện thế <code>U</code>, vận tốc trôi electron tăng và công suất <code>P = I²·R_đèn</code> tăng mạnh làm dây tóc đèn sáng rực hơn.</p>",
      "authorId": "u-gv-2",
      "status": "published",
      "updatedAt": "2026-11-24T08:45:00Z"
    },
    {
      "id": "l-mag-1",
      "courseId": "c-phys105",
      "topicId": "t-magnetism",
      "title": "Bài 6: Từ trường Nam châm, Ống dây Solenoid & Quy tắc nắm tay phải",
      "summary": "Khám phá đường sức từ khép kín, kim la bàn định hướng và từ trường đều bên trong ống dây mang dòng điện.",
      "durationMin": 40,
      "simId": "sim-mag-1",
      "formulas": [
        {
          "name": "Cảm ứng từ trong Solenoid",
          "expression": "B = μ₀ · (N / L) · I",
          "note": "μ₀ = 4π × 10⁻⁷ T·m/A"
        },
        {
          "name": "Từ thông qua tiết diện S",
          "expression": "Φ = B · S · cos(α)",
          "note": "Đơn vị Weber (Wb)"
        },
        {
          "name": "Quy tắc nắm tay phải",
          "expression": "4 ngón theo chiều I ⇒ Ngón cái chỉ chiều B (cực Bắc)",
          "note": "Đảo chiều I làm đảo cực từ"
        }
      ],
      "content": "<h3>1. Đường sức từ của Nam châm & La bàn</h3><p>Đường sức từ là các đường cong khép kín, bên ngoài nam châm đi ra từ cực Bắc (N, màu đỏ) và đi vào cực Nam (S, màu xanh). Mọi kim la bàn nhỏ đặt trong từ trường đều tự xoay sao cho cực Bắc của kim chỉ đúng hướng của vector cảm ứng từ <code>B</code> tại điểm đó.</p><h3>2. Từ trường của Ống dây Solenoid</h3><p>Khi có dòng điện chạy qua cuộn dây hình trụ (Solenoid), bên trong lòng ống dây hình thành từ trường gần như đều với độ lớn tỷ lệ thuận với mật độ vòng dây <code>N/L</code> và cường độ dòng điện <code>I</code>.</p>",
      "authorId": "u-gv-2",
      "status": "published",
      "updatedAt": "2026-11-26T09:30:00Z"
    },
    {
      "id": "l-mag-2",
      "courseId": "c-phys105",
      "topicId": "t-magnetism",
      "title": "Bài 7: Lực Lorentz & Quỹ đạo hạt mang điện trong từ trường",
      "summary": "Tính lực Lorentz tác dụng lên electron/proton chuyển động, bán kính quỹ đạo tròn và xoắn ốc 3D.",
      "durationMin": 45,
      "simId": "sim-mag-3",
      "formulas": [
        {
          "name": "Công thức Lực Lorentz",
          "expression": "F_L = q · (v × B)  |  F_L = |q|·v·B·sin(α)",
          "note": "Luôn vuông góc với v và B"
        },
        {
          "name": "Bán kính quỹ đạo tròn",
          "expression": "R = (m · v_⊥) / (|q| · B)",
          "note": "Tăng B làm quỹ đạo thu hẹp"
        },
        {
          "name": "Tần số Cyclotron",
          "expression": "ω = (|q| · B) / m",
          "note": "Không phụ thuộc vào vận tốc"
        }
      ],
      "content": "<h3>1. Đặc điểm của Lực Lorentz</h3><p>Vì lực Lorentz luôn vuông góc với vector vận tốc <code>v</code> nên nó đóng vai trò là <strong>lực hướng tâm</strong> làm uốn cong quỹ đạo mà không làm thay đổi độ lớn vận tốc (không sinh công).</p><h3>2. Quỹ đạo tròn và Quỹ đạo xoắn ốc</h3><p>Nếu hạt bay vuông góc với đường sức từ, quỹ đạo là đường tròn đều. Nếu hạt bay hợp với từ trường một góc nghiêng khác 90°, hạt vừa quay tròn vừa tịnh tiến dọc theo đường sức tạo thành đường <strong>xoắn ốc 3D</strong> (nguyên lý bẫy từ trường và hiện tượng cực quang).</p>",
      "authorId": "u-gv-2",
      "status": "published",
      "updatedAt": "2026-11-27T10:15:00Z"
    },
    {
      "id": "l-opt-1",
      "courseId": "c-phys104",
      "topicId": "t-optics",
      "title": "Bài 8: Khúc xạ ánh sáng, Lăng kính & Hiện tượng tán sắc",
      "summary": "Áp dụng định luật Snell qua hai mặt bên của lăng kính, khảo sát phản xạ toàn phần và phổ cầu vồng.",
      "durationMin": 45,
      "simId": "sim-opt-1",
      "formulas": [
        {
          "name": "Định luật khúc xạ Snell",
          "expression": "n₁ · sin(i₁) = n₂ · sin(r₁)",
          "note": "Tại mặt bên thứ nhất"
        },
        {
          "name": "Hệ thức lăng kính",
          "expression": "r₁ + r₂ = A  |  D = i₁ + i₂ − A",
          "note": "A: góc chiết quang, D: góc lệch"
        },
        {
          "name": "Công thức tán sắc Cauchy",
          "expression": "n(λ) = A_c + B_c / λ²",
          "note": "Ánh sáng tím bị lệch nhiều nhất"
        }
      ],
      "content": "<h3>1. Đường đi của tia laser qua lăng kính</h3><p>Khi tia sáng chiếu vào mặt bên thứ nhất của lăng kính chiết suất <strong>n</strong>, tia sáng bị khúc xạ lệch gần pháp tuyến, sau đó gặp mặt bên thứ hai dưới góc tới <code>r₂ = A - r₁</code>. Nếu <code>sin(r₂) > 1/n</code>, tia sáng xảy ra <strong>phản xạ toàn phần</strong> bên trong lăng kính.</p><h3>2. Tán sắc ánh sáng trắng</h3><p>Do chiết suất thủy tinh lớn hơn với bước sóng ngắn, tia tím bị bẻ cong mạnh hơn tia đỏ, tạo nên dải quang phổ liên tục bảy sắc cầu vồng.</p>",
      "authorId": "u-gv-2",
      "status": "published",
      "updatedAt": "2026-11-28T16:10:00Z"
    },
    {
      "id": "l-wave-1",
      "courseId": "c-phys106",
      "topicId": "t-waves",
      "title": "Bài 9: Sóng ngang, Sóng dọc & Phương trình truyền sóng",
      "summary": "Mối liên hệ giữa bước sóng, tần số, tốc độ truyền sóng và phương dao động của phần tử môi trường.",
      "durationMin": 35,
      "simId": "sim-wave-1",
      "formulas": [
        {
          "name": "Tốc độ truyền sóng",
          "expression": "v = λ · f = λ / T",
          "note": "λ: bước sóng (m), f: tần số (Hz)"
        },
        {
          "name": "Phương trình sóng tại điểm M",
          "expression": "u_M(t) = A · cos(ωt − 2πx / λ)",
          "note": "Trễ pha 2πx/λ so với nguồn O"
        },
        {
          "name": "Vận tốc dao động phần tử",
          "expression": "v_y = ∂u/∂t = −ω·A·sin(ωt − kx)",
          "note": "Khác với tốc độ truyền sóng v"
        }
      ],
      "content": "<h3>1. Sóng ngang và Sóng dọc</h3><p><strong>Sóng ngang</strong> có các phần tử môi trường dao động vuông góc với phương truyền sóng (truyền trên dây hoặc mặt nước). <strong>Sóng dọc</strong> có các phần tử dao động dọc theo phương truyền sóng, tạo ra các miền nén và miền dãn xen kẽ (như sóng âm trong không khí).</p><h3>2. Quan sát trên mô hình 3D</h3><p>Trong mô phỏng 3D, bạn có thể theo dõi hạt màu cam dao động thẳng đứng lên-xuống tại chỗ trong khi đỉnh sóng lan truyền sang phải với tốc độ <code>v = λ·f</code>.</p>",
      "authorId": "u-gv-1",
      "status": "published",
      "updatedAt": "2026-12-05T09:30:00Z"
    },
    {
      "id": "l-wave-2",
      "courseId": "c-phys106",
      "topicId": "t-waves",
      "title": "Bài 10: Sóng dừng & Hiện tượng Giao thoa hai nguồn kết hợp",
      "summary": "Điều kiện tạo bụng sóng, nút sóng trên dây và các dãy hypebol cực đại, cực tiểu giao thoa.",
      "durationMin": 40,
      "simId": "sim-wave-4",
      "formulas": [
        {
          "name": "Điều kiện sóng dừng 2 đầu cố định",
          "expression": "L = n · (λ / 2)",
          "note": "n số bụng sóng, n + 1 nút sóng"
        },
        {
          "name": "Cực đại giao thoa (2 nguồn cùng pha)",
          "expression": "d₂ − d₁ = k · λ  (k ∈ ℤ)",
          "note": "Độ lệch pha Δφ = 2kπ"
        },
        {
          "name": "Cực tiểu giao thoa (2 nguồn cùng pha)",
          "expression": "d₂ − d₁ = (k + ½) · λ",
          "note": "Triệt tiêu biên độ hoàn toàn"
        }
      ],
      "content": "<h3>1. Sóng dừng trên dây</h3><p>Sự giao thoa giữa sóng tới và sóng phản xạ trên cùng một sợi dây tạo ra các <strong>nút sóng</strong> đứng yên hoàn toàn và các <strong>bụng sóng</strong> dao động với biên độ cực đại.</p><h3>2. Giao thoa sóng mặt nước 3D</h3><p>Hai nguồn kết hợp S₁, S₂ phát ra các gợn sóng tròn chồng chất lên nhau. Khi hai nguồn cùng pha, đường trung trực là cực đại giao thoa; khi hai nguồn ngược pha (Δφ = π), đường trung trực trở thành cực tiểu đứng yên.</p>",
      "authorId": "u-gv-1",
      "status": "published",
      "updatedAt": "2026-12-05T09:35:00Z"
    }
  ],
  "simulations": [
    {
      "id": "sim-mech-1",
      "type": "projectile",
      "topicId": "t-mechanics",
      "title": "VD 1: Ném xiên chuẩn trên Trái Đất (θ = 45°)",
      "description": "Khảo sát tầm xa cực đại khi ném vật góc 45° trong trường trọng lực Trái Đất (g = 9.81 m/s² hướng thẳng xuống).",
      "difficulty": "Cơ bản",
      "formulaText": "R = v₀²·sin(2θ)/g  |  g luôn hướng xuống (0, −g)",
      "defaultParams": {
        "v0": 22,
        "angle": 45,
        "h0": 2,
        "g": 9.81,
        "drag": 0
      },
      "authorId": "u-gv-1",
      "runsCount": 428,
      "status": "published"
    },
    {
      "id": "sim-mech-2",
      "type": "projectile",
      "topicId": "t-mechanics",
      "title": "VD 2: Ném vật trên Mặt Trăng (g = 1.62 m/s²)",
      "description": "Trọng lực yếu gấp 6 lần Trái Đất (mũi tên đỏ ngắn lại) khiến vật bay xa và cao vượt trội trong chân không.",
      "difficulty": "Cơ bản",
      "formulaText": "g_Moon = 1.62 m/s² ≈ g_Earth / 6",
      "defaultParams": {
        "v0": 13,
        "angle": 45,
        "h0": 1,
        "g": 1.62,
        "drag": 0
      },
      "authorId": "u-gv-1",
      "runsCount": 215,
      "status": "published"
    },
    {
      "id": "sim-mech-3",
      "type": "projectile",
      "topicId": "t-mechanics",
      "title": "VD 3: Ném xiên có lực cản không khí mạnh",
      "description": "Quan sát quỹ đạo parabol bị bóp méo bất đối xứng và tầm xa giảm mạnh khi hệ số cản không khí k = 0.035.",
      "difficulty": "Trung bình",
      "formulaText": "a = g − k·v·v  (Quỹ đạo bất đối xứng)",
      "defaultParams": {
        "v0": 28,
        "angle": 50,
        "h0": 2,
        "g": 9.81,
        "drag": 0.035
      },
      "authorId": "u-gv-1",
      "runsCount": 184,
      "status": "published"
    },
    {
      "id": "sim-mech-4",
      "type": "fbd",
      "topicId": "t-mechanics",
      "title": "VD 4: Biểu đồ lực 3D — Vật trượt trên dốc nghiêng",
      "description": "Khi góc nghiêng α = 32° và ma sát μ = 0.22 (tan α > μ), hợp lực kéo Px thắng Fms làm vật trượt nhanh dần đều.",
      "difficulty": "Cơ bản",
      "formulaText": "a = g(sin α − μ cos α) > 0",
      "defaultParams": {
        "angle": 32,
        "mass": 6,
        "mu": 0.22,
        "g": 9.81,
        "showComponents": true
      },
      "authorId": "u-gv-1",
      "runsCount": 365,
      "status": "published"
    },
    {
      "id": "sim-mech-5",
      "type": "fbd",
      "topicId": "t-mechanics",
      "title": "VD 5: Biểu đồ lực 3D — Vật cân bằng tĩnh trên dốc nhám",
      "description": "Khi dốc thoải α = 20° và ma sát lớn μ = 0.55 (tan α ≤ μ), ma sát nghỉ cân bằng đúng với Px giúp vật đứng yên.",
      "difficulty": "Trung bình",
      "formulaText": "tan(α) ≤ μ  ⇒  F_ms,nghỉ = P_x  (a = 0)",
      "defaultParams": {
        "angle": 20,
        "mass": 8,
        "mu": 0.55,
        "g": 9.81,
        "showComponents": true
      },
      "authorId": "u-gv-1",
      "runsCount": 198,
      "status": "published"
    },
    {
      "id": "sim-thermo-1",
      "type": "thermo",
      "topicId": "t-thermo",
      "title": "VD 1: Đun nóng khí Đẳng tích (V = 10 L, T = 500 K)",
      "description": "Giữ cố định piston (V không đổi), tăng nhiệt độ T làm phân tử chuyển động nhanh hơn và cột áp suất tăng cao.",
      "difficulty": "Cơ bản",
      "formulaText": "p / T = const  (V = const, Đẳng tích)",
      "defaultParams": {
        "process": "isochoric",
        "temperature": 500,
        "volume": 10,
        "moles": 1.5,
        "coldTemp": 300
      },
      "authorId": "u-gv-1",
      "runsCount": 264,
      "status": "published"
    },
    {
      "id": "sim-thermo-2",
      "type": "thermo",
      "topicId": "t-thermo",
      "title": "VD 2: Giãn nở khí Đẳng áp sinh công (Định luật Charles)",
      "description": "Ở áp suất không đổi, khi nung nóng tới 540 K, thể tích xi-lanh tự động giãn nở đẩy piston đi lên sinh công cơ học.",
      "difficulty": "Cơ bản",
      "formulaText": "V / T = const  |  A' = p · ΔV",
      "defaultParams": {
        "process": "isobaric",
        "temperature": 540,
        "volume": 15,
        "moles": 1.5,
        "coldTemp": 300
      },
      "authorId": "u-gv-1",
      "runsCount": 212,
      "status": "published"
    },
    {
      "id": "sim-thermo-3",
      "type": "thermo",
      "topicId": "t-thermo",
      "title": "VD 3: Nén khí Đẳng nhiệt — Định luật Boyle (V = 5 L)",
      "description": "Giữ nhiệt độ không đổi ở 300 K và nén thể tích xuống còn 5 L, mật độ va chạm tăng gấp đôi làm áp suất tăng vọt.",
      "difficulty": "Cơ bản",
      "formulaText": "p₁ · V₁ = p₂ · V₂  (ΔU = 0)",
      "defaultParams": {
        "process": "isothermal",
        "temperature": 300,
        "volume": 5,
        "moles": 1.5,
        "coldTemp": 300
      },
      "authorId": "u-gv-1",
      "runsCount": 195,
      "status": "published"
    },
    {
      "id": "sim-thermo-4",
      "type": "thermo",
      "topicId": "t-thermo",
      "title": "VD 4: Làm lạnh sâu khí lý tưởng (T = 130 K)",
      "description": "Hạ nhiệt độ xuống 130 K, các phân tử chuyển sang màu xanh lạnh, vận tốc v_rms giảm mạnh và áp suất hạ thấp.",
      "difficulty": "Trung bình",
      "formulaText": "v_rms = √(3RT/M)  |  E_đ = (3/2)k_B·T",
      "defaultParams": {
        "process": "adiabatic",
        "temperature": 130,
        "volume": 12,
        "moles": 1.5,
        "coldTemp": 130
      },
      "authorId": "u-gv-1",
      "runsCount": 156,
      "status": "published"
    },
    {
      "id": "sim-thermo-5",
      "type": "thermo",
      "topicId": "t-thermo",
      "title": "VD 5: Động cơ nhiệt Chu trình Carnot (600K – 300K)",
      "description": "Piston thực hiện chu trình 4 kỳ giãn-nén tuần hoàn giữa nguồn nóng 600 K và nguồn lạnh 300 K đạt hiệu suất tối đa 50%.",
      "difficulty": "Nâng cao",
      "formulaText": "H_Carnot = 1 − T₂ / T₁ = 50%",
      "defaultParams": {
        "process": "carnot",
        "temperature": 600,
        "volume": 12,
        "moles": 1.5,
        "coldTemp": 300
      },
      "authorId": "u-gv-1",
      "runsCount": 278,
      "status": "published"
    },
    {
      "id": "sim-elec-1",
      "type": "circuit",
      "topicId": "t-electric",
      "title": "VD 1: Mạch kín & Định luật Ohm (12V, R = 8Ω)",
      "description": "Click trực tiếp công tắc K, pin hoặc biến trở trên 3D/2D để quan sát dòng điện và độ sáng đèn.",
      "difficulty": "Cơ bản",
      "formulaText": "I = U / (R + R_đèn)",
      "defaultParams": {
        "mode": "ohm",
        "voltage": 12,
        "resistance": 8,
        "bulbResistance": 6,
        "internalR": 0,
        "topology": "series",
        "switchClosed": true,
        "showConventional": false
      },
      "authorId": "u-gv-2",
      "runsCount": 312,
      "status": "published"
    },
    {
      "id": "sim-elec-2",
      "type": "circuit",
      "topicId": "t-electric",
      "title": "VD 2: Vật dẫn & Vật cách điện (5 mẫu vật liệu)",
      "description": "Thử lần lượt Đồng, Kẹp thép, Ruột chì, Gỗ khô và Tẩy cao su đặt giữa hai tiếp điểm.",
      "difficulty": "Cơ bản",
      "formulaText": "I = U / (R_đèn + R_mẫu)",
      "defaultParams": {
        "mode": "conductor",
        "material": "rubber",
        "switchClosed": true
      },
      "authorId": "u-gv-2",
      "runsCount": 204,
      "status": "published"
    },
    {
      "id": "sim-elec-3",
      "type": "circuit",
      "topicId": "t-electric",
      "title": "VD 3: Mạch 2 bóng đèn (Nối tiếp vs Song song)",
      "description": "Click Đèn 1 để giả lập tháo/cháy bóng và so sánh độ sáng ở mạch nối tiếp và song song.",
      "difficulty": "Cơ bản",
      "formulaText": "R_nt = R₁ + R₂  |  1/R_ss = 1/R₁ + 1/R₂",
      "defaultParams": {
        "mode": "dual-bulb",
        "voltage": 12,
        "topology": "parallel",
        "bulb1Removed": false,
        "switchClosed": true
      },
      "authorId": "u-gv-2",
      "runsCount": 168,
      "status": "published"
    },
    {
      "id": "sim-elec-4",
      "type": "circuit",
      "topicId": "t-electric",
      "title": "VD 4: Ghép nguồn Pin AA (Nối tiếp & Song song)",
      "description": "So sánh 1 Pin (1.5V), 2 Pin nối tiếp (3V, sáng mạnh) và 2 Pin song song (1.5V, chạy lâu gấp đôi).",
      "difficulty": "Cơ bản",
      "formulaText": "t = Dung lượng (mAh) ÷ I_pin (mA)",
      "defaultParams": {
        "mode": "cells",
        "cellConfig": "parallel",
        "switchClosed": true
      },
      "authorId": "u-gv-2",
      "runsCount": 142,
      "status": "published"
    },
    {
      "id": "sim-elec-5",
      "type": "circuit",
      "topicId": "t-electric",
      "title": "VD 5: Dòng AC & DC — 2 LED Đỏ/Xanh & Dao động ký",
      "description": "Máy phát xoay chiều AC làm 2 LED ngược chiều nhấp nháy luân phiên như đèn cảnh báo, kèm màn hình sóng sin 3D.",
      "difficulty": "Trung bình",
      "formulaText": "u(t) = U₀·sin(2π·f·t)",
      "defaultParams": {
        "mode": "ac-dc",
        "sourceType": "ac",
        "acFreq": 1,
        "switchClosed": true
      },
      "authorId": "u-gv-2",
      "runsCount": 189,
      "status": "published"
    },
    {
      "id": "sim-mag-1",
      "type": "magnetism",
      "topicId": "t-magnetism",
      "title": "VD 1: Từ trường Nam châm thẳng & 12 Kim la bàn 3D",
      "description": "Quan sát các vòng đường sức từ khép kín đi ra từ cực Bắc (Đỏ) vào cực Nam (Xanh) và 12 kim la bàn tự xoay theo tiếp tuyến.",
      "difficulty": "Cơ bản",
      "formulaText": "Đường sức từ: Ra Bắc (N) → Vào Nam (S)",
      "defaultParams": {
        "mode": "bar",
        "fieldB": 1.2,
        "currentI": 8,
        "turnsN": 12,
        "chargeQ": -1,
        "speedV": 6,
        "pitchAngle": 0
      },
      "authorId": "u-gv-2",
      "runsCount": 245,
      "status": "published"
    },
    {
      "id": "sim-mag-2",
      "type": "magnetism",
      "topicId": "t-magnetism",
      "title": "VD 2: Ống dây Solenoid tạo từ trường (I = +8 A)",
      "description": "Dòng điện chạy qua 12 vòng dây đồng tạo từ trường giống hệt nam châm thẳng; áp dụng quy tắc nắm tay phải xác định cực Bắc.",
      "difficulty": "Cơ bản",
      "formulaText": "B = μ₀ · (N / L) · I",
      "defaultParams": {
        "mode": "solenoid",
        "fieldB": 1.2,
        "currentI": 8,
        "turnsN": 12,
        "chargeQ": -1,
        "speedV": 6,
        "pitchAngle": 0
      },
      "authorId": "u-gv-2",
      "runsCount": 198,
      "status": "published"
    },
    {
      "id": "sim-mag-3",
      "type": "magnetism",
      "topicId": "t-magnetism",
      "title": "VD 3: Lực Lorentz uốn cong Electron thành quỹ đạo tròn",
      "description": "Electron (q < 0) bay vuông góc vào vùng từ trường đều B hướng lên (+Y), chịu lực Lorentz (xanh lá) luôn hướng vào tâm.",
      "difficulty": "Trung bình",
      "formulaText": "F_L = q·(v × B)  |  R = m·v / (|q|·B)",
      "defaultParams": {
        "mode": "lorentz",
        "fieldB": 1.4,
        "currentI": 8,
        "turnsN": 12,
        "chargeQ": -1,
        "speedV": 6,
        "pitchAngle": 0
      },
      "authorId": "u-gv-2",
      "runsCount": 276,
      "status": "published"
    },
    {
      "id": "sim-mag-4",
      "type": "magnetism",
      "topicId": "t-magnetism",
      "title": "VD 4: Quỹ đạo xoắn ốc 3D của Proton trong bẫy từ trường",
      "description": "Proton (q > 0) bay vào từ trường với góc nâng 35° vừa quay tròn ngược chiều electron vừa tịnh tiến theo trục từ trường.",
      "difficulty": "Nâng cao",
      "formulaText": "v_⊥ = v·cos(α)  |  v_∥ = v·sin(α) ⇒ Xoắn ốc 3D",
      "defaultParams": {
        "mode": "lorentz",
        "fieldB": 1.6,
        "currentI": 8,
        "turnsN": 12,
        "chargeQ": 1,
        "speedV": 7,
        "pitchAngle": 35
      },
      "authorId": "u-gv-2",
      "runsCount": 221,
      "status": "published"
    },
    {
      "id": "sim-mag-5",
      "type": "magnetism",
      "topicId": "t-magnetism",
      "title": "VD 5: Đảo chiều dòng điện Solenoid (I = −10 A) — La bàn quay 180°",
      "description": "Đổi chiều dòng điện qua ống dây 16 vòng sang âm (−10 A), toàn bộ cực từ và 12 kim la bàn lập tức đảo ngược hướng.",
      "difficulty": "Trung bình",
      "formulaText": "Đảo chiều I ⇒ Đảo chiều B (Cực N ↔ Cực S)",
      "defaultParams": {
        "mode": "solenoid",
        "fieldB": 1.5,
        "currentI": -10,
        "turnsN": 16,
        "chargeQ": -1,
        "speedV": 6,
        "pitchAngle": 0
      },
      "authorId": "u-gv-2",
      "runsCount": 164,
      "status": "published"
    },
    {
      "id": "sim-opt-1",
      "type": "optics",
      "topicId": "t-optics",
      "title": "VD 1: Tia Laser Xanh lục (532nm) qua Lăng kính Thủy tinh Crown",
      "description": "Kiểm chứng định luật Snell và đo góc lệch D khi chiếu tia laser đơn sắc qua lăng kính thủy tinh Crown (n = 1.52).",
      "difficulty": "Cơ bản",
      "formulaText": "n₁ sin(i₁) = n₂ sin(r₁)  |  D = i₁ + i₂ − A",
      "defaultParams": {
        "incidence": 42,
        "ior": 1.52,
        "apexAngle": 60,
        "wavelength": 532,
        "whiteLight": false
      },
      "authorId": "u-gv-2",
      "runsCount": 289,
      "status": "published"
    },
    {
      "id": "sim-opt-2",
      "type": "optics",
      "topicId": "t-optics",
      "title": "VD 2: Tán sắc ánh sáng trắng 7 màu qua Thủy tinh chì",
      "description": "Chiếu chùm sáng trắng qua lăng kính thủy tinh chì (n = 1.66) để tách thành 7 tia màu cầu vồng trên màn hứng quang phổ.",
      "difficulty": "Trung bình",
      "formulaText": "n(λ) = A_c + B_c / λ²  (n_tím > n_đỏ)",
      "defaultParams": {
        "incidence": 48,
        "ior": 1.66,
        "apexAngle": 60,
        "wavelength": 550,
        "whiteLight": true
      },
      "authorId": "u-gv-2",
      "runsCount": 310,
      "status": "published"
    },
    {
      "id": "sim-opt-3",
      "type": "optics",
      "topicId": "t-optics",
      "title": "VD 3: Phản xạ toàn phần trong Lăng kính Kim cương (n = 2.42)",
      "description": "Chiết suất rất cao (n = 2.42) làm góc giới hạn i_gh ≈ 24.4°, tia sáng bị phản xạ toàn phần bên trong lăng kính.",
      "difficulty": "Nâng cao",
      "formulaText": "sin(i_gh) = 1 / n  (Với n = 2.42 ⇒ i_gh ≈ 24.4°)",
      "defaultParams": {
        "incidence": 30,
        "ior": 2.42,
        "apexAngle": 60,
        "wavelength": 488,
        "whiteLight": false
      },
      "authorId": "u-gv-2",
      "runsCount": 234,
      "status": "published"
    },
    {
      "id": "sim-opt-4",
      "type": "optics",
      "topicId": "t-optics",
      "title": "VD 4: Tia Laser Đỏ (660nm) qua Lăng kính Nước (n = 1.33)",
      "description": "Chiết suất nhỏ (n = 1.33) và bước sóng dài 660 nm giúp góc lệch D nhỏ hơn đáng kể so với thủy tinh.",
      "difficulty": "Cơ bản",
      "formulaText": "n_nước = 1.33  |  λ_đỏ = 660 nm",
      "defaultParams": {
        "incidence": 40,
        "ior": 1.33,
        "apexAngle": 55,
        "wavelength": 660,
        "whiteLight": false
      },
      "authorId": "u-gv-2",
      "runsCount": 148,
      "status": "published"
    },
    {
      "id": "sim-opt-5",
      "type": "optics",
      "topicId": "t-optics",
      "title": "VD 5: Tia Laser Tím (410nm) góc chiết quang lớn A = 70°",
      "description": "Kết hợp bước sóng ngắn nhất vùng khả kiến (410 nm) và góc đỉnh A = 70° tạo góc lệch cực lớn về đáy lăng kính.",
      "difficulty": "Trung bình",
      "formulaText": "r₁ + r₂ = A = 70°  |  λ_tím = 410 nm",
      "defaultParams": {
        "incidence": 52,
        "ior": 1.56,
        "apexAngle": 70,
        "wavelength": 410,
        "whiteLight": false
      },
      "authorId": "u-gv-2",
      "runsCount": 172,
      "status": "published"
    },
    {
      "id": "sim-wave-1",
      "type": "waves",
      "topicId": "t-waves",
      "title": "VD 1: Sóng ngang cơ học truyền trên dây 3D",
      "description": "Quan sát 45 phần tử dây dao động vuông góc với phương truyền sóng và vector vận tốc tức thời của hạt tham chiếu.",
      "difficulty": "Cơ bản",
      "formulaText": "y(x,t) = A·sin(kx − ωt)  |  v = λ · f",
      "defaultParams": {
        "mode": "transverse",
        "amplitude": 1.2,
        "frequency": 1.2,
        "wavelength": 4,
        "harmonic": 3,
        "sourceDist": 4.5,
        "phaseDiff": 0
      },
      "authorId": "u-gv-1",
      "runsCount": 210,
      "status": "published"
    },
    {
      "id": "sim-wave-2",
      "type": "waves",
      "topicId": "t-waves",
      "title": "VD 2: Sóng dọc (Sóng âm) — Miền nén & Miền dãn",
      "description": "Các lớp phân tử khí trong ống âm học dao động dọc theo phương truyền, tô màu miền nén (vàng cam) và miền dãn (xanh dương).",
      "difficulty": "Cơ bản",
      "formulaText": "u(x,t) = A·sin(kx − ωt)  (Phần tử ∥ Phương truyền)",
      "defaultParams": {
        "mode": "longitudinal",
        "amplitude": 1,
        "frequency": 1,
        "wavelength": 4.5,
        "harmonic": 3,
        "sourceDist": 4.5,
        "phaseDiff": 0
      },
      "authorId": "u-gv-1",
      "runsCount": 185,
      "status": "published"
    },
    {
      "id": "sim-wave-3",
      "type": "waves",
      "topicId": "t-waves",
      "title": "VD 3: Sóng dừng bậc 3 trên dây hai đầu cố định",
      "description": "Hình thành 3 bụng sóng dao động mạnh và 4 nút sóng màu đỏ đứng yên tuyệt đối khi chiều dài dây L = 3·(λ/2).",
      "difficulty": "Trung bình",
      "formulaText": "L = n·(λ/2)  ⇒  n = 3 bụng, n+1 = 4 nút",
      "defaultParams": {
        "mode": "standing",
        "amplitude": 1.1,
        "frequency": 1.4,
        "wavelength": 4,
        "harmonic": 3,
        "sourceDist": 4.5,
        "phaseDiff": 0
      },
      "authorId": "u-gv-1",
      "runsCount": 240,
      "status": "published"
    },
    {
      "id": "sim-wave-4",
      "type": "waves",
      "topicId": "t-waves",
      "title": "VD 4: Giao thoa sóng mặt nước 3D (2 nguồn cùng pha)",
      "description": "Chồng chất sóng từ hai nguồn kết hợp S₁, S₂ cùng pha tạo các dãy vân cực đại (sáng rực) và cực tiểu hypebol đối xứng.",
      "difficulty": "Trung bình",
      "formulaText": "d₂ − d₁ = k·λ (Cực đại)  |  Δφ = 0°",
      "defaultParams": {
        "mode": "interference",
        "amplitude": 1,
        "frequency": 1.4,
        "wavelength": 2,
        "harmonic": 3,
        "sourceDist": 4.5,
        "phaseDiff": 0
      },
      "authorId": "u-gv-1",
      "runsCount": 295,
      "status": "published"
    },
    {
      "id": "sim-wave-5",
      "type": "waves",
      "topicId": "t-waves",
      "title": "VD 5: Giao thoa hai nguồn ngược pha (Δφ = 180°)",
      "description": "Đảo pha nguồn S₂ sang ngược pha 180° làm toàn bộ đường trung trực giữa hai nguồn trở thành vân cực tiểu triệt tiêu.",
      "difficulty": "Nâng cao",
      "formulaText": "Δφ = π (180°) ⇒ Đường trung trực là Cực tiểu",
      "defaultParams": {
        "mode": "interference",
        "amplitude": 1,
        "frequency": 1.4,
        "wavelength": 2,
        "harmonic": 3,
        "sourceDist": 4.5,
        "phaseDiff": 180
      },
      "authorId": "u-gv-1",
      "runsCount": 176,
      "status": "published"
    }
  ],
  "flashcards": [
    {
      "id": "fc-1",
      "topicId": "t-mechanics",
      "front": "Trong chuyển động ném xiên từ mặt đất (bỏ qua lực cản), góc ném nào cho tầm bay xa cực đại?",
      "back": "Góc ném θ = 45° cho tầm xa lớn nhất vì sin(2θ) đạt cực đại bằng 1 tại 2θ = 90°.",
      "formula": "R_max = v₀² / g",
      "hint": "Xét hàm lượng giác sin(2θ)"
    },
    {
      "id": "fc-2",
      "topicId": "t-mechanics",
      "front": "Điều kiện để một vật bắt đầu trượt xuống trên mặt phẳng nghiêng góc α có hệ số ma sát nghỉ μ?",
      "back": "Thành phần trọng lực song song mặt nghiêng phải lớn hơn lực ma sát nghỉ cực đại: mg·sin(α) > μ·mg·cos(α).",
      "formula": "tan(α) > μ",
      "hint": "Rút gọn mg ở hai vế"
    },
    {
      "id": "fc-3",
      "topicId": "t-mechanics",
      "front": "Vector gia tốc trọng trường g trong chuyển động ném xiên luôn có hướng như thế nào?",
      "back": "Luôn hướng thẳng đứng từ trên xuống dưới (theo phương của trọng lực P = m·g), bất kể vật đang bay lên hay rơi xuống.",
      "formula": "a = g = (0, −g)",
      "hint": "Trọng lực Trái Đất hút về tâm"
    },
    {
      "id": "fc-4",
      "topicId": "t-mechanics",
      "front": "Trong con lắc Newton va chạm đàn hồi hoàn toàn giữa hai quả cầu cùng khối lượng, đại lượng nào được bảo toàn?",
      "back": "Cả tổng động lượng và tổng động năng của hệ đều được bảo toàn, khiến quả cầu đang chuyển động truyền toàn bộ vận tốc cho quả cầu đứng yên.",
      "formula": "p₁ + p₂ = const ; W_đ1 + W_đ2 = const",
      "hint": "Đặc trưng của va chạm đàn hồi"
    },
    {
      "id": "fc-5",
      "topicId": "t-thermo",
      "front": "Phương trình trạng thái khí lý tưởng Clapeyron - Mendeleev?",
      "back": "Tích áp suất và thể tích tỉ lệ thuận với số mol và nhiệt độ tuyệt đối của khối khí.",
      "formula": "p · V = n · R · T",
      "hint": "Hằng số khí R = 8.314 J/(mol·K)"
    },
    {
      "id": "fc-6",
      "topicId": "t-thermo",
      "front": "Biểu thức hiệu suất cực đại của động cơ nhiệt chạy theo chu trình Carnot?",
      "back": "Phụ thuộc duy nhất vào nhiệt độ tuyệt đối của nguồn nóng T₁ và nguồn lạnh T₂ (tính bằng Kelvin).",
      "formula": "H_Carnot = 1 − T₂ / T₁",
      "hint": "Luôn nhỏ hơn 100% khi T₂ > 0 K"
    },
    {
      "id": "fc-7",
      "topicId": "t-thermo",
      "front": "Trong quá trình đẳng nhiệt của khí lý tưởng, độ biến thiên nội năng ΔU bằng bao nhiêu?",
      "back": "ΔU = 0 vì nội năng khí lý tưởng chỉ phụ thuộc vào nhiệt độ tuyệt đối T. Toàn bộ nhiệt nhận vào chuyển thành công.",
      "formula": "ΔU = 0  ⇒  Q = A'",
      "hint": "U = (i/2)nRT"
    },
    {
      "id": "fc-8",
      "topicId": "t-thermo",
      "front": "Quá trình đoạn nhiệt (Adiabatic) là gì?",
      "back": "Là quá trình nhiệt động mà hệ không trao đổi nhiệt lượng với môi trường bên ngoài (Q = 0).",
      "formula": "Q = 0  ⇒  ΔU = A ; p·V^(γ) = const",
      "hint": "Cách nhiệt hoàn toàn"
    },
    {
      "id": "fc-9",
      "topicId": "t-electric",
      "front": "So sánh chiều dịch chuyển của hạt electron tự do với chiều dòng điện quy ước trong mạch kín?",
      "back": "Electron mang điện tích âm nên chạy từ cực âm (-) sang cực dương (+) ở mạch ngoài — ngược chiều dòng điện quy ước (+ sang -).",
      "formula": "v_drift ↑↓ I (quy ước)",
      "hint": "Electron tích điện âm"
    },
    {
      "id": "fc-10",
      "topicId": "t-electric",
      "front": "Công thức tính công suất tiêu thụ trên một bóng đèn điện trở R_đèn khi có dòng điện I chạy qua?",
      "back": "Công suất tỉ lệ với bình phương cường độ dòng điện và điện trở của đèn. Tăng dòng gấp đôi làm công suất tăng gấp 4 lần.",
      "formula": "P = U · I = I² · R_đèn = U² / R_đèn",
      "hint": "Đơn vị Watt (W)"
    },
    {
      "id": "fc-11",
      "topicId": "t-electric",
      "front": "Điện trở tương đương của hai điện trở mắc nối tiếp và mắc song song khác nhau thế nào?",
      "back": "Mắc nối tiếp: tổng các điện trở (lớn hơn từng thành phần). Mắc song song: nghịch đảo tổng các nghịch đảo (nhỏ hơn điện trở bé nhất).",
      "formula": "R_nt = R₁ + R₂  |  R_ss = (R₁·R₂)/(R₁ + R₂)",
      "hint": "Phân áp (nối tiếp) vs Phân dòng (song song)"
    },
    {
      "id": "fc-12",
      "topicId": "t-electric",
      "front": "Định luật Kirchhoff thứ nhất (định luật nút mạng) phát biểu điều gì?",
      "back": "Tổng đại số các cường độ dòng điện tại một nút mạch luôn bằng 0 (tổng dòng đi vào bằng tổng dòng đi ra) — hệ quả của bảo toàn điện tích.",
      "formula": "∑ I_vào = ∑ I_ra",
      "hint": "Bảo toàn điện tích tại nút"
    },
    {
      "id": "fc-13",
      "topicId": "t-optics",
      "front": "Phát biểu công thức Định luật khúc xạ ánh sáng Snell?",
      "back": "Tỉ số giữa sin góc tới và sin góc khúc xạ bằng tỉ số nghịch đảo chiết suất hai môi trường.",
      "formula": "n₁ · sin(i) = n₂ · sin(r)",
      "hint": "Góc tính so với đường pháp tuyến"
    },
    {
      "id": "fc-14",
      "topicId": "t-optics",
      "front": "Hai điều kiện để xảy ra hiện tượng phản xạ toàn phần?",
      "back": "1) Ánh sáng truyền từ môi trường chiết quang hơn sang kém chiết quang hơn (n₁ > n₂). 2) Góc tới lớn hơn hoặc bằng góc giới hạn i_gh.",
      "formula": "sin(i_gh) = n₂ / n₁",
      "hint": "Ứng dụng trong cáp quang viễn thông"
    },
    {
      "id": "fc-15",
      "topicId": "t-optics",
      "front": "Khi chiếu ánh sáng trắng qua lăng kính thủy tinh, màu nào bị lệch nhiều nhất và màu nào bị lệch ít nhất?",
      "back": "Ánh sáng Tím (bước sóng ngắn ~400nm) có chiết suất lớn nhất nên bị lệch nhiều nhất; ánh sáng Đỏ (~700nm) bị lệch ít nhất.",
      "formula": "n_tím > n_đỏ  ⇒  D_tím > D_đỏ",
      "hint": "Thứ tự: Đỏ - Cam - Vàng - Lục - Lam - Chàm - Tím"
    },
    {
      "id": "fc-16",
      "topicId": "t-optics",
      "front": "Công thức tính góc lệch D của tia sáng đơn sắc đi qua lăng kính có góc chiết quang A?",
      "back": "Góc lệch bằng tổng góc tới và góc ló trừ đi góc chiết quang A của lăng kính.",
      "formula": "D = i₁ + i₂ − A",
      "hint": "Với r₁ + r₂ = A"
    },
    {
      "id": "fc-17",
      "topicId": "t-magnetism",
      "front": "Bên ngoài một thanh nam châm thẳng, đường sức từ có chiều như thế nào?",
      "back": "Các đường sức từ là đường cong khép kín, bên ngoài nam châm đi ra từ cực Bắc (N) và đi vào cực Nam (S).",
      "formula": "Ra Bắc (N) → Vào Nam (S)",
      "hint": "Kim la bàn chỉ đúng hướng đường sức"
    },
    {
      "id": "fc-18",
      "topicId": "t-magnetism",
      "front": "Công thức tính độ lớn cảm ứng từ bên trong lòng ống dây Solenoid dài L có N vòng dây?",
      "back": "Cảm ứng từ tỉ lệ thuận với mật độ vòng dây (N/L) và cường độ dòng điện I chạy qua ống dây.",
      "formula": "B = μ₀ · (N / L) · I",
      "hint": "μ₀ = 4π × 10⁻⁷ T·m/A"
    },
    {
      "id": "fc-19",
      "topicId": "t-magnetism",
      "front": "Lực Lorentz tác dụng lên hạt điện tích q chuyển động với vận tốc v trong từ trường B có sinh công không?",
      "back": "Không! Lực Lorentz luôn vuông góc với vector vận tốc v nên công suất tức thời bằng 0, chỉ làm đổi hướng chuyển động.",
      "formula": "F_L = q(v × B) ⊥ v  ⇒  A = 0",
      "hint": "Đóng vai trò lực hướng tâm"
    },
    {
      "id": "fc-20",
      "topicId": "t-magnetism",
      "front": "Bán kính quỹ đạo tròn của hạt mang điện bay vuông góc vào từ trường đều B phụ thuộc thế nào vào B?",
      "back": "Bán kính R tỷ lệ nghịch với độ lớn cảm ứng từ B và điện tích |q|, tỷ lệ thuận với động lượng m·v.",
      "formula": "R = (m · v) / (|q| · B)",
      "hint": "Tăng từ trường B thì vòng quay thu nhỏ lại"
    },
    {
      "id": "fc-21",
      "topicId": "t-waves",
      "front": "Phân biệt sự khác nhau cơ bản giữa sóng ngang và sóng dọc?",
      "back": "Sóng ngang có phần tử dao động vuông góc phương truyền sóng; sóng dọc có phần tử dao động trùng phương truyền sóng.",
      "formula": "Sóng ngang: u ⊥ v  |  Sóng dọc: u ∥ v",
      "hint": "Sóng âm là sóng dọc"
    },
    {
      "id": "fc-22",
      "topicId": "t-waves",
      "front": "Công thức liên hệ giữa tốc độ truyền sóng v, bước sóng λ và tần số f?",
      "back": "Bước sóng là quãng đường sóng truyền được trong một chu kỳ T, nên v = λ/T = λ·f.",
      "formula": "v = λ · f = λ / T",
      "hint": "Đơn vị v là m/s"
    },
    {
      "id": "fc-23",
      "topicId": "t-waves",
      "front": "Điều kiện để có sóng dừng trên dây chiều dài L có hai đầu cố định?",
      "back": "Chiều dài dây bằng một số nguyên lần nửa bước sóng; khi đó xuất hiện n bụng sóng và n + 1 nút sóng.",
      "formula": "L = n · (λ / 2)  (n = 1, 2, 3...)",
      "hint": "Khoảng cách 2 nút liên tiếp là λ/2"
    },
    {
      "id": "fc-24",
      "topicId": "t-waves",
      "front": "Trong giao thoa hai nguồn cùng pha, điều kiện hiệu đường đi d₂ − d₁ để tại M là cực đại giao thoa?",
      "back": "Hiệu đường đi từ hai nguồn tới M phải bằng một số nguyên lần bước sóng λ.",
      "formula": "d₂ − d₁ = k · λ  (k ∈ ℤ)",
      "hint": "Nếu ngược pha thì đổi thành (k + 1/2)λ"
    }
  ],
  "questions": [
    {
      "id": "q-1",
      "topicId": "t-mechanics",
      "question": "Một vật được ném xiên từ mặt đất với vận tốc v₀ = 20 m/s ở góc 45°. Lấy g = 10 m/s², bỏ qua sức cản không khí. Tầm bay xa của vật là bao nhiêu?",
      "options": [
        "20 m",
        "40 m",
        "45 m",
        "80 m"
      ],
      "correctIndex": 1,
      "explanation": "Áp dụng R = (v₀² · sin(2θ)) / g = (400 · sin 90°) / 10 = 40 m.",
      "difficulty": "Cơ bản",
      "simId": "sim-mech-1",
      "misconceptionTag": "Công thức tầm xa ném xiên"
    },
    {
      "id": "q-2",
      "topicId": "t-mechanics",
      "question": "Tại điểm cao nhất trên quỹ đạo của vật ném xiên (θ ≠ 90°), khẳng định nào sau đây là ĐÚNG?",
      "options": [
        "Vận tốc và gia tốc đều bằng 0",
        "Vận tốc bằng 0, gia tốc bằng g",
        "Thành phần vận tốc thẳng đứng v_y = 0, còn v_x = v₀·cos(θ) ≠ 0",
        "Gia tốc bằng 0, vận tốc đạt cực đại"
      ],
      "correctIndex": 2,
      "explanation": "Tại đỉnh quỹ đạo, thành phần v_y triệt tiêu nhưng vật vẫn có vận tốc ngang không đổi v_x = v₀·cos(θ) và gia tốc luôn bằng g hướng xuống.",
      "difficulty": "Cơ bản",
      "simId": "sim-mech-1",
      "misconceptionTag": "Trọng lực g tại đỉnh quỹ đạo"
    },
    {
      "id": "q-3",
      "topicId": "t-mechanics",
      "question": "Đặt vật khối lượng m = 2 kg lên mặt phẳng nghiêng góc 30° không ma sát (g = 10 m/s²). Gia tốc trượt của vật xuống dốc là:",
      "options": [
        "2.5 m/s²",
        "5.0 m/s²",
        "8.66 m/s²",
        "10.0 m/s²"
      ],
      "correctIndex": 1,
      "explanation": "Không có ma sát (μ = 0) nên a = g · sin(30°) = 10 · 0.5 = 5.0 m/s².",
      "difficulty": "Cơ bản",
      "simId": "sim-mech-4",
      "misconceptionTag": "Phân tích lực mặt nghiêng"
    },
    {
      "id": "q-4",
      "topicId": "t-mechanics",
      "question": "Một khối gỗ đặt trên mặt phẳng nghiêng có góc nghiêng α = 45°. Để khối gỗ đứng yên không trượt, hệ số ma sát nghỉ μ phải thỏa mãn:",
      "options": [
        "μ ≥ 0.5",
        "μ ≥ 0.707",
        "μ ≥ 1.0",
        "μ < 1.0"
      ],
      "correctIndex": 2,
      "explanation": "Điều kiện đứng yên: tan(α) ≤ μ. Với α = 45°, tan(45°) = 1 nên cần μ ≥ 1.0.",
      "difficulty": "Trung bình",
      "simId": "sim-mech-5",
      "misconceptionTag": "Điều kiện cân bằng ma sát nghỉ"
    },
    {
      "id": "q-5",
      "topicId": "t-thermo",
      "question": "Một động cơ nhiệt lý tưởng hoạt động theo chu trình Carnot giữa nguồn nóng 600 K và nguồn lạnh 300 K. Hiệu suất cực đại của động cơ là:",
      "options": [
        "25%",
        "50%",
        "66.7%",
        "75%"
      ],
      "correctIndex": 1,
      "explanation": "H = 1 − T₂ / T₁ = 1 − 300 / 600 = 0.5 = 50%.",
      "difficulty": "Cơ bản",
      "simId": "sim-thermo-5",
      "misconceptionTag": "Hiệu suất chu trình Carnot"
    },
    {
      "id": "q-6",
      "topicId": "t-thermo",
      "question": "Trong quá trình đẳng tích (V = const) của một khối khí lý tưởng, nếu truyền cho khí nhiệt lượng Q = 500 J thì độ biến thiên nội năng ΔU bằng:",
      "options": [
        "0 J",
        "250 J",
        "500 J",
        "-500 J"
      ],
      "correctIndex": 2,
      "explanation": "Quá trình đẳng tích không sinh công (A = 0). Theo Nguyên lý I: ΔU = Q = 500 J.",
      "difficulty": "Cơ bản",
      "simId": "sim-thermo-1",
      "misconceptionTag": "Quá trình đẳng tích"
    },
    {
      "id": "q-7",
      "topicId": "t-thermo",
      "question": "Nếu tăng nhiệt độ tuyệt đối của một khối khí lý tưởng trong bình kín lên 2 lần thì áp suất của khí sẽ:",
      "options": [
        "Giảm 2 lần",
        "Không đổi",
        "Tăng 2 lần",
        "Tăng 4 lần"
      ],
      "correctIndex": 2,
      "explanation": "Từ pV = nRT, khi V và n không đổi thì áp suất p tỉ lệ thuận với nhiệt độ tuyệt đối T.",
      "difficulty": "Cơ bản",
      "simId": "sim-thermo-1",
      "misconceptionTag": "Liên hệ nhiệt độ và áp suất"
    },
    {
      "id": "q-8",
      "topicId": "t-thermo",
      "question": "Động năng tịnh tiến trung bình của phân tử khí lý tưởng phụ thuộc trực tiếp vào đại lượng nào?",
      "options": [
        "Áp suất khí",
        "Thể tích bình chứa",
        "Nhiệt độ tuyệt đối T",
        "Khối lượng mol phân tử"
      ],
      "correctIndex": 2,
      "explanation": "Theo thuyết động học phân tử: E_đ = (3/2)·k_B·T, chỉ phụ thuộc vào nhiệt độ tuyệt đối T.",
      "difficulty": "Trung bình",
      "simId": "sim-thermo-1",
      "misconceptionTag": "Động năng phân tử theo T"
    },
    {
      "id": "q-9",
      "topicId": "t-electric",
      "question": "Mạch điện nối tiếp gồm nguồn U = 12 V, biến trở R = 4 Ω và bóng đèn R_đèn = 8 Ω. Cường độ dòng điện qua đèn là:",
      "options": [
        "0.5 A",
        "1.0 A",
        "1.5 A",
        "3.0 A"
      ],
      "correctIndex": 1,
      "explanation": "R_tđ = 4 + 8 = 12 Ω ⇒ I = U / R_tđ = 12 / 12 = 1.0 A.",
      "difficulty": "Cơ bản",
      "simId": "sim-elec-1",
      "misconceptionTag": "Định luật Ohm mạch nối tiếp"
    },
    {
      "id": "q-10",
      "topicId": "t-electric",
      "question": "Một bóng đèn có điện trở R_đèn = 8 Ω đang có dòng điện cường độ I = 1.0 A chạy qua. Công suất tiêu thụ trên bóng đèn là bao nhiêu?",
      "options": [
        "4 W",
        "8 W",
        "12 W",
        "16 W"
      ],
      "correctIndex": 1,
      "explanation": "Công suất trên đèn: P = I² · R_đèn = 1² · 8 = 8 W.",
      "difficulty": "Cơ bản",
      "simId": "sim-elec-1",
      "misconceptionTag": "Công suất tiêu thụ P = I²R"
    },
    {
      "id": "q-11",
      "topicId": "t-electric",
      "question": "Trong dây dẫn kim loại của mạch điện một chiều, các hạt electron tự do chuyển động có hướng theo chiều nào?",
      "options": [
        "Từ cực dương sang cực âm ở mạch ngoài",
        "Từ cực âm sang cực dương ở mạch ngoài",
        "Dao động tại chỗ không dịch chuyển",
        "Cùng chiều với chiều dòng điện quy ước"
      ],
      "correctIndex": 1,
      "explanation": "Electron mang điện tích âm bị cực âm đẩy và cực dương hút nên chạy từ cực âm sang cực dương ở mạch ngoài.",
      "difficulty": "Cơ bản",
      "simId": "sim-elec-5",
      "misconceptionTag": "Chiều electron vs dòng quy ước"
    },
    {
      "id": "q-12",
      "topicId": "t-electric",
      "question": "Nếu giảm điện trở biến trở R trong mạch nối tiếp với bóng đèn (giữ nguyên nguồn U), hiện tượng gì xảy ra?",
      "options": [
        "Dòng điện giảm, đèn tối đi",
        "Dòng điện tăng, electron chạy nhanh hơn và đèn sáng hơn",
        "Dòng điện không đổi",
        "Hiệu điện thế nguồn tăng lên"
      ],
      "correctIndex": 1,
      "explanation": "Giảm R làm giảm tổng trở R_tđ, do đó I = U/R_tđ tăng lên và công suất đèn P = I²R_đèn tăng.",
      "difficulty": "Trung bình",
      "simId": "sim-elec-2",
      "misconceptionTag": "Ảnh hưởng biến trở lên độ sáng"
    },
    {
      "id": "q-13",
      "topicId": "t-optics",
      "question": "Chiếu tia sáng từ không khí (n₁ = 1) vào thủy tinh (n₂ = 1.5) với góc tới i = 30°. Giá trị sin(r) của góc khúc xạ là:",
      "options": [
        "0.333",
        "0.500",
        "0.750",
        "0.866"
      ],
      "correctIndex": 0,
      "explanation": "Theo định luật Snell: sin(r) = (n₁ / n₂)·sin(i) = (1 / 1.5)·0.5 ≈ 0.333.",
      "difficulty": "Cơ bản",
      "simId": "sim-opt-1",
      "misconceptionTag": "Định luật khúc xạ Snell"
    },
    {
      "id": "q-14",
      "topicId": "t-optics",
      "question": "Hiện tượng tán sắc ánh sáng trắng qua lăng kính xảy ra là do:",
      "options": [
        "Thủy tinh tự tạo ra màu sắc mới",
        "Chiết suất của lăng kính phụ thuộc vào bước sóng ánh sáng đơn sắc",
        "Góc tới luôn lớn hơn 90°",
        "Ánh sáng trắng bị hấp thụ hoàn toàn"
      ],
      "correctIndex": 1,
      "explanation": "Mỗi ánh sáng đơn sắc có bước sóng khác nhau nên chịu chiết suất n(λ) khác nhau trong thủy tinh, dẫn đến góc lệch khác nhau.",
      "difficulty": "Cơ bản",
      "simId": "sim-opt-2",
      "misconceptionTag": "Tán sắc ánh sáng theo bước sóng"
    },
    {
      "id": "q-15",
      "topicId": "t-optics",
      "question": "Góc giới hạn phản xạ toàn phần khi ánh sáng truyền từ môi trường có chiết suất n = 2 ra không khí (n₀ = 1) là:",
      "options": [
        "30°",
        "45°",
        "60°",
        "90°"
      ],
      "correctIndex": 0,
      "explanation": "sin(i_gh) = n₀ / n = 1 / 2 = 0.5 ⇒ i_gh = 30°.",
      "difficulty": "Trung bình",
      "simId": "sim-opt-3",
      "misconceptionTag": "Góc giới hạn phản xạ toàn phần"
    },
    {
      "id": "q-16",
      "topicId": "t-optics",
      "question": "Trong quang phổ ánh sáng khả kiến đi qua lăng kính, tia sáng có bước sóng 420 nm (tím) so với tia 650 nm (đỏ) sẽ:",
      "options": [
        "Bị lệch ít hơn",
        "Có góc lệch bằng nhau",
        "Bị lệch nhiều hơn về phía đáy lăng kính",
        "Đi thẳng không bị khúc xạ"
      ],
      "correctIndex": 2,
      "explanation": "Bước sóng càng ngắn thì chiết suất n càng lớn, nên tia tím (420 nm) bị bẻ lệch về phía đáy lăng kính mạnh hơn tia đỏ.",
      "difficulty": "Cơ bản",
      "simId": "sim-opt-2",
      "misconceptionTag": "Góc lệch tia đỏ vs tia tím"
    },
    {
      "id": "q-17",
      "topicId": "t-magnetism",
      "question": "Một ống dây Solenoid có dòng điện I chạy qua. Nếu đảo ngược chiều dòng điện I trong ống dây thì hiện tượng gì xảy ra?",
      "options": [
        "Từ trường biến mất hoàn toàn",
        "Cực Bắc và cực Nam của ống dây hoán đổi cho nhau, kim la bàn quay 180°",
        "Độ lớn cảm ứng từ tăng gấp đôi",
        "Kim la bàn không thay đổi hướng"
      ],
      "correctIndex": 1,
      "explanation": "Theo quy tắc nắm tay phải, đảo chiều dòng điện I làm vector cảm ứng từ B đảo ngược 180°, hoán đổi hai cực Bắc–Nam.",
      "difficulty": "Cơ bản",
      "simId": "sim-mag-5",
      "misconceptionTag": "Quy tắc nắm tay phải Solenoid"
    },
    {
      "id": "q-18",
      "topicId": "t-magnetism",
      "question": "Hạt electron bay vuông góc vào một từ trường đều có cảm ứng từ B. Nếu tăng B lên gấp 2 lần (giữ nguyên vận tốc v), bán kính quỹ đạo tròn R sẽ:",
      "options": [
        "Tăng 2 lần",
        "Không đổi",
        "Giảm đi 2 lần",
        "Giảm đi 4 lần"
      ],
      "correctIndex": 2,
      "explanation": "Theo R = m·v / (|q|·B), bán kính R tỷ lệ nghịch với cảm ứng từ B nên khi B tăng 2 lần thì R giảm 2 lần.",
      "difficulty": "Cơ bản",
      "simId": "sim-mag-3",
      "misconceptionTag": "Bán kính quỹ đạo Lorentz"
    },
    {
      "id": "q-19",
      "topicId": "t-magnetism",
      "question": "Khi hạt proton bay vào từ trường đều B theo một góc nghiêng α (0° < α < 90°) so với đường sức từ, quỹ đạo của hạt có dạng:",
      "options": [
        "Đường thẳng",
        "Đường tròn phẳng",
        "Đường parabol",
        "Đường xoắn ốc 3D (Helix)"
      ],
      "correctIndex": 3,
      "explanation": "Thành phần v_⊥ gây chuyển động tròn đều kết hợp với thành phần v_∥ tịnh tiến dọc theo B tạo nên quỹ đạo xoắn ốc 3D.",
      "difficulty": "Trung bình",
      "simId": "sim-mag-4",
      "misconceptionTag": "Quỹ đạo xoắn ốc trong từ trường"
    },
    {
      "id": "q-20",
      "topicId": "t-magnetism",
      "question": "Đơn vị đo cảm ứng từ B trong hệ SI là gì?",
      "options": [
        "Weber (Wb)",
        "Tesla (T)",
        "Henry (H)",
        "Ampe (A)"
      ],
      "correctIndex": 1,
      "explanation": "Trong hệ đo lường quốc tế SI, cảm ứng từ B có đơn vị là Tesla (T), còn Weber là đơn vị từ thông.",
      "difficulty": "Cơ bản",
      "simId": "sim-mag-1",
      "misconceptionTag": "Đơn vị SI cảm ứng từ"
    },
    {
      "id": "q-21",
      "topicId": "t-waves",
      "question": "Một sóng cơ có tần số f = 5 Hz truyền trên dây với bước sóng λ = 0.8 m. Tốc độ truyền sóng trên dây là:",
      "options": [
        "0.16 m/s",
        "4.0 m/s",
        "6.25 m/s",
        "40 m/s"
      ],
      "correctIndex": 1,
      "explanation": "Áp dụng v = λ · f = 0.8 · 5 = 4.0 m/s.",
      "difficulty": "Cơ bản",
      "simId": "sim-wave-1",
      "misconceptionTag": "Hệ thức v = λ·f"
    },
    {
      "id": "q-22",
      "topicId": "t-waves",
      "question": "Sóng âm truyền trong không khí thuộc loại sóng nào?",
      "options": [
        "Sóng ngang",
        "Sóng dọc (tạo miền nén và miền dãn)",
        "Sóng điện từ",
        "Sóng dừng"
      ],
      "correctIndex": 1,
      "explanation": "Trong chất khí không có lực đàn hồi trượt nên sóng âm chỉ truyền dưới dạng sóng dọc.",
      "difficulty": "Cơ bản",
      "simId": "sim-wave-2",
      "misconceptionTag": "Phân biệt sóng dọc & sóng ngang"
    },
    {
      "id": "q-23",
      "topicId": "t-waves",
      "question": "Trên một sợi dây dài L = 1.5 m có hai đầu cố định đang có sóng dừng với 3 bụng sóng. Bước sóng λ bằng:",
      "options": [
        "0.5 m",
        "0.75 m",
        "1.0 m",
        "1.5 m"
      ],
      "correctIndex": 2,
      "explanation": "Từ L = n·(λ/2) với n = 3 ⇒ λ = 2L / 3 = 3.0 / 3 = 1.0 m.",
      "difficulty": "Trung bình",
      "simId": "sim-wave-3",
      "misconceptionTag": "Điều kiện sóng dừng 2 đầu cố định"
    },
    {
      "id": "q-24",
      "topicId": "t-waves",
      "question": "Trong thí nghiệm giao thoa mặt nước với hai nguồn kết hợp ngược pha (Δφ = π), các điểm nằm trên đường trung trực của hai nguồn sẽ:",
      "options": [
        "Dao động với biên độ cực đại",
        "Đứng yên (cực tiểu giao thoa)",
        "Truyền thẳng không giao thoa",
        "Có biên độ tăng gấp 4 lần"
      ],
      "correctIndex": 1,
      "explanation": "Trên đường trung trực d₂ − d₁ = 0. Do hai nguồn ngược pha sẵn nên hai sóng tới luôn ngược pha và triệt tiêu nhau.",
      "difficulty": "Trung bình",
      "simId": "sim-wave-5",
      "misconceptionTag": "Giao thoa hai nguồn ngược pha"
    }
  ],
  "assignments": [
    {
      "id": "asg-1",
      "title": "Kiểm tra Chương 1: Cơ học & Động lực học 3D",
      "courseId": "c-phys101",
      "topicId": "t-mechanics",
      "teacherId": "u-gv-1",
      "durationMinutes": 15,
      "dueDate": "2026-12-20",
      "maxScore": 10,
      "questionIds": [
        "q-1",
        "q-2",
        "q-3",
        "q-4"
      ],
      "description": "Đánh giá hiểu biết về quỹ đạo ném xiên và phân tích lực trên mặt phẳng nghiêng.",
      "status": "open"
    },
    {
      "id": "asg-2",
      "title": "Bài tập Thực hành: Định luật Ohm & Công suất Điện",
      "courseId": "c-phys103",
      "topicId": "t-electric",
      "teacherId": "u-gv-2",
      "durationMinutes": 15,
      "dueDate": "2026-12-25",
      "maxScore": 10,
      "questionIds": [
        "q-9",
        "q-10",
        "q-11",
        "q-12"
      ],
      "description": "Bài kiểm tra kết hợp thí nghiệm mô phỏng Mạch điện 3D.",
      "status": "open"
    },
    {
      "id": "asg-5",
      "title": "Bài tập Chương 4: Từ trường & Lực Lorentz 3D",
      "courseId": "c-phys105",
      "topicId": "t-magnetism",
      "teacherId": "u-gv-2",
      "durationMinutes": 15,
      "dueDate": "2026-12-28",
      "maxScore": 10,
      "questionIds": [
        "q-17",
        "q-18",
        "q-19",
        "q-20"
      ],
      "description": "Kiểm tra quy tắc nắm tay phải, ống dây Solenoid và quỹ đạo hạt mang điện trong từ trường.",
      "status": "open"
    },
    {
      "id": "asg-3",
      "title": "Đề thi Tổng hợp: Cơ – Nhiệt – Điện – Từ – Quang",
      "courseId": "c-phys104",
      "topicId": "t-optics",
      "teacherId": "u-gv-2",
      "durationMinutes": 25,
      "dueDate": "2026-12-30",
      "maxScore": 10,
      "questionIds": [
        "q-1",
        "q-5",
        "q-6",
        "q-9",
        "q-13",
        "q-15",
        "q-17",
        "q-18"
      ],
      "description": "Bài đánh giá năng lực tổng hợp cuối kỳ trên cả 5 học phần Vật lý đại cương.",
      "status": "open"
    },
    {
      "id": "asg-4",
      "title": "Kiểm tra Nhiệt động lực học (Đợt 1)",
      "courseId": "c-phys102",
      "topicId": "t-thermo",
      "teacherId": "u-gv-1",
      "durationMinutes": 15,
      "dueDate": "2026-11-15",
      "maxScore": 10,
      "questionIds": [
        "q-5",
        "q-6",
        "q-7",
        "q-8"
      ],
      "description": "Đợt kiểm tra giữa kỳ về khí lý tưởng và chu trình Carnot.",
      "status": "closed"
    },
    {
      "id": "asg-6",
      "title": "Bài tập Chương 6: Sóng cơ, Sóng dừng & Giao thoa 3D",
      "courseId": "c-phys106",
      "topicId": "t-waves",
      "teacherId": "u-gv-1",
      "durationMinutes": 15,
      "dueDate": "2026-12-30",
      "maxScore": 10,
      "questionIds": [
        "q-21",
        "q-22",
        "q-23",
        "q-24"
      ],
      "description": "Kiểm tra sóng ngang, sóng dọc, điều kiện sóng dừng và giao thoa hai nguồn kết hợp.",
      "status": "open"
    }
  ],
  "submissions": [
    {
      "id": "sub-1",
      "assignmentId": "asg-1",
      "userId": "u-sv-1",
      "score": 10,
      "correctCount": 4,
      "totalQuestions": 4,
      "timeSpentSec": 340,
      "submittedAt": "2026-11-26T14:20:00Z",
      "status": "graded",
      "feedback": "Rất xuất sắc! Nắm vững công thức tầm xa và phân tích lực."
    },
    {
      "id": "sub-2",
      "assignmentId": "asg-2",
      "userId": "u-sv-1",
      "score": 7.5,
      "correctCount": 3,
      "totalQuestions": 4,
      "timeSpentSec": 410,
      "submittedAt": "2026-11-28T09:15:00Z",
      "status": "graded",
      "feedback": "Tốt, cần xem kỹ lại câu phân biệt chiều electron và dòng quy ước."
    },
    {
      "id": "sub-3",
      "assignmentId": "asg-4",
      "userId": "u-sv-1",
      "score": 7.5,
      "correctCount": 3,
      "totalQuestions": 4,
      "timeSpentSec": 520,
      "submittedAt": "2026-11-14T16:40:00Z",
      "status": "graded",
      "feedback": "Làm tốt phần chu trình Carnot, chú ý đơn vị Kelvin."
    },
    {
      "id": "sub-4",
      "assignmentId": "asg-1",
      "userId": "u-sv-2",
      "score": 7.5,
      "correctCount": 3,
      "totalQuestions": 4,
      "timeSpentSec": 480,
      "submittedAt": "2026-11-26T15:10:00Z",
      "status": "graded",
      "feedback": "Khá tốt, ôn lại điều kiện trượt tan(α) > μ."
    },
    {
      "id": "sub-5",
      "assignmentId": "asg-2",
      "userId": "u-sv-2",
      "score": 10,
      "correctCount": 4,
      "totalQuestions": 4,
      "timeSpentSec": 395,
      "submittedAt": "2026-11-28T10:30:00Z",
      "status": "graded",
      "feedback": "Hoàn hảo 10/10! Vận dụng định luật Ohm rất chắc."
    },
    {
      "id": "sub-6",
      "assignmentId": "asg-3",
      "userId": "u-sv-2",
      "score": 8.8,
      "correctCount": 7,
      "totalQuestions": 8,
      "timeSpentSec": 890,
      "submittedAt": "2026-11-29T19:05:00Z",
      "status": "graded",
      "feedback": "Kết quả tổng hợp rất ấn tượng, đạt chuẩn đầu ra."
    },
    {
      "id": "sub-7",
      "assignmentId": "asg-1",
      "userId": "u-sv-3",
      "score": 5,
      "correctCount": 2,
      "totalQuestions": 4,
      "timeSpentSec": 610,
      "submittedAt": "2026-11-27T11:25:00Z",
      "status": "pending",
      "feedback": ""
    },
    {
      "id": "sub-8",
      "assignmentId": "asg-2",
      "userId": "u-sv-3",
      "score": 7.5,
      "correctCount": 3,
      "totalQuestions": 4,
      "timeSpentSec": 450,
      "submittedAt": "2026-11-29T08:40:00Z",
      "status": "pending",
      "feedback": ""
    },
    {
      "id": "sub-9",
      "assignmentId": "asg-2",
      "userId": "u-sv-18",
      "score": 10,
      "correctCount": 4,
      "totalQuestions": 4,
      "timeSpentSec": 296,
      "submittedAt": "2026-12-10T14:33:00.000Z",
      "status": "graded",
      "feedback": "Hiểu rõ mối liên hệ giữa lý thuyết và đồ thị mô phỏng."
    },
    {
      "id": "sub-10",
      "assignmentId": "asg-2",
      "userId": "u-sv-9",
      "score": 10,
      "correctCount": 4,
      "totalQuestions": 4,
      "timeSpentSec": 858,
      "submittedAt": "2026-12-22T20:10:00.000Z",
      "status": "graded",
      "feedback": "Nắm vững bản chất vật lý, tính toán chính xác và trình bày sạch sẽ."
    },
    {
      "id": "sub-11",
      "assignmentId": "asg-4",
      "userId": "u-sv-7",
      "score": 7.5,
      "correctCount": 3,
      "totalQuestions": 4,
      "timeSpentSec": 917,
      "submittedAt": "2026-12-10T20:40:00.000Z",
      "status": "graded",
      "feedback": "Nên thực hành thêm trên phòng thí nghiệm 3D để nhớ rõ quy luật dấu."
    },
    {
      "id": "sub-12",
      "assignmentId": "asg-4",
      "userId": "u-sv-10",
      "score": 10,
      "correctCount": 4,
      "totalQuestions": 4,
      "timeSpentSec": 735,
      "submittedAt": "2026-11-28T13:41:00.000Z",
      "status": "graded",
      "feedback": "Làm rất tốt phần vận dụng công thức vào thí nghiệm 3D!"
    },
    {
      "id": "sub-13",
      "assignmentId": "asg-3",
      "userId": "u-sv-15",
      "score": 8.8,
      "correctCount": 7,
      "totalQuestions": 8,
      "timeSpentSec": 440,
      "submittedAt": "2026-12-19T14:49:00.000Z",
      "status": "graded",
      "feedback": "Hiểu rõ mối liên hệ giữa lý thuyết và đồ thị mô phỏng."
    },
    {
      "id": "sub-14",
      "assignmentId": "asg-5",
      "userId": "u-sv-25",
      "score": 7.5,
      "correctCount": 3,
      "totalQuestions": 4,
      "timeSpentSec": 537,
      "submittedAt": "2026-12-07T21:50:00.000Z",
      "status": "graded",
      "feedback": "Khá tốt, xem lại phần câu hỏi lý thuyết sai để cải thiện điểm."
    },
    {
      "id": "sub-15",
      "assignmentId": "asg-3",
      "userId": "u-sv-1",
      "score": 7.5,
      "correctCount": 6,
      "totalQuestions": 8,
      "timeSpentSec": 331,
      "submittedAt": "2026-12-20T11:37:00.000Z",
      "status": "graded",
      "feedback": "Nên thực hành thêm trên phòng thí nghiệm 3D để nhớ rõ quy luật dấu."
    },
    {
      "id": "sub-16",
      "assignmentId": "asg-2",
      "userId": "u-sv-17",
      "score": 10,
      "correctCount": 4,
      "totalQuestions": 4,
      "timeSpentSec": 374,
      "submittedAt": "2026-12-14T14:01:00.000Z",
      "status": "graded",
      "feedback": "Hiểu rõ mối liên hệ giữa lý thuyết và đồ thị mô phỏng."
    },
    {
      "id": "sub-17",
      "assignmentId": "asg-3",
      "userId": "u-sv-5",
      "score": 8.8,
      "correctCount": 7,
      "totalQuestions": 8,
      "timeSpentSec": 358,
      "submittedAt": "2026-12-29T13:03:00.000Z",
      "status": "graded",
      "feedback": "Nắm vững bản chất vật lý, tính toán chính xác và trình bày sạch sẽ."
    },
    {
      "id": "sub-18",
      "assignmentId": "asg-5",
      "userId": "u-sv-10",
      "score": 5,
      "correctCount": 2,
      "totalQuestions": 4,
      "timeSpentSec": 681,
      "submittedAt": "2026-11-29T12:56:00.000Z",
      "status": "graded",
      "feedback": "Khá tốt, xem lại phần câu hỏi lý thuyết sai để cải thiện điểm."
    },
    {
      "id": "sub-19",
      "assignmentId": "asg-5",
      "userId": "u-sv-3",
      "score": 2.5,
      "correctCount": 1,
      "totalQuestions": 4,
      "timeSpentSec": 204,
      "submittedAt": "2026-12-14T19:28:00.000Z",
      "status": "graded",
      "feedback": "Nhầm dấu ở bài toán lực ma sát / chiều dòng điện, cần rèn thêm."
    },
    {
      "id": "sub-22",
      "assignmentId": "asg-2",
      "userId": "u-sv-19",
      "score": 2.5,
      "correctCount": 1,
      "totalQuestions": 4,
      "timeSpentSec": 616,
      "submittedAt": "2026-12-26T16:32:00.000Z",
      "status": "graded",
      "feedback": "Nhầm dấu ở bài toán lực ma sát / chiều dòng điện, cần rèn thêm."
    },
    {
      "id": "sub-23",
      "assignmentId": "asg-6",
      "userId": "u-sv-12",
      "score": 2.5,
      "correctCount": 1,
      "totalQuestions": 4,
      "timeSpentSec": 718,
      "submittedAt": "2026-11-28T08:40:00.000Z",
      "status": "graded",
      "feedback": "Nhầm dấu ở bài toán lực ma sát / chiều dòng điện, cần rèn thêm."
    },
    {
      "id": "sub-24",
      "assignmentId": "asg-6",
      "userId": "u-sv-28",
      "score": 10,
      "correctCount": 4,
      "totalQuestions": 4,
      "timeSpentSec": 372,
      "submittedAt": "2026-12-19T10:51:00.000Z",
      "status": "graded",
      "feedback": "Làm rất tốt phần vận dụng công thức vào thí nghiệm 3D!"
    },
    {
      "id": "sub-25",
      "assignmentId": "asg-1",
      "userId": "u-sv-17",
      "score": 7.5,
      "correctCount": 3,
      "totalQuestions": 4,
      "timeSpentSec": 953,
      "submittedAt": "2026-12-26T18:51:00.000Z",
      "status": "graded",
      "feedback": "Đạt yêu cầu cơ bản, cần chú ý đổi đơn vị trước khi thế số."
    },
    {
      "id": "sub-26",
      "assignmentId": "asg-5",
      "userId": "u-sv-24",
      "score": 7.5,
      "correctCount": 3,
      "totalQuestions": 4,
      "timeSpentSec": 395,
      "submittedAt": "2026-12-26T09:50:00.000Z",
      "status": "graded",
      "feedback": "Nên thực hành thêm trên phòng thí nghiệm 3D để nhớ rõ quy luật dấu."
    },
    {
      "id": "sub-27",
      "assignmentId": "asg-1",
      "userId": "u-sv-14",
      "score": 2.5,
      "correctCount": 1,
      "totalQuestions": 4,
      "timeSpentSec": 307,
      "submittedAt": "2026-11-29T14:23:00.000Z",
      "status": "graded",
      "feedback": "Cần ôn lại công thức cốt lõi trong bài giảng tương tác và thử lại."
    },
    {
      "id": "sub-28",
      "assignmentId": "asg-5",
      "userId": "u-sv-20",
      "score": 10,
      "correctCount": 4,
      "totalQuestions": 4,
      "timeSpentSec": 915,
      "submittedAt": "2026-12-26T18:12:00.000Z",
      "status": "graded",
      "feedback": "Kết quả chính xác, tiếp tục phát huy ở chuyên đề tiếp theo."
    },
    {
      "id": "sub-29",
      "assignmentId": "asg-3",
      "userId": "u-sv-12",
      "score": 3.8,
      "correctCount": 3,
      "totalQuestions": 8,
      "timeSpentSec": 279,
      "submittedAt": "2026-11-30T10:56:00.000Z",
      "status": "graded",
      "feedback": "Nhầm dấu ở bài toán lực ma sát / chiều dòng điện, cần rèn thêm."
    },
    {
      "id": "sub-30",
      "assignmentId": "asg-4",
      "userId": "u-sv-16",
      "score": 5,
      "correctCount": 2,
      "totalQuestions": 4,
      "timeSpentSec": 570,
      "submittedAt": "2026-11-26T09:04:00.000Z",
      "status": "graded",
      "feedback": "Khá tốt, xem lại phần câu hỏi lý thuyết sai để cải thiện điểm."
    },
    {
      "id": "sub-31",
      "assignmentId": "asg-2",
      "userId": "u-sv-28",
      "score": 10,
      "correctCount": 4,
      "totalQuestions": 4,
      "timeSpentSec": 824,
      "submittedAt": "2026-12-13T08:31:00.000Z",
      "status": "graded",
      "feedback": "Kết quả chính xác, tiếp tục phát huy ở chuyên đề tiếp theo."
    },
    {
      "id": "sub-32",
      "assignmentId": "asg-6",
      "userId": "u-sv-18",
      "score": 5,
      "correctCount": 2,
      "totalQuestions": 4,
      "timeSpentSec": 590,
      "submittedAt": "2026-12-13T10:05:00.000Z",
      "status": "graded",
      "feedback": "Đạt yêu cầu cơ bản, cần chú ý đổi đơn vị trước khi thế số."
    },
    {
      "id": "sub-33",
      "assignmentId": "asg-5",
      "userId": "u-sv-6",
      "score": 7.5,
      "correctCount": 3,
      "totalQuestions": 4,
      "timeSpentSec": 696,
      "submittedAt": "2026-11-26T12:50:00.000Z",
      "status": "graded",
      "feedback": "Nên thực hành thêm trên phòng thí nghiệm 3D để nhớ rõ quy luật dấu."
    },
    {
      "id": "sub-34",
      "assignmentId": "asg-6",
      "userId": "u-sv-22",
      "score": 7.5,
      "correctCount": 3,
      "totalQuestions": 4,
      "timeSpentSec": 223,
      "submittedAt": "2026-11-29T13:02:00.000Z",
      "status": "graded",
      "feedback": "Nên thực hành thêm trên phòng thí nghiệm 3D để nhớ rõ quy luật dấu."
    },
    {
      "id": "sub-35",
      "assignmentId": "asg-2",
      "userId": "u-sv-35",
      "score": 2.5,
      "correctCount": 1,
      "totalQuestions": 4,
      "timeSpentSec": 598,
      "submittedAt": "2026-11-27T18:28:00.000Z",
      "status": "graded",
      "feedback": "Nhầm dấu ở bài toán lực ma sát / chiều dòng điện, cần rèn thêm."
    },
    {
      "id": "sub-36",
      "assignmentId": "asg-2",
      "userId": "u-sv-29",
      "score": 2.5,
      "correctCount": 1,
      "totalQuestions": 4,
      "timeSpentSec": 550,
      "submittedAt": "2026-11-30T16:41:00.000Z",
      "status": "graded",
      "feedback": "Cần ôn lại công thức cốt lõi trong bài giảng tương tác và thử lại."
    },
    {
      "id": "sub-37",
      "assignmentId": "asg-4",
      "userId": "u-sv-30",
      "score": 10,
      "correctCount": 4,
      "totalQuestions": 4,
      "timeSpentSec": 921,
      "submittedAt": "2026-12-10T13:58:00.000Z",
      "status": "graded",
      "feedback": "Kết quả chính xác, tiếp tục phát huy ở chuyên đề tiếp theo."
    },
    {
      "id": "sub-39",
      "assignmentId": "asg-4",
      "userId": "u-sv-14",
      "score": 7.5,
      "correctCount": 3,
      "totalQuestions": 4,
      "timeSpentSec": 687,
      "submittedAt": "2026-12-01T21:51:00.000Z",
      "status": "graded",
      "feedback": "Đạt yêu cầu cơ bản, cần chú ý đổi đơn vị trước khi thế số."
    },
    {
      "id": "sub-40",
      "assignmentId": "asg-6",
      "userId": "u-sv-6",
      "score": 5,
      "correctCount": 2,
      "totalQuestions": 4,
      "timeSpentSec": 273,
      "submittedAt": "2026-12-28T09:46:00.000Z",
      "status": "graded",
      "feedback": "Nên thực hành thêm trên phòng thí nghiệm 3D để nhớ rõ quy luật dấu."
    },
    {
      "id": "sub-41",
      "assignmentId": "asg-2",
      "userId": "u-sv-12",
      "score": 2.5,
      "correctCount": 1,
      "totalQuestions": 4,
      "timeSpentSec": 313,
      "submittedAt": "2026-12-09T21:00:00.000Z",
      "status": "graded",
      "feedback": "Cần ôn lại công thức cốt lõi trong bài giảng tương tác và thử lại."
    },
    {
      "id": "sub-43",
      "assignmentId": "asg-4",
      "userId": "u-sv-28",
      "score": 7.5,
      "correctCount": 3,
      "totalQuestions": 4,
      "timeSpentSec": 795,
      "submittedAt": "2026-11-29T11:52:00.000Z",
      "status": "graded",
      "feedback": "Nên thực hành thêm trên phòng thí nghiệm 3D để nhớ rõ quy luật dấu."
    },
    {
      "id": "sub-46",
      "assignmentId": "asg-6",
      "userId": "u-sv-26",
      "score": 2.5,
      "correctCount": 1,
      "totalQuestions": 4,
      "timeSpentSec": 260,
      "submittedAt": "2026-12-08T20:45:00.000Z",
      "status": "graded",
      "feedback": "Nhầm dấu ở bài toán lực ma sát / chiều dòng điện, cần rèn thêm."
    },
    {
      "id": "sub-47",
      "assignmentId": "asg-4",
      "userId": "u-sv-3",
      "score": 7.5,
      "correctCount": 3,
      "totalQuestions": 4,
      "timeSpentSec": 930,
      "submittedAt": "2026-12-01T21:49:00.000Z",
      "status": "graded",
      "feedback": "Đạt yêu cầu cơ bản, cần chú ý đổi đơn vị trước khi thế số."
    },
    {
      "id": "sub-48",
      "assignmentId": "asg-4",
      "userId": "u-sv-26",
      "score": 7.5,
      "correctCount": 3,
      "totalQuestions": 4,
      "timeSpentSec": 934,
      "submittedAt": "2026-12-21T10:37:00.000Z",
      "status": "graded",
      "feedback": "Khá tốt, xem lại phần câu hỏi lý thuyết sai để cải thiện điểm."
    },
    {
      "id": "sub-50",
      "assignmentId": "asg-3",
      "userId": "u-sv-7",
      "score": 10,
      "correctCount": 8,
      "totalQuestions": 8,
      "timeSpentSec": 318,
      "submittedAt": "2026-12-10T15:59:00.000Z",
      "status": "graded",
      "feedback": "Hiểu rõ mối liên hệ giữa lý thuyết và đồ thị mô phỏng."
    },
    {
      "id": "sub-51",
      "assignmentId": "asg-3",
      "userId": "u-sv-11",
      "score": 5,
      "correctCount": 4,
      "totalQuestions": 8,
      "timeSpentSec": 595,
      "submittedAt": "2026-12-17T13:31:00.000Z",
      "status": "graded",
      "feedback": "Nên thực hành thêm trên phòng thí nghiệm 3D để nhớ rõ quy luật dấu."
    },
    {
      "id": "sub-52",
      "assignmentId": "asg-1",
      "userId": "u-sv-15",
      "score": 5,
      "correctCount": 2,
      "totalQuestions": 4,
      "timeSpentSec": 854,
      "submittedAt": "2026-12-02T09:26:00.000Z",
      "status": "graded",
      "feedback": "Khá tốt, xem lại phần câu hỏi lý thuyết sai để cải thiện điểm."
    },
    {
      "id": "sub-53",
      "assignmentId": "asg-4",
      "userId": "u-sv-13",
      "score": 10,
      "correctCount": 4,
      "totalQuestions": 4,
      "timeSpentSec": 695,
      "submittedAt": "2026-12-03T18:02:00.000Z",
      "status": "graded",
      "feedback": "Kết quả chính xác, tiếp tục phát huy ở chuyên đề tiếp theo."
    },
    {
      "id": "sub-54",
      "assignmentId": "asg-6",
      "userId": "u-sv-30",
      "score": 2.5,
      "correctCount": 1,
      "totalQuestions": 4,
      "timeSpentSec": 249,
      "submittedAt": "2026-12-14T12:49:00.000Z",
      "status": "graded",
      "feedback": "Cần ôn lại công thức cốt lõi trong bài giảng tương tác và thử lại."
    },
    {
      "id": "sub-55",
      "assignmentId": "asg-1",
      "userId": "u-sv-27",
      "score": 5,
      "correctCount": 2,
      "totalQuestions": 4,
      "timeSpentSec": 602,
      "submittedAt": "2026-12-02T14:53:00.000Z",
      "status": "graded",
      "feedback": "Nên thực hành thêm trên phòng thí nghiệm 3D để nhớ rõ quy luật dấu."
    },
    {
      "id": "sub-56",
      "assignmentId": "asg-3",
      "userId": "u-sv-26",
      "score": 3.8,
      "correctCount": 3,
      "totalQuestions": 8,
      "timeSpentSec": 531,
      "submittedAt": "2026-11-27T09:53:00.000Z",
      "status": "graded",
      "feedback": "Nhầm dấu ở bài toán lực ma sát / chiều dòng điện, cần rèn thêm."
    },
    {
      "id": "sub-57",
      "assignmentId": "asg-5",
      "userId": "u-sv-7",
      "score": 7.5,
      "correctCount": 3,
      "totalQuestions": 4,
      "timeSpentSec": 531,
      "submittedAt": "2026-11-26T21:11:00.000Z",
      "status": "graded",
      "feedback": "Nên thực hành thêm trên phòng thí nghiệm 3D để nhớ rõ quy luật dấu."
    },
    {
      "id": "sub-58",
      "assignmentId": "asg-5",
      "userId": "u-sv-27",
      "score": 7.5,
      "correctCount": 3,
      "totalQuestions": 4,
      "timeSpentSec": 913,
      "submittedAt": "2026-12-26T08:40:00.000Z",
      "status": "graded",
      "feedback": "Nên thực hành thêm trên phòng thí nghiệm 3D để nhớ rõ quy luật dấu."
    },
    {
      "id": "sub-59",
      "assignmentId": "asg-2",
      "userId": "u-sv-7",
      "score": 7.5,
      "correctCount": 3,
      "totalQuestions": 4,
      "timeSpentSec": 539,
      "submittedAt": "2026-12-23T19:39:00.000Z",
      "status": "graded",
      "feedback": "Nên thực hành thêm trên phòng thí nghiệm 3D để nhớ rõ quy luật dấu."
    },
    {
      "id": "sub-60",
      "assignmentId": "asg-4",
      "userId": "u-sv-25",
      "score": 10,
      "correctCount": 4,
      "totalQuestions": 4,
      "timeSpentSec": 311,
      "submittedAt": "2026-12-10T10:58:00.000Z",
      "status": "pending",
      "feedback": ""
    },
    {
      "id": "sub-64",
      "assignmentId": "asg-3",
      "userId": "u-sv-18",
      "score": 6.3,
      "correctCount": 5,
      "totalQuestions": 8,
      "timeSpentSec": 838,
      "submittedAt": "2026-12-13T11:52:00.000Z",
      "status": "pending",
      "feedback": ""
    },
    {
      "id": "sub-65",
      "assignmentId": "asg-6",
      "userId": "u-sv-8",
      "score": 5,
      "correctCount": 2,
      "totalQuestions": 4,
      "timeSpentSec": 325,
      "submittedAt": "2026-12-20T13:04:00.000Z",
      "status": "pending",
      "feedback": ""
    },
    {
      "id": "sub-66",
      "assignmentId": "asg-1",
      "userId": "u-sv-7",
      "score": 5,
      "correctCount": 2,
      "totalQuestions": 4,
      "timeSpentSec": 839,
      "submittedAt": "2026-12-04T17:40:00.000Z",
      "status": "pending",
      "feedback": ""
    },
    {
      "id": "sub-67",
      "assignmentId": "asg-1",
      "userId": "u-sv-16",
      "score": 5,
      "correctCount": 2,
      "totalQuestions": 4,
      "timeSpentSec": 573,
      "submittedAt": "2026-11-25T14:19:00.000Z",
      "status": "pending",
      "feedback": ""
    },
    {
      "id": "sub-69",
      "assignmentId": "asg-4",
      "userId": "u-sv-9",
      "score": 7.5,
      "correctCount": 3,
      "totalQuestions": 4,
      "timeSpentSec": 457,
      "submittedAt": "2026-12-13T17:42:00.000Z",
      "status": "pending",
      "feedback": ""
    },
    {
      "id": "sub-70",
      "assignmentId": "asg-4",
      "userId": "u-sv-2",
      "score": 7.5,
      "correctCount": 3,
      "totalQuestions": 4,
      "timeSpentSec": 641,
      "submittedAt": "2026-11-28T20:06:00.000Z",
      "status": "pending",
      "feedback": ""
    },
    {
      "id": "sub-71",
      "assignmentId": "asg-3",
      "userId": "u-sv-16",
      "score": 10,
      "correctCount": 8,
      "totalQuestions": 8,
      "timeSpentSec": 378,
      "submittedAt": "2026-12-03T15:35:00.000Z",
      "status": "pending",
      "feedback": ""
    }
  ],
  "progress": [
    {
      "id": "pr-1",
      "userId": "u-sv-1",
      "lessonId": "l-mech-1",
      "completed": true,
      "completedAt": "2026-11-25T10:00:00Z",
      "notes": "Đã thử nghiệm góc 45° cho tầm xa lớn nhất."
    },
    {
      "id": "pr-2",
      "userId": "u-sv-1",
      "lessonId": "l-mech-2",
      "completed": true,
      "completedAt": "2026-11-26T13:30:00Z",
      "notes": "Chú ý tan(α) > μ mới trượt."
    },
    {
      "id": "pr-3",
      "userId": "u-sv-1",
      "lessonId": "l-elec-1",
      "completed": true,
      "completedAt": "2026-11-28T08:50:00Z",
      "notes": "Electron chạy ngược chiều dòng quy ước."
    },
    {
      "id": "pr-4",
      "userId": "u-sv-2",
      "lessonId": "l-mech-1",
      "completed": true,
      "completedAt": "2026-11-25T11:15:00Z",
      "notes": ""
    },
    {
      "id": "pr-5",
      "userId": "u-sv-2",
      "lessonId": "l-elec-1",
      "completed": true,
      "completedAt": "2026-11-27T14:00:00Z",
      "notes": ""
    },
    {
      "id": "pr-6",
      "userId": "u-sv-2",
      "lessonId": "l-opt-1",
      "completed": true,
      "completedAt": "2026-11-29T18:20:00Z",
      "notes": ""
    },
    {
      "id": "pr-7",
      "userId": "u-sv-1",
      "lessonId": "l-mag-2",
      "completed": true,
      "completedAt": "2026-12-17T11:24:00.000Z",
      "notes": "Ghi chú lại công thức quan trọng để ôn thi giữa kỳ."
    },
    {
      "id": "pr-8",
      "userId": "u-sv-1",
      "lessonId": "l-thermo-1",
      "completed": true,
      "completedAt": "2026-12-11T15:18:00.000Z",
      "notes": "Hoàn thành bài giảng, tự tin làm bài tập thực hành."
    },
    {
      "id": "pr-9",
      "userId": "u-sv-2",
      "lessonId": "l-wave-1",
      "completed": true,
      "completedAt": "2026-11-26T12:42:00.000Z",
      "notes": "Ghi chú lại công thức quan trọng để ôn thi giữa kỳ."
    },
    {
      "id": "pr-10",
      "userId": "u-sv-2",
      "lessonId": "l-mag-1",
      "completed": true,
      "completedAt": "2026-11-27T11:26:00.000Z",
      "notes": "Mô hình 2D SVG giúp hiểu rõ hơn mối quan hệ giữa các đại lượng."
    },
    {
      "id": "pr-11",
      "userId": "u-sv-3",
      "lessonId": "l-mech-1",
      "completed": true,
      "completedAt": "2026-12-25T15:56:00.000Z",
      "notes": "Cần xem lại phần biến đổi công thức trước khi làm bài kiểm tra."
    },
    {
      "id": "pr-12",
      "userId": "u-sv-3",
      "lessonId": "l-mech-2",
      "completed": true,
      "completedAt": "2026-12-21T21:04:00.000Z",
      "notes": "Đã xem xong lý thuyết và chạy thử ví dụ 3D tương ứng."
    },
    {
      "id": "pr-13",
      "userId": "u-sv-5",
      "lessonId": "l-wave-2",
      "completed": true,
      "completedAt": "2026-12-12T15:18:00.000Z",
      "notes": "Hoàn thành bài giảng, tự tin làm bài tập thực hành."
    },
    {
      "id": "pr-14",
      "userId": "u-sv-5",
      "lessonId": "l-opt-1",
      "completed": true,
      "completedAt": "2026-11-30T21:24:00.000Z",
      "notes": "Ghi chú lại công thức quan trọng để ôn thi giữa kỳ."
    },
    {
      "id": "pr-15",
      "userId": "u-sv-6",
      "lessonId": "l-wave-1",
      "completed": false,
      "completedAt": null,
      "notes": "Đang học dở, sẽ hoàn thành trong tuần này."
    },
    {
      "id": "pr-16",
      "userId": "u-sv-7",
      "lessonId": "l-thermo-2",
      "completed": true,
      "completedAt": "2026-12-22T10:09:00.000Z",
      "notes": "Cần xem lại phần biến đổi công thức trước khi làm bài kiểm tra."
    },
    {
      "id": "pr-17",
      "userId": "u-sv-7",
      "lessonId": "l-mag-2",
      "completed": true,
      "completedAt": "2026-12-18T10:46:00.000Z",
      "notes": "Cần xem lại phần biến đổi công thức trước khi làm bài kiểm tra."
    },
    {
      "id": "pr-18",
      "userId": "u-sv-7",
      "lessonId": "l-thermo-1",
      "completed": true,
      "completedAt": "2026-12-07T18:57:00.000Z",
      "notes": "Đã xem xong lý thuyết và chạy thử ví dụ 3D tương ứng."
    },
    {
      "id": "pr-19",
      "userId": "u-sv-8",
      "lessonId": "l-thermo-2",
      "completed": true,
      "completedAt": "2026-12-16T08:32:00.000Z",
      "notes": "Hoàn thành bài giảng, tự tin làm bài tập thực hành."
    },
    {
      "id": "pr-20",
      "userId": "u-sv-8",
      "lessonId": "l-thermo-1",
      "completed": true,
      "completedAt": "2026-11-27T09:38:00.000Z",
      "notes": "Đã xem xong lý thuyết và chạy thử ví dụ 3D tương ứng."
    },
    {
      "id": "pr-21",
      "userId": "u-sv-8",
      "lessonId": "l-mag-1",
      "completed": false,
      "completedAt": null,
      "notes": "Đang học dở, sẽ hoàn thành trong tuần này."
    },
    {
      "id": "pr-22",
      "userId": "u-sv-9",
      "lessonId": "l-mag-1",
      "completed": true,
      "completedAt": "2026-11-20T16:14:00.000Z",
      "notes": "Ghi chú lại công thức quan trọng để ôn thi giữa kỳ."
    },
    {
      "id": "pr-23",
      "userId": "u-sv-9",
      "lessonId": "l-wave-2",
      "completed": true,
      "completedAt": "2026-11-28T08:10:00.000Z",
      "notes": "Mô hình 2D SVG giúp hiểu rõ hơn mối quan hệ giữa các đại lượng."
    },
    {
      "id": "pr-24",
      "userId": "u-sv-10",
      "lessonId": "l-opt-1",
      "completed": true,
      "completedAt": "2026-12-29T19:23:00.000Z",
      "notes": "Đã xem xong lý thuyết và chạy thử ví dụ 3D tương ứng."
    },
    {
      "id": "pr-25",
      "userId": "u-sv-10",
      "lessonId": "l-wave-2",
      "completed": true,
      "completedAt": "2026-12-18T09:17:00.000Z",
      "notes": "Đã xem xong lý thuyết và chạy thử ví dụ 3D tương ứng."
    },
    {
      "id": "pr-26",
      "userId": "u-sv-11",
      "lessonId": "l-wave-2",
      "completed": true,
      "completedAt": "2026-12-29T14:26:00.000Z",
      "notes": "Mô hình 2D SVG giúp hiểu rõ hơn mối quan hệ giữa các đại lượng."
    },
    {
      "id": "pr-27",
      "userId": "u-sv-12",
      "lessonId": "l-mag-1",
      "completed": false,
      "completedAt": null,
      "notes": "Đang học dở, sẽ hoàn thành trong tuần này."
    },
    {
      "id": "pr-28",
      "userId": "u-sv-12",
      "lessonId": "l-elec-1",
      "completed": false,
      "completedAt": null,
      "notes": "Đang học dở, sẽ hoàn thành trong tuần này."
    },
    {
      "id": "pr-29",
      "userId": "u-sv-13",
      "lessonId": "l-wave-1",
      "completed": true,
      "completedAt": "2026-12-02T18:19:00.000Z",
      "notes": "Mô hình 2D SVG giúp hiểu rõ hơn mối quan hệ giữa các đại lượng."
    },
    {
      "id": "pr-30",
      "userId": "u-sv-13",
      "lessonId": "l-mech-1",
      "completed": true,
      "completedAt": "2026-12-15T21:36:00.000Z",
      "notes": "Mô hình 2D SVG giúp hiểu rõ hơn mối quan hệ giữa các đại lượng."
    },
    {
      "id": "pr-31",
      "userId": "u-sv-13",
      "lessonId": "l-mech-2",
      "completed": true,
      "completedAt": "2026-11-26T10:09:00.000Z",
      "notes": "Mô hình 2D SVG giúp hiểu rõ hơn mối quan hệ giữa các đại lượng."
    },
    {
      "id": "pr-32",
      "userId": "u-sv-14",
      "lessonId": "l-wave-1",
      "completed": true,
      "completedAt": "2026-12-23T08:24:00.000Z",
      "notes": "Đã xem xong lý thuyết và chạy thử ví dụ 3D tương ứng."
    },
    {
      "id": "pr-33",
      "userId": "u-sv-14",
      "lessonId": "l-mag-2",
      "completed": true,
      "completedAt": "2026-12-13T09:21:00.000Z",
      "notes": "Hoàn thành bài giảng, tự tin làm bài tập thực hành."
    },
    {
      "id": "pr-34",
      "userId": "u-sv-15",
      "lessonId": "l-thermo-2",
      "completed": true,
      "completedAt": "2026-12-13T15:55:00.000Z",
      "notes": "Hoàn thành bài giảng, tự tin làm bài tập thực hành."
    },
    {
      "id": "pr-35",
      "userId": "u-sv-15",
      "lessonId": "l-wave-1",
      "completed": true,
      "completedAt": "2026-12-16T08:58:00.000Z",
      "notes": "Ghi chú lại công thức quan trọng để ôn thi giữa kỳ."
    },
    {
      "id": "pr-36",
      "userId": "u-sv-15",
      "lessonId": "l-wave-2",
      "completed": true,
      "completedAt": "2026-12-21T22:09:00.000Z",
      "notes": "Ghi chú lại công thức quan trọng để ôn thi giữa kỳ."
    },
    {
      "id": "pr-37",
      "userId": "u-sv-16",
      "lessonId": "l-opt-1",
      "completed": true,
      "completedAt": "2026-11-28T14:42:00.000Z",
      "notes": "Đã xem xong lý thuyết và chạy thử ví dụ 3D tương ứng."
    },
    {
      "id": "pr-38",
      "userId": "u-sv-16",
      "lessonId": "l-mech-2",
      "completed": true,
      "completedAt": "2026-12-25T18:14:00.000Z",
      "notes": "Đã xem xong lý thuyết và chạy thử ví dụ 3D tương ứng."
    },
    {
      "id": "pr-39",
      "userId": "u-sv-16",
      "lessonId": "l-wave-1",
      "completed": true,
      "completedAt": "2026-12-18T08:03:00.000Z",
      "notes": "Đã xem xong lý thuyết và chạy thử ví dụ 3D tương ứng."
    },
    {
      "id": "pr-40",
      "userId": "u-sv-17",
      "lessonId": "l-elec-1",
      "completed": true,
      "completedAt": "2026-12-19T08:21:00.000Z",
      "notes": "Đã xem xong lý thuyết và chạy thử ví dụ 3D tương ứng."
    },
    {
      "id": "pr-41",
      "userId": "u-sv-17",
      "lessonId": "l-mag-2",
      "completed": true,
      "completedAt": "2026-12-02T20:50:00.000Z",
      "notes": "Cần xem lại phần biến đổi công thức trước khi làm bài kiểm tra."
    },
    {
      "id": "pr-42",
      "userId": "u-sv-17",
      "lessonId": "l-thermo-1",
      "completed": true,
      "completedAt": "2026-12-01T19:35:00.000Z",
      "notes": "Hoàn thành bài giảng, tự tin làm bài tập thực hành."
    },
    {
      "id": "pr-43",
      "userId": "u-sv-17",
      "lessonId": "l-mech-2",
      "completed": true,
      "completedAt": "2026-11-28T16:31:00.000Z",
      "notes": "Đã xem xong lý thuyết và chạy thử ví dụ 3D tương ứng."
    },
    {
      "id": "pr-44",
      "userId": "u-sv-18",
      "lessonId": "l-elec-1",
      "completed": true,
      "completedAt": "2026-12-04T07:51:00.000Z",
      "notes": "Cần xem lại phần biến đổi công thức trước khi làm bài kiểm tra."
    },
    {
      "id": "pr-45",
      "userId": "u-sv-18",
      "lessonId": "l-wave-1",
      "completed": true,
      "completedAt": "2026-12-29T18:07:00.000Z",
      "notes": "Đã xem xong lý thuyết và chạy thử ví dụ 3D tương ứng."
    },
    {
      "id": "pr-46",
      "userId": "u-sv-18",
      "lessonId": "l-mag-2",
      "completed": true,
      "completedAt": "2026-12-04T15:17:00.000Z",
      "notes": "Mô hình 2D SVG giúp hiểu rõ hơn mối quan hệ giữa các đại lượng."
    },
    {
      "id": "pr-47",
      "userId": "u-sv-18",
      "lessonId": "l-mech-1",
      "completed": true,
      "completedAt": "2026-12-11T17:22:00.000Z",
      "notes": "Mô hình 2D SVG giúp hiểu rõ hơn mối quan hệ giữa các đại lượng."
    },
    {
      "id": "pr-48",
      "userId": "u-sv-19",
      "lessonId": "l-wave-2",
      "completed": true,
      "completedAt": "2026-12-16T13:07:00.000Z",
      "notes": "Hoàn thành bài giảng, tự tin làm bài tập thực hành."
    },
    {
      "id": "pr-49",
      "userId": "u-sv-19",
      "lessonId": "l-wave-1",
      "completed": true,
      "completedAt": "2026-11-30T17:33:00.000Z",
      "notes": "Hoàn thành bài giảng, tự tin làm bài tập thực hành."
    },
    {
      "id": "pr-50",
      "userId": "u-sv-19",
      "lessonId": "l-thermo-1",
      "completed": true,
      "completedAt": "2026-12-16T19:47:00.000Z",
      "notes": "Mô hình 2D SVG giúp hiểu rõ hơn mối quan hệ giữa các đại lượng."
    },
    {
      "id": "pr-51",
      "userId": "u-sv-20",
      "lessonId": "l-wave-2",
      "completed": false,
      "completedAt": null,
      "notes": "Đang học dở, sẽ hoàn thành trong tuần này."
    },
    {
      "id": "pr-52",
      "userId": "u-sv-20",
      "lessonId": "l-thermo-1",
      "completed": false,
      "completedAt": null,
      "notes": "Đang học dở, sẽ hoàn thành trong tuần này."
    },
    {
      "id": "pr-53",
      "userId": "u-sv-20",
      "lessonId": "l-wave-1",
      "completed": true,
      "completedAt": "2026-12-02T21:05:00.000Z",
      "notes": "Ghi chú lại công thức quan trọng để ôn thi giữa kỳ."
    },
    {
      "id": "pr-54",
      "userId": "u-sv-21",
      "lessonId": "l-mag-1",
      "completed": true,
      "completedAt": "2026-12-26T19:46:00.000Z",
      "notes": "Đã xem xong lý thuyết và chạy thử ví dụ 3D tương ứng."
    },
    {
      "id": "pr-55",
      "userId": "u-sv-21",
      "lessonId": "l-mech-1",
      "completed": false,
      "completedAt": null,
      "notes": "Đang học dở, sẽ hoàn thành trong tuần này."
    },
    {
      "id": "pr-56",
      "userId": "u-sv-21",
      "lessonId": "l-mech-2",
      "completed": true,
      "completedAt": "2026-12-14T19:21:00.000Z",
      "notes": "Hoàn thành bài giảng, tự tin làm bài tập thực hành."
    },
    {
      "id": "pr-57",
      "userId": "u-sv-21",
      "lessonId": "l-wave-2",
      "completed": true,
      "completedAt": "2026-11-30T16:40:00.000Z",
      "notes": "Đã xem xong lý thuyết và chạy thử ví dụ 3D tương ứng."
    },
    {
      "id": "pr-58",
      "userId": "u-sv-22",
      "lessonId": "l-mech-2",
      "completed": true,
      "completedAt": "2026-11-28T18:17:00.000Z",
      "notes": "Mô hình 2D SVG giúp hiểu rõ hơn mối quan hệ giữa các đại lượng."
    },
    {
      "id": "pr-59",
      "userId": "u-sv-22",
      "lessonId": "l-opt-1",
      "completed": true,
      "completedAt": "2026-12-22T15:51:00.000Z",
      "notes": "Mô hình 2D SVG giúp hiểu rõ hơn mối quan hệ giữa các đại lượng."
    },
    {
      "id": "pr-60",
      "userId": "u-sv-22",
      "lessonId": "l-mag-1",
      "completed": false,
      "completedAt": null,
      "notes": "Đang học dở, sẽ hoàn thành trong tuần này."
    },
    {
      "id": "pr-61",
      "userId": "u-sv-23",
      "lessonId": "l-wave-1",
      "completed": true,
      "completedAt": "2026-12-27T17:19:00.000Z",
      "notes": "Ghi chú lại công thức quan trọng để ôn thi giữa kỳ."
    },
    {
      "id": "pr-62",
      "userId": "u-sv-23",
      "lessonId": "l-thermo-2",
      "completed": true,
      "completedAt": "2026-12-18T15:46:00.000Z",
      "notes": "Đã xem xong lý thuyết và chạy thử ví dụ 3D tương ứng."
    },
    {
      "id": "pr-63",
      "userId": "u-sv-24",
      "lessonId": "l-mech-2",
      "completed": true,
      "completedAt": "2026-12-16T22:02:00.000Z",
      "notes": "Cần xem lại phần biến đổi công thức trước khi làm bài kiểm tra."
    },
    {
      "id": "pr-64",
      "userId": "u-sv-24",
      "lessonId": "l-thermo-2",
      "completed": true,
      "completedAt": "2026-12-14T14:06:00.000Z",
      "notes": "Cần xem lại phần biến đổi công thức trước khi làm bài kiểm tra."
    },
    {
      "id": "pr-65",
      "userId": "u-sv-25",
      "lessonId": "l-mag-2",
      "completed": false,
      "completedAt": null,
      "notes": "Đang học dở, sẽ hoàn thành trong tuần này."
    },
    {
      "id": "pr-66",
      "userId": "u-sv-25",
      "lessonId": "l-mech-1",
      "completed": false,
      "completedAt": null,
      "notes": "Đang học dở, sẽ hoàn thành trong tuần này."
    },
    {
      "id": "pr-67",
      "userId": "u-sv-26",
      "lessonId": "l-mag-1",
      "completed": true,
      "completedAt": "2026-12-03T10:57:00.000Z",
      "notes": "Hoàn thành bài giảng, tự tin làm bài tập thực hành."
    },
    {
      "id": "pr-68",
      "userId": "u-sv-26",
      "lessonId": "l-thermo-2",
      "completed": false,
      "completedAt": null,
      "notes": "Đang học dở, sẽ hoàn thành trong tuần này."
    },
    {
      "id": "pr-69",
      "userId": "u-sv-26",
      "lessonId": "l-mech-1",
      "completed": true,
      "completedAt": "2026-12-23T09:24:00.000Z",
      "notes": "Cần xem lại phần biến đổi công thức trước khi làm bài kiểm tra."
    },
    {
      "id": "pr-70",
      "userId": "u-sv-27",
      "lessonId": "l-thermo-2",
      "completed": true,
      "completedAt": "2026-12-22T08:18:00.000Z",
      "notes": "Cần xem lại phần biến đổi công thức trước khi làm bài kiểm tra."
    },
    {
      "id": "pr-71",
      "userId": "u-sv-27",
      "lessonId": "l-mag-1",
      "completed": false,
      "completedAt": null,
      "notes": "Đang học dở, sẽ hoàn thành trong tuần này."
    },
    {
      "id": "pr-72",
      "userId": "u-sv-27",
      "lessonId": "l-wave-1",
      "completed": true,
      "completedAt": "2026-12-15T15:58:00.000Z",
      "notes": "Đã xem xong lý thuyết và chạy thử ví dụ 3D tương ứng."
    },
    {
      "id": "pr-73",
      "userId": "u-sv-27",
      "lessonId": "l-elec-1",
      "completed": true,
      "completedAt": "2026-12-02T18:58:00.000Z",
      "notes": "Đã xem xong lý thuyết và chạy thử ví dụ 3D tương ứng."
    },
    {
      "id": "pr-74",
      "userId": "u-sv-28",
      "lessonId": "l-elec-1",
      "completed": true,
      "completedAt": "2026-12-01T21:56:00.000Z",
      "notes": "Mô hình 2D SVG giúp hiểu rõ hơn mối quan hệ giữa các đại lượng."
    },
    {
      "id": "pr-75",
      "userId": "u-sv-28",
      "lessonId": "l-mech-1",
      "completed": false,
      "completedAt": null,
      "notes": "Đang học dở, sẽ hoàn thành trong tuần này."
    },
    {
      "id": "pr-76",
      "userId": "u-sv-28",
      "lessonId": "l-wave-2",
      "completed": true,
      "completedAt": "2026-11-21T15:20:00.000Z",
      "notes": "Hoàn thành bài giảng, tự tin làm bài tập thực hành."
    },
    {
      "id": "pr-77",
      "userId": "u-sv-29",
      "lessonId": "l-mech-1",
      "completed": true,
      "completedAt": "2026-11-25T16:25:00.000Z",
      "notes": "Hoàn thành bài giảng, tự tin làm bài tập thực hành."
    },
    {
      "id": "pr-78",
      "userId": "u-sv-29",
      "lessonId": "l-mag-2",
      "completed": false,
      "completedAt": null,
      "notes": "Đang học dở, sẽ hoàn thành trong tuần này."
    },
    {
      "id": "pr-79",
      "userId": "u-sv-30",
      "lessonId": "l-wave-2",
      "completed": true,
      "completedAt": "2026-12-11T19:57:00.000Z",
      "notes": "Cần xem lại phần biến đổi công thức trước khi làm bài kiểm tra."
    },
    {
      "id": "pr-80",
      "userId": "u-sv-30",
      "lessonId": "l-opt-1",
      "completed": true,
      "completedAt": "2026-12-21T15:19:00.000Z",
      "notes": "Mô hình 2D SVG giúp hiểu rõ hơn mối quan hệ giữa các đại lượng."
    },
    {
      "id": "pr-81",
      "userId": "u-sv-35",
      "lessonId": "l-thermo-1",
      "completed": true,
      "completedAt": "2026-12-24T14:03:00.000Z",
      "notes": "Ghi chú lại công thức quan trọng để ôn thi giữa kỳ."
    },
    {
      "id": "pr-82",
      "userId": "u-sv-35",
      "lessonId": "l-elec-1",
      "completed": true,
      "completedAt": "2026-12-11T22:35:00.000Z",
      "notes": "Ghi chú lại công thức quan trọng để ôn thi giữa kỳ."
    },
    {
      "id": "pr-83",
      "userId": "u-sv-35",
      "lessonId": "l-mech-2",
      "completed": false,
      "completedAt": null,
      "notes": "Đang học dở, sẽ hoàn thành trong tuần này."
    }
  ],
  "activityLogs": [
    {
      "id": "log-1",
      "actor": "TS. Trần Quốc An",
      "action": "Bổ sung 5 ví dụ 3D cho chương Cơ học & Nhiệt học",
      "type": "simulation",
      "createdAt": "2026-12-29T08:10:00.000Z"
    },
    {
      "id": "log-2",
      "actor": "ThS. Lê Thị Bình",
      "action": "Cập nhật bài giảng Điện học & Từ trường 3D",
      "type": "lesson",
      "createdAt": "2026-12-28T10:15:00.000Z"
    },
    {
      "id": "log-3",
      "actor": "Nguyễn Minh Anh",
      "action": "Đồng bộ đủ 6 chương và 30 kịch bản mô phỏng 3D",
      "type": "system",
      "createdAt": "2026-12-27T14:00:00.000Z"
    },
    {
      "id": "log-4",
      "actor": "TS. Nguyễn Đức Huy",
      "action": "Thêm mô hình 2D SVG đồng bộ cho Quang học & Sóng",
      "type": "simulation",
      "createdAt": "2026-12-26T16:20:00.000Z"
    },
    {
      "id": "log-5",
      "actor": "Nguyễn Minh Anh",
      "action": "Chấm xong bài kiểm tra Động lực học 3D cho Lớp K26-CNTT01",
      "type": "grading",
      "createdAt": "2026-12-25T16:25:00.000Z"
    },
    {
      "id": "log-6",
      "actor": "TS. Trần Quốc An",
      "action": "Đăng thông báo nhắc nộp bài tập Định luật Ohm trước thứ Sáu",
      "type": "system",
      "createdAt": "2026-12-24T20:21:00.000Z"
    },
    {
      "id": "log-7",
      "actor": "ThS. Lê Thị Bình",
      "action": "Mở khóa học liệu Nâng cao chuyên đề Sóng dừng & Giao thoa",
      "type": "lesson",
      "createdAt": "2026-12-23T17:08:00.000Z"
    },
    {
      "id": "log-8",
      "actor": "Nguyễn Minh Anh",
      "action": "Phê duyệt 3 tài khoản sinh viên mới nhập học K26",
      "type": "user",
      "createdAt": "2026-12-22T16:48:00.000Z"
    },
    {
      "id": "log-9",
      "actor": "TS. Trần Quốc An",
      "action": "Cập nhật ngân hàng 24 câu hỏi trắc nghiệm 6 chuyên đề",
      "type": "assignment",
      "createdAt": "2026-12-21T17:27:00.000Z"
    },
    {
      "id": "log-10",
      "actor": "TS. Trần Quốc An",
      "action": "Xuất bảng thống kê tiến độ lớp học học kỳ 1",
      "type": "system",
      "createdAt": "2026-12-20T17:22:00.000Z"
    },
    {
      "id": "log-11",
      "actor": "Nguyễn Minh Anh",
      "action": "Kiểm tra và tối ưu hiệu năng mô phỏng 3D trên thiết bị di động",
      "type": "simulation",
      "createdAt": "2026-12-19T12:33:00.000Z"
    },
    {
      "id": "log-12",
      "actor": "TS. Nguyễn Đức Huy",
      "action": "Gửi nhắc nhở ôn tập cho sinh viên có điểm trung bình dưới 5",
      "type": "system",
      "createdAt": "2026-12-18T10:04:00.000Z"
    },
    {
      "id": "log-13",
      "actor": "TS. Nguyễn Đức Huy",
      "action": "Bổ sung giải thích trực quan cho phản xạ toàn phần lăng kính",
      "type": "lesson",
      "createdAt": "2026-12-17T14:22:00.000Z"
    },
    {
      "id": "log-14",
      "actor": "Nguyễn Minh Anh",
      "action": "Cập nhật thang điểm đạt chuẩn học phần (≥ 5.0 điểm)",
      "type": "system",
      "createdAt": "2026-12-16T20:36:00.000Z"
    },
    {
      "id": "log-15",
      "actor": "TS. Trần Quốc An",
      "action": "Chấm xong bài kiểm tra Động lực học 3D cho Lớp K26-CNTT01 (đợt 2)",
      "type": "grading",
      "createdAt": "2026-12-15T08:22:00.000Z"
    },
    {
      "id": "log-16",
      "actor": "ThS. Lê Thị Bình",
      "action": "Đăng thông báo nhắc nộp bài tập Định luật Ohm trước thứ Sáu (đợt 2)",
      "type": "system",
      "createdAt": "2026-12-14T16:23:00.000Z"
    },
    {
      "id": "log-17",
      "actor": "Nguyễn Minh Anh",
      "action": "Mở khóa học liệu Nâng cao chuyên đề Sóng dừng & Giao thoa (đợt 2)",
      "type": "lesson",
      "createdAt": "2026-12-13T11:01:00.000Z"
    },
    {
      "id": "log-18",
      "actor": "TS. Nguyễn Đức Huy",
      "action": "Phê duyệt 3 tài khoản sinh viên mới nhập học K26 (đợt 2)",
      "type": "user",
      "createdAt": "2026-12-12T12:30:00.000Z"
    },
    {
      "id": "log-19",
      "actor": "ThS. Lê Thị Bình",
      "action": "Cập nhật ngân hàng 24 câu hỏi trắc nghiệm 6 chuyên đề (đợt 2)",
      "type": "assignment",
      "createdAt": "2026-12-11T13:22:00.000Z"
    },
    {
      "id": "log-20",
      "actor": "Nguyễn Minh Anh",
      "action": "Xuất bảng thống kê tiến độ lớp học học kỳ 1 (đợt 2)",
      "type": "system",
      "createdAt": "2026-12-10T11:09:00.000Z"
    },
    {
      "id": "log-21",
      "actor": "TS. Trần Quốc An",
      "action": "Kiểm tra và tối ưu hiệu năng mô phỏng 3D trên thiết bị di động (đợt 2)",
      "type": "simulation",
      "createdAt": "2026-12-09T18:43:00.000Z"
    },
    {
      "id": "log-22",
      "actor": "TS. Nguyễn Đức Huy",
      "action": "Gửi nhắc nhở ôn tập cho sinh viên có điểm trung bình dưới 5 (đợt 2)",
      "type": "system",
      "createdAt": "2026-12-08T14:44:00.000Z"
    },
    {
      "id": "log-23",
      "actor": "Nguyễn Minh Anh",
      "action": "Bổ sung giải thích trực quan cho phản xạ toàn phần lăng kính (đợt 2)",
      "type": "lesson",
      "createdAt": "2026-12-07T08:15:00.000Z"
    },
    {
      "id": "log-24",
      "actor": "ThS. Phạm Thu Trang",
      "action": "Cập nhật thang điểm đạt chuẩn học phần (≥ 5.0 điểm) (đợt 2)",
      "type": "system",
      "createdAt": "2026-12-06T12:14:00.000Z"
    }
  ],
  "notifications": [
    {
      "id": "noti-1",
      "userId": "all",
      "title": "Cập nhật 30 ví dụ mô phỏng 3D (6 chương)",
      "message": "Phòng thí nghiệm 3D đã bổ sung đủ 5 ví dụ trực quan cho cả 6 chương Cơ – Nhiệt – Điện – Từ – Quang – Sóng kèm sơ đồ 2D đồng bộ.",
      "type": "info",
      "read": false,
      "senderRole": "admin",
      "createdAt": "2026-12-29T08:15:00.000Z"
    },
    {
      "id": "noti-2",
      "userId": "all",
      "title": "Mở đợt nộp bài kiểm tra giữa kỳ HK1",
      "message": "Sinh viên các lớp K26 hoàn thành 6 bài kiểm tra trắc nghiệm trên mục Kiểm tra trước ngày 15/01/2027.",
      "type": "warning",
      "read": false,
      "senderRole": "teacher",
      "createdAt": "2026-12-28T09:00:00.000Z"
    },
    {
      "id": "noti-3",
      "userId": "u-sv-1",
      "title": "Kết quả chấm bài Động lực học 3D",
      "message": "Chúc mừng bạn đạt 10/10 điểm bài Kiểm tra Động lực học & Ném xiên 3D!",
      "type": "success",
      "read": false,
      "senderRole": "teacher",
      "createdAt": "2026-12-27T14:30:00.000Z"
    },
    {
      "id": "noti-4",
      "userId": "u-sv-3",
      "title": "Bài kiểm tra đang chờ chấm phản hồi",
      "message": "Bài nộp Điện học & Quang học của bạn đã được hệ thống ghi nhận và chờ giảng viên duyệt.",
      "type": "info",
      "read": false,
      "senderRole": "system",
      "createdAt": "2026-12-26T11:20:00.000Z"
    },
    {
      "id": "noti-5",
      "userId": "all",
      "title": "Lịch thực hành Mạch điện 3D (các lớp K26)",
      "message": "Sinh viên xem lại sơ đồ 2D mạch điện nối tiếp và song song trước buổi thực hành tuần này.",
      "type": "info",
      "read": false,
      "senderRole": "admin",
      "createdAt": "2026-12-25T16:34:00.000Z"
    },
    {
      "id": "noti-6",
      "userId": "u-sv-2",
      "title": "Nhắc hạn bài tập Định luật Ohm (K26-KTDD02)",
      "message": "Hạn chót nộp bài tập thực hành Định luật Ohm là 20h00 thứ Sáu tuần này.",
      "type": "warning",
      "read": false,
      "senderRole": "teacher",
      "createdAt": "2026-12-24T14:36:00.000Z"
    },
    {
      "id": "noti-7",
      "userId": "u-sv-3",
      "title": "Mở bài giảng Biểu đồ lực FBD (K26-CK03)",
      "message": "Đã mở bài giảng tương tác Biểu đồ lực FBD trên mặt phẳng nghiêng kèm bài tập vẽ vector.",
      "type": "info",
      "read": false,
      "senderRole": "teacher",
      "createdAt": "2026-12-23T18:17:00.000Z"
    },
    {
      "id": "noti-8",
      "userId": "u-sv-5",
      "title": "Thí nghiệm Giao thoa sóng 3D (K26-VL04)",
      "message": "Mời các bạn thử nghiệm tính năng tương tác trên mặt nước 3D ở chuyên đề Giao thoa sóng.",
      "type": "success",
      "read": false,
      "senderRole": "admin",
      "createdAt": "2026-12-22T13:25:00.000Z"
    },
    {
      "id": "noti-9",
      "userId": "all",
      "title": "Cập nhật hướng dẫn Chu trình Carnot 4 kỳ",
      "message": "Các lớp K26 xem lại công thức đoạn nhiệt TV^(γ-1) = const và giản đồ p–V trong Lab Nhiệt học 3D.",
      "type": "info",
      "read": false,
      "senderRole": "teacher",
      "createdAt": "2026-12-21T18:05:00.000Z"
    },
    {
      "id": "noti-10",
      "userId": "u-sv-7",
      "title": "Kiểm tra nhanh Từ trường & Lực Lorentz",
      "message": "Sinh viên ôn lại quy tắc nắm tay phải với ống dây Solenoid và chiều lực Lorentz cho Electron/Proton.",
      "type": "warning",
      "read": false,
      "senderRole": "teacher",
      "createdAt": "2026-12-20T11:43:00.000Z"
    },
    {
      "id": "noti-11",
      "userId": "u-sv-8",
      "title": "Gợi ý ôn tập Khúc xạ & Phản xạ toàn phần",
      "message": "Mở mô phỏng Lăng kính Thủy tinh Crown (n = 1.52) và Thủy tinh chì (n = 1.66) để so sánh góc lệch D.",
      "type": "info",
      "read": false,
      "senderRole": "admin",
      "createdAt": "2026-12-19T10:09:00.000Z"
    },
    {
      "id": "noti-12",
      "userId": "u-sv-9",
      "title": "Mở bộ 24 thẻ Flashcard ôn thi nhanh",
      "message": "Mục Luyện tập đã bổ sung bộ lọc thẻ chưa thuộc cho toàn bộ 6 chuyên đề Vật lý đại cương.",
      "type": "success",
      "read": true,
      "senderRole": "teacher",
      "createdAt": "2026-12-18T14:49:00.000Z"
    },
    {
      "id": "noti-13",
      "userId": "all",
      "title": "Lưu ý định dạng câu hỏi tự nhập số",
      "message": "Khi làm bài kiểm tra câu hỏi số học, chú ý đổi đại lượng về chuẩn SI trước khi nhập kết quả (± sai số %).",
      "type": "warning",
      "read": true,
      "senderRole": "teacher",
      "createdAt": "2026-12-17T17:41:00.000Z"
    },
    {
      "id": "noti-14",
      "userId": "u-sv-11",
      "title": "Công bố đáp án tham khảo Ném xiên 3D",
      "message": "Các em có thể xem lại lời giải chi tiết bài Động lực học trong mục Tiến độ học tập của tôi.",
      "type": "info",
      "read": true,
      "senderRole": "admin",
      "createdAt": "2026-12-16T14:17:00.000Z"
    },
    {
      "id": "noti-15",
      "userId": "u-sv-12",
      "title": "Nhắc chuẩn bị Sóng dừng trên dây đàn hồi",
      "message": "Thực hành quan sát nút/bụng với bậc hài n = 1..5 và kiểm chứng hệ thức λ = 2L/n trước buổi học.",
      "type": "info",
      "read": true,
      "senderRole": "teacher",
      "createdAt": "2026-12-15T12:40:00.000Z"
    },
    {
      "id": "noti-16",
      "userId": "u-sv-13",
      "title": "Hoàn thiện hồ sơ & kiểm tra email lớp",
      "message": "Đề nghị sinh viên rà soát họ tên, mã lớp trong trang Hồ sơ cá nhân để xuất bảng điểm chính xác.",
      "type": "success",
      "read": true,
      "senderRole": "teacher",
      "createdAt": "2026-12-14T13:09:00.000Z"
    }
  ],
  "settings": {
    "siteName": "PhysicsSim",
    "semester": "HK1 2026–2027",
    "requireApprovalForTeachers": true,
    "requireApprovalForAll": false,
    "passScore": 5,
    "maintenanceMode": false,
    "updatedAt": "2026-12-30T00:00:00Z"
  }
};
