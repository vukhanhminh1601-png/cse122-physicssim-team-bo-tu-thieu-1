/**
 * seed-db.js
 * Script sinh dữ liệu mẫu chuẩn quan hệ cho PhysicsSim (100% Node.js thuần, không thư viện ngoài).
 * - Đọc và bảo toàn học liệu tĩnh hiện có trong db.json (topics, courses, lessons, simulations,
 *   flashcards, questions, assignments) cùng 7 tài khoản demo/gốc.
 * - Mở rộng đồng bộ:
 *     40 users (1 admin, 4 giảng viên, 35 sinh viên thuộc 4 lớp)
 *     60 submissions (graded + pending, liên kết chuẩn userId & assignmentId)
 *     90 progress (liên kết chuẩn userId & lessonId, không trùng cặp)
 *     24 activityLogs
 *     16 notifications (liên kết chuẩn userId hoặc 'all')
 *     1 settings (cấu hình hệ thống chuẩn json-server)
 * - Tự kiểm tra toàn vẹn khóa ngoại & ghi đồng thời db.json + js/db-fallback.js.
 *
 * Cách chạy: node seed-db.js
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DB_PATH = path.join(ROOT, 'db.json');
const FALLBACK_PATH = path.join(ROOT, 'js', 'db-fallback.js');

// Bộ sinh số ngẫu nhiên xác định (Mulberry32) để chạy lại luôn cho kết quả ổn định
function createRng(seed) {
  let s = seed >>> 0;
  return function next() {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = createRng(20261230);

function pick(arr) {
  return arr[Math.floor(rng() * arr.length)];
}

function intBetween(min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

function toAsciiSlug(str) {
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function isoDaysAgo(daysAgo, hour = 9, minute = 0) {
  const base = new Date('2026-12-30T00:00:00Z');
  base.setUTCDate(base.getUTCDate() - daysAgo);
  base.setUTCHours(hour, minute, 0, 0);
  return base.toISOString();
}

// Đọc dữ liệu gốc hiện có để giữ nguyên toàn bộ học liệu đã biên soạn
const existingDb = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));

// 1. Giữ nguyên học liệu tĩnh & áp dụng các bản vá kiến thức Vật lý chuẩn từ PR #4
const topics = existingDb.topics || [];
const courses = (existingDb.courses || []).map(c => {
  if (c.id === 'c-phys105') return { ...c, code: 'PHYS104' };
  if (c.id === 'c-phys104') return { ...c, code: 'PHYS105' };
  return c;
});
const lessons = (existingDb.lessons || []).map(l => {
  if (!Array.isArray(l.formulas)) return l;
  return {
    ...l,
    formulas: l.formulas.map(f => {
      if (f.name === 'Độ biến thiên Entropy') {
        return { ...f, expression: 'ΔS ≥ ∫ (δQ / T) ⇒ Hệ cô lập (δQ = 0): ΔS ≥ 0' };
      }
      if (f.name === 'Định luật Ohm toàn mạch') {
        return { ...f, name: 'Định luật Ohm cho đoạn mạch' };
      }
      return f;
    })
  };
});
const ELEC_UPGRADES = {
  'sim-elec-1': {
    title: 'VD 1: Mạch kín & Định luật Ohm (12V, R = 8Ω)',
    description: 'Click trực tiếp công tắc K, pin hoặc biến trở trên 3D/2D để quan sát dòng điện và độ sáng đèn.',
    formulaText: 'I = U / (R + R_đèn)',
    defaultParams: { mode: 'ohm', voltage: 12, resistance: 8, bulbResistance: 6, internalR: 0, topology: 'series', switchClosed: true, showConventional: false }
  },
  'sim-elec-2': {
    title: 'VD 2: Vật dẫn & Vật cách điện (5 mẫu vật liệu)',
    description: 'Thử lần lượt Đồng, Kẹp thép, Ruột chì, Gỗ khô và Tẩy cao su đặt giữa hai tiếp điểm.',
    formulaText: 'I = U / (R_đèn + R_mẫu)',
    defaultParams: { mode: 'conductor', material: 'rubber', switchClosed: true }
  },
  'sim-elec-3': {
    title: 'VD 3: Mạch 2 bóng đèn (Nối tiếp vs Song song)',
    description: 'Click Đèn 1 để giả lập tháo/cháy bóng và so sánh độ sáng ở mạch nối tiếp và song song.',
    formulaText: 'R_nt = R₁ + R₂  |  1/R_ss = 1/R₁ + 1/R₂',
    defaultParams: { mode: 'dual-bulb', voltage: 12, topology: 'parallel', bulb1Removed: false, switchClosed: true }
  },
  'sim-elec-4': {
    title: 'VD 4: Ghép nguồn Pin AA (Nối tiếp & Song song)',
    description: 'So sánh 1 Pin (1.5V), 2 Pin nối tiếp (3V, sáng mạnh) và 2 Pin song song (1.5V, chạy lâu gấp đôi).',
    formulaText: 't = Dung lượng (mAh) ÷ I_pin (mA)',
    defaultParams: { mode: 'cells', cellConfig: 'parallel', switchClosed: true }
  },
  'sim-elec-5': {
    title: 'VD 5: Dòng AC & DC — 2 LED Đỏ/Xanh & Dao động ký',
    description: 'Máy phát xoay chiều AC làm 2 LED ngược chiều nhấp nháy luân phiên như đèn cảnh báo, kèm màn hình sóng sin 3D.',
    formulaText: 'u(t) = U₀·sin(2π·f·t)',
    defaultParams: { mode: 'ac-dc', sourceType: 'ac', acFreq: 1.0, switchClosed: true }
  },
  'sim-opt-1': {
    title: 'VD 1: Tia Laser Xanh lục (532nm) qua Lăng kính Thủy tinh Crown',
    description: 'Kiểm chứng định luật Snell và đo góc lệch D khi chiếu tia laser đơn sắc qua lăng kính thủy tinh Crown (n = 1.52).'
  },
  'sim-opt-2': {
    title: 'VD 2: Tán sắc ánh sáng trắng 7 màu qua Thủy tinh chì',
    description: 'Chiếu chùm sáng trắng qua lăng kính thủy tinh chì (n = 1.66) để tách thành 7 tia màu cầu vồng trên màn hứng quang phổ.'
  }
};
const FBD_MU_PATCH = {
  'sim-fbd-1': { muStatic: 0.22, muKinetic: 0.17 },
  'sim-fbd-2': { muStatic: 0.55, muKinetic: 0.42 }
};
const simulations = (existingDb.simulations || []).map(s => {
  const next = ELEC_UPGRADES[s.id] ? { ...s, ...ELEC_UPGRADES[s.id] } : { ...s };
  if (FBD_MU_PATCH[s.id]) {
    next.defaultParams = { ...(next.defaultParams || {}), ...FBD_MU_PATCH[s.id] };
  }
  return next;
});
const flashcards = (existingDb.flashcards || []).map(f => {
  if (f.topicId === 't-thermo' && f.formula && f.formula.includes('p·V^γ')) {
    return { ...f, formula: 'Q = 0  ⇒  ΔU = A ; p·V^(γ) = const' };
  }
  if (f.topicId === 't-electric' && f.formula && f.formula.includes('I_quy_ước')) {
    return { ...f, formula: 'v_drift ↑↓ I (quy ước)' };
  }
  return f;
});
const questions = (existingDb.questions || []).map(q => {
  if (q.id === 'q-10') {
    return { ...q, question: 'Một bóng đèn có điện trở R_đèn = 8 Ω đang có dòng điện cường độ I = 1.0 A chạy qua. Công suất tiêu thụ trên bóng đèn là bao nhiêu?' };
  }
  return q;
});
const assignments = existingDb.assignments || [];

// 2. Mở rộng bảng users -> 40 tài khoản (1 admin, 4 giảng viên, 35 sinh viên)
const baseUsers = (existingDb.users || []).filter(u =>
  ['u-admin-1', 'u-gv-1', 'u-gv-2', 'u-sv-1', 'u-sv-2', 'u-sv-3', 'u-sv-4'].includes(u.id)
);

const extraTeachers = [
  {
    id: 'u-gv-3',
    name: 'TS. Nguyễn Đức Huy',
    email: 'gv.huy@physicssim.edu.vn',
    password: '123456',
    role: 'teacher',
    status: 'active',
    department: 'Bộ môn Quang học & Sóng',
    bio: 'Giảng viên phụ trách thí nghiệm lăng kính, giao thoa và sóng dừng 3D.',
    createdAt: '2026-09-05T08:30:00Z'
  },
  {
    id: 'u-gv-4',
    name: 'ThS. Phạm Thu Trang',
    email: 'gv.trang@physicssim.edu.vn',
    password: '123456',
    role: 'teacher',
    status: 'active',
    department: 'Trung tâm Thí nghiệm Vật lý Ảo',
    bio: 'Biên soạn ngân hàng câu hỏi và bài tập mô phỏng 3D cho sinh viên K26.',
    createdAt: '2026-09-10T09:00:00Z'
  }
];

const STUDENT_CLASSES = [
  'Lớp K26-CNTT01',
  'Lớp K26-KTDD02',
  'Lớp K26-CK03',
  'Lớp K26-VL04'
];

const NEW_STUDENT_NAMES = [
  'Nguyễn Văn An', 'Trần Minh Quân', 'Lê Thị Hương', 'Phạm Gia Huy', 'Hoàng Thảo Nhi',
  'Bùi Tuấn Kiệt', 'Đặng Khánh Ly', 'Vũ Đức Anh', 'Đỗ Minh Thư', 'Hồ Quang Vinh',
  'Ngô Phương Anh', 'Dương Hoàng Long', 'Lý Ngọc Trâm', 'Phan Tiến Đạt', 'Trịnh Bảo Ngọc',
  'Đinh Nhật Minh', 'Lâm Quỳnh Chi', 'Mai Thanh Tùng', 'Cao Hải Yến', 'Tạ Đình Khôi',
  'Kiều Thu Hà', 'Võ Trọng Nghĩa', 'Lương Ánh Dương', 'Châu Quốc Bảo', 'Tô Khánh An',
  'Nghiêm Đức Thịnh', 'Quách Mỹ Linh', 'Đoàn Anh Khoa', 'Thái Ngọc Diệp', 'Lưu Minh Đức',
  'Chu Hải Nam'
];

const studentBios = [
  'Sinh viên năm nhất yêu thích mô phỏng Cơ học và lập trình.',
  'Đang ôn tập Điện học và Từ trường cho bài kiểm tra giữa kỳ.',
  'Thích học qua mô hình 3D và sơ đồ 2D trực quan.',
  'Thành viên câu lạc bộ Khoa học ứng dụng PhysicsSim.',
  'Quan tâm đến ứng dụng Quang học, Laser và cảm biến vật lý.'
];

const extraStudents = NEW_STUDENT_NAMES.map((name, idx) => {
  const num = idx + 5; // u-sv-5 .. u-sv-35
  const parts = name.split(' ');
  const given = toAsciiSlug(parts[parts.length - 1]);
  const mid = toAsciiSlug(parts[parts.length - 2] || '');
  const email = `sv.${mid}.${given}.${num}@physicssim.edu.vn`;
  let status = 'active';
  if (num === 31 || num === 32 || num === 33) status = 'pending';
  else if (num === 34) status = 'locked';
  return {
    id: `u-sv-${num}`,
    name,
    email,
    password: '123456',
    role: 'student',
    status,
    department: STUDENT_CLASSES[(num - 1) % STUDENT_CLASSES.length],
    bio: studentBios[idx % studentBios.length],
    createdAt: isoDaysAgo(100 - idx * 2, 8 + (idx % 9), (idx * 7) % 60)
  };
});

const users = [...baseUsers, ...extraTeachers, ...extraStudents];
const students = users.filter(u => u.role === 'student');
const teachers = users.filter(u => u.role === 'teacher');

// 3. Mở rộng submissions -> 60 bài nộp (giữ 8 bài gốc + sinh 52 bài mới)
const baseSubmissions = (existingDb.submissions || []).filter(s => /^sub-[1-8]$/.test(s.id));
const existingSubPairs = new Set(baseSubmissions.map(s => `${s.userId}::${s.assignmentId}`));

const feedbacksGood = [
  'Nắm vững bản chất vật lý, tính toán chính xác và trình bày sạch sẽ.',
  'Làm rất tốt phần vận dụng công thức vào thí nghiệm 3D!',
  'Kết quả chính xác, tiếp tục phát huy ở chuyên đề tiếp theo.',
  'Hiểu rõ mối liên hệ giữa lý thuyết và đồ thị mô phỏng.'
];
const feedbacksMid = [
  'Đạt yêu cầu cơ bản, cần chú ý đổi đơn vị trước khi thế số.',
  'Nên thực hành thêm trên phòng thí nghiệm 3D để nhớ rõ quy luật dấu.',
  'Khá tốt, xem lại phần câu hỏi lý thuyết sai để cải thiện điểm.'
];
const feedbacksLow = [
  'Cần ôn lại công thức cốt lõi trong bài giảng tương tác và thử lại.',
  'Nhầm dấu ở bài toán lực ma sát / chiều dòng điện, cần rèn thêm.'
];

const submissions = [...baseSubmissions];
let subSeq = 9;
const activeStudents = students.filter(s => s.status === 'active');

while (submissions.length < 60 && subSeq < 300) {
  const sv = pick(activeStudents);
  const asg = pick(assignments);
  const pairKey = `${sv.id}::${asg.id}`;
  if (existingSubPairs.has(pairKey)) {
    subSeq++;
    continue;
  }
  existingSubPairs.add(pairKey);

  const totalQ = Math.max(1, (asg.questionIds || []).length || 4);
  const isPending = submissions.length >= 52; // 8 bài gần nhất để trạng thái chờ chấm
  const correct = isPending ? intBetween(Math.ceil(totalQ * 0.5), totalQ) : intBetween(1, totalQ);
  const rawScore = Number(((correct / totalQ) * 10).toFixed(1));
  const score = isPending ? null : rawScore;
  const feedback = isPending
    ? ''
    : rawScore >= 8
      ? pick(feedbacksGood)
      : rawScore >= 5
        ? pick(feedbacksMid)
        : pick(feedbacksLow);

  submissions.push({
    id: `sub-${subSeq++}`,
    assignmentId: asg.id,
    userId: sv.id,
    score: isPending ? rawScore : score,
    correctCount: correct,
    totalQuestions: totalQ,
    timeSpentSec: intBetween(180, 960),
    submittedAt: isoDaysAgo(intBetween(1, 35), intBetween(8, 21), intBetween(0, 59)),
    status: isPending ? 'pending' : 'graded',
    feedback
  });
}

// 4. Mở rộng progress -> 90 bản ghi tiến độ học bài (giữ 6 bản ghi gốc + sinh 84 bản ghi mới)
const baseProgress = (existingDb.progress || []).filter(p => /^pr-[1-6]$/.test(p.id));
const existingProgPairs = new Set(baseProgress.map(p => `${p.userId}::${p.lessonId}`));
const lessonNotes = [
  'Đã xem xong lý thuyết và chạy thử ví dụ 3D tương ứng.',
  'Ghi chú lại công thức quan trọng để ôn thi giữa kỳ.',
  'Mô hình 2D SVG giúp hiểu rõ hơn mối quan hệ giữa các đại lượng.',
  'Cần xem lại phần biến đổi công thức trước khi làm bài kiểm tra.',
  'Hoàn thành bài giảng, tự tin làm bài tập thực hành.'
];

const progress = [...baseProgress];
let prSeq = 7;
for (const sv of activeStudents) {
  if (progress.length >= 90) break;
  const countForSv = intBetween(2, 4);
  for (let k = 0; k < countForSv && progress.length < 90; k++) {
    const les = pick(lessons);
    const key = `${sv.id}::${les.id}`;
    if (existingProgPairs.has(key)) continue;
    existingProgPairs.add(key);
    const completed = rng() > 0.2;
    progress.push({
      id: `pr-${prSeq++}`,
      userId: sv.id,
      lessonId: les.id,
      completed,
      completedAt: completed ? isoDaysAgo(intBetween(1, 40), intBetween(7, 22), intBetween(0, 59)) : null,
      notes: completed ? pick(lessonNotes) : 'Đang học dở, sẽ hoàn thành trong tuần này.'
    });
  }
}

// 5. Mở rộng activityLogs -> 24 nhật ký hoạt động
const baseLogs = [
  {
    id: 'log-1',
    actor: 'TS. Trần Quốc An',
    action: 'Bổ sung 5 ví dụ 3D cho chương Cơ học & Nhiệt học',
    type: 'simulation',
    createdAt: isoDaysAgo(1, 8, 10)
  },
  {
    id: 'log-2',
    actor: 'ThS. Lê Thị Bình',
    action: 'Cập nhật bài giảng Điện học & Từ trường 3D',
    type: 'lesson',
    createdAt: isoDaysAgo(2, 10, 15)
  },
  {
    id: 'log-3',
    actor: 'Nguyễn Minh Anh',
    action: 'Đồng bộ đủ 6 chương và 30 kịch bản mô phỏng 3D',
    type: 'system',
    createdAt: isoDaysAgo(3, 14, 0)
  },
  {
    id: 'log-4',
    actor: 'TS. Nguyễn Đức Huy',
    action: 'Thêm mô hình 2D SVG đồng bộ cho Quang học & Sóng',
    type: 'simulation',
    createdAt: isoDaysAgo(4, 16, 20)
  }
];

const extraActions = [
  ['Chấm xong bài kiểm tra Động lực học 3D cho Lớp K26-CNTT01', 'grading'],
  ['Đăng thông báo nhắc nộp bài tập Định luật Ohm trước thứ Sáu', 'system'],
  ['Mở khóa học liệu Nâng cao chuyên đề Sóng dừng & Giao thoa', 'lesson'],
  ['Phê duyệt 3 tài khoản sinh viên mới nhập học K26', 'user'],
  ['Cập nhật ngân hàng 24 câu hỏi trắc nghiệm 6 chuyên đề', 'assignment'],
  ['Xuất bảng thống kê tiến độ lớp học học kỳ 1', 'system'],
  ['Kiểm tra và tối ưu hiệu năng mô phỏng 3D trên thiết bị di động', 'simulation'],
  ['Gửi nhắc nhở ôn tập cho sinh viên có điểm trung bình dưới 5', 'system'],
  ['Bổ sung giải thích trực quan cho phản xạ toàn phần lăng kính', 'lesson'],
  ['Cập nhật thang điểm đạt chuẩn học phần (≥ 5.0 điểm)', 'system']
];

const activityLogs = [...baseLogs];
for (let i = 0; i < 20; i++) {
  const actorObj = i % 3 === 0 ? users[0] : pick(teachers);
  const [action, type] = extraActions[i % extraActions.length];
  activityLogs.push({
    id: `log-${i + 5}`,
    actor: actorObj.name,
    action: `${action}${i >= extraActions.length ? ` (đợt ${Math.floor(i / extraActions.length) + 1})` : ''}`,
    type,
    createdAt: isoDaysAgo(5 + i, intBetween(8, 20), intBetween(0, 55))
  });
}

// 6. Mở rộng notifications -> 16 thông báo (cập nhật khớp 30 ví dụ 3D / 6 chương)
const notifications = [
  {
    id: 'noti-1',
    userId: 'all',
    title: 'Cập nhật 30 ví dụ mô phỏng 3D (6 chương)',
    message: 'Phòng thí nghiệm 3D đã bổ sung đủ 5 ví dụ trực quan cho cả 6 chương Cơ – Nhiệt – Điện – Từ – Quang – Sóng kèm sơ đồ 2D đồng bộ.',
    type: 'info',
    read: false,
    senderRole: 'admin',
    createdAt: isoDaysAgo(1, 8, 15)
  },
  {
    id: 'noti-2',
    userId: 'all',
    title: 'Mở đợt nộp bài kiểm tra giữa kỳ HK1',
    message: 'Sinh viên các lớp K26 hoàn thành 6 bài kiểm tra trắc nghiệm trên mục Kiểm tra trước ngày 15/01/2027.',
    type: 'warning',
    read: false,
    senderRole: 'teacher',
    createdAt: isoDaysAgo(2, 9, 0)
  },
  {
    id: 'noti-3',
    userId: 'u-sv-1',
    title: 'Kết quả chấm bài Động lực học 3D',
    message: 'Chúc mừng bạn đạt 10/10 điểm bài Kiểm tra Động lực học & Ném xiên 3D!',
    type: 'success',
    read: false,
    senderRole: 'teacher',
    createdAt: isoDaysAgo(3, 14, 30)
  },
  {
    id: 'noti-4',
    userId: 'u-sv-3',
    title: 'Bài kiểm tra đang chờ chấm phản hồi',
    message: 'Bài nộp Điện học & Quang học của bạn đã được hệ thống ghi nhận và chờ giảng viên duyệt.',
    type: 'info',
    read: false,
    senderRole: 'system',
    createdAt: isoDaysAgo(4, 11, 20)
  }
];

const notifTemplates = [
  ['Lịch thực hành Mạch điện 3D (các lớp K26)', 'Sinh viên xem lại sơ đồ 2D mạch điện nối tiếp và song song trước buổi thực hành tuần này.', 'info'],
  ['Nhắc hạn bài tập Định luật Ohm (K26-KTDD02)', 'Hạn chót nộp bài tập thực hành Định luật Ohm là 20h00 thứ Sáu tuần này.', 'warning'],
  ['Mở bài giảng Biểu đồ lực FBD (K26-CK03)', 'Đã mở bài giảng tương tác Biểu đồ lực FBD trên mặt phẳng nghiêng kèm bài tập vẽ vector.', 'info'],
  ['Thí nghiệm Giao thoa sóng 3D (K26-VL04)', 'Mời các bạn thử nghiệm tính năng tương tác trên mặt nước 3D ở chuyên đề Giao thoa sóng.', 'success'],
  ['Cập nhật hướng dẫn Chu trình Carnot 4 kỳ', 'Các lớp K26 xem lại công thức đoạn nhiệt TV^(γ-1) = const và giản đồ p–V trong Lab Nhiệt học 3D.', 'info'],
  ['Kiểm tra nhanh Từ trường & Lực Lorentz', 'Sinh viên ôn lại quy tắc nắm tay phải với ống dây Solenoid và chiều lực Lorentz cho Electron/Proton.', 'warning'],
  ['Gợi ý ôn tập Khúc xạ & Phản xạ toàn phần', 'Mở mô phỏng Lăng kính Thủy tinh Crown (n = 1.52) và Thủy tinh chì (n = 1.66) để so sánh góc lệch D.', 'info'],
  ['Mở bộ 24 thẻ Flashcard ôn thi nhanh', 'Mục Luyện tập đã bổ sung bộ lọc thẻ chưa thuộc cho toàn bộ 6 chuyên đề Vật lý đại cương.', 'success'],
  ['Lưu ý định dạng câu hỏi tự nhập số', 'Khi làm bài kiểm tra câu hỏi số học, chú ý đổi đại lượng về chuẩn SI trước khi nhập kết quả (± sai số %).', 'warning'],
  ['Công bố đáp án tham khảo Ném xiên 3D', 'Các em có thể xem lại lời giải chi tiết bài Động lực học trong mục Tiến độ học tập của tôi.', 'info'],
  ['Nhắc chuẩn bị Sóng dừng trên dây đàn hồi', 'Thực hành quan sát nút/bụng với bậc hài n = 1..5 và kiểm chứng hệ thức λ = 2L/n trước buổi học.', 'info'],
  ['Hoàn thiện hồ sơ & kiểm tra email lớp', 'Đề nghị sinh viên rà soát họ tên, mã lớp trong trang Hồ sơ cá nhân để xuất bảng điểm chính xác.', 'success']
];

for (let i = 0; i < 12; i++) {
  const [title, message, type] = notifTemplates[i % notifTemplates.length];
  const targetUser = i % 4 === 0 ? 'all' : activeStudents[i % activeStudents.length].id;
  notifications.push({
    id: `noti-${i + 5}`,
    userId: targetUser,
    title,
    message,
    type,
    read: i > 6,
    senderRole: i % 3 === 0 ? 'admin' : 'teacher',
    createdAt: isoDaysAgo(5 + i, intBetween(8, 19), intBetween(0, 50))
  });
}

// 7. Cấu hình hệ thống (singleton chuẩn json-server)
const settings = {
  siteName: 'PhysicsSim',
  semester: 'HK1 2026–2027',
  requireApprovalForTeachers: true,
  requireApprovalForAll: false,
  passScore: 5.0,
  maintenanceMode: false,
  updatedAt: '2026-12-30T00:00:00Z'
};

const finalDb = {
  users,
  topics,
  courses,
  lessons,
  simulations,
  flashcards,
  questions,
  assignments,
  submissions,
  progress,
  activityLogs,
  notifications,
  settings
};

// Kiểm tra toàn vẹn quan hệ trước khi ghi file
function assertIntegrity(db) {
  const userIds = new Set();
  const emails = new Set();
  for (const u of db.users) {
    if (userIds.has(u.id)) throw new Error(`Trùng user.id: ${u.id}`);
    if (emails.has(u.email.toLowerCase())) throw new Error(`Trùng email: ${u.email}`);
    userIds.add(u.id);
    emails.add(u.email.toLowerCase());
  }

  const topicIds = new Set(db.topics.map(t => t.id));
  const lessonIds = new Set(db.lessons.map(l => l.id));
  const asgIds = new Set(db.assignments.map(a => a.id));

  for (const c of db.courses) {
    if (!topicIds.has(c.topicId)) throw new Error(`course ${c.id} tham chiếu topicId không tồn tại: ${c.topicId}`);
  }
  for (const s of db.simulations) {
    if (!topicIds.has(s.topicId)) throw new Error(`simulation ${s.id} tham chiếu topicId không tồn tại: ${s.topicId}`);
  }
  const subIds = new Set();
  for (const sub of db.submissions) {
    if (subIds.has(sub.id)) throw new Error(`Trùng submission.id: ${sub.id}`);
    subIds.add(sub.id);
    if (!userIds.has(sub.userId)) throw new Error(`submission ${sub.id} tham chiếu userId không tồn tại: ${sub.userId}`);
    if (!asgIds.has(sub.assignmentId)) throw new Error(`submission ${sub.id} tham chiếu assignmentId không tồn tại: ${sub.assignmentId}`);
  }
  const prIds = new Set();
  const prPairs = new Set();
  for (const pr of db.progress) {
    if (prIds.has(pr.id)) throw new Error(`Trùng progress.id: ${pr.id}`);
    prIds.add(pr.id);
    const pair = `${pr.userId}::${pr.lessonId}`;
    if (prPairs.has(pair)) throw new Error(`Trùng cặp progress (userId, lessonId): ${pair}`);
    prPairs.add(pair);
    if (!userIds.has(pr.userId)) throw new Error(`progress ${pr.id} tham chiếu userId không tồn tại: ${pr.userId}`);
    if (!lessonIds.has(pr.lessonId)) throw new Error(`progress ${pr.id} tham chiếu lessonId không tồn tại: ${pr.lessonId}`);
  }
  for (const n of db.notifications) {
    if (n.userId !== 'all' && !userIds.has(n.userId)) {
      throw new Error(`notification ${n.id} tham chiếu userId không tồn tại: ${n.userId}`);
    }
  }
}

assertIntegrity(finalDb);

// Ghi db.json
const jsonText = JSON.stringify(finalDb, null, 2);
fs.writeFileSync(DB_PATH, jsonText + '\n', 'utf8');

// Ghi js/db-fallback.js đồng bộ 100% với db.json (hỗ trợ mở trực tiếp file:///)
const fallbackText =
  `/**\n` +
  ` * js/db-fallback.js (tự động sinh bởi seed-db.js — không sửa tay)\n` +
  ` * Lớp dữ liệu dự phòng cuối cùng khi trình duyệt chặn CORS (mở trực tiếp file:///).\n` +
  ` */\n` +
  `window.APP_FALLBACK_DB = ${jsonText};\n`;
fs.writeFileSync(FALLBACK_PATH, fallbackText, 'utf8');

console.log('Seed thành công & đã kiểm chứng 100% khóa ngoại:');
for (const [key, val] of Object.entries(finalDb)) {
  console.log(`  - ${key}: ${Array.isArray(val) ? val.length : 'object'}`);
}
console.log(`Kích thước db.json: ${(Buffer.byteLength(jsonText, 'utf8') / 1024).toFixed(1)} KB`);
