/**
 * js/modules/teacher-service.js
 * Module dịch vụ dữ liệu cho vai trò Giảng viên (phân tích lớp học, chấm bài, thông báo).
 * Áp dụng Callback và đủ 5 Higher-Order Functions (.filter, .map, .reduce, .find, .sort).
 */

import {
  api,
  filterRecords,
  findRecordById,
  mapRecords,
  reduceSummary,
  sortRecords
} from '../api.js';

/**
 * Chuẩn hóa nhãn lớp để tránh lặp chữ "Lớp Lớp ...".
 */
export function formatClassLabel(cls = '') {
  const clean = String(cls).trim();
  if (!clean) return 'Toàn bộ lớp';
  return /^lớp\s+/i.test(clean) ? clean : `Lớp ${clean}`;
}

/**
 * Phân tích tổng quan lớp học theo bộ lọc tên lớp.
 * @param {string} [classFilter='all'] - Tên lớp hoặc 'all'
 * @param {Function} [onReady] - Callback nhận kết quả phân tích
 */
export async function getClassAnalytics(classFilter = 'all', onReady) {
  const [users, lessons, progress, submissions, assignments] = await Promise.all([
    api.getAll('users'),
    api.getAll('lessons'),
    api.getAll('progress'),
    api.getAll('submissions'),
    api.getAll('assignments')
  ]);

  // .filter(): chọn đúng sinh viên theo lớp
  const allStudents = filterRecords(users, u => u.role === 'student');
  const students = classFilter && classFilter !== 'all'
    ? filterRecords(allStudents, s => s.department === classFilter)
    : allStudents;

  const studentIds = new Set(mapRecords(students, s => s.id));
  const classSubs = filterRecords(submissions, s => studentIds.has(s.userId));
  const gradedSubs = filterRecords(classSubs, s => s.status === 'graded' && Number.isFinite(Number(s.score)));
  const pendingSubs = filterRecords(classSubs, s => s.status === 'pending');

  // .reduce(): tính điểm trung bình toàn lớp
  const sumScore = reduceSummary(gradedSubs, (acc, s) => acc + Number(s.score), 0);
  const averageScore = gradedSubs.length ? Number((sumScore / gradedSubs.length).toFixed(2)) : 0;

  // .map() + .sort(): bảng xếp hạng tiến độ học viên
  const totalLessonCount = Math.max(1, lessons.length);
  const leaderboard = sortRecords(
    mapRecords(students, (sv) => {
      const done = filterRecords(progress, p => p.userId === sv.id && p.completed).length;
      const svGraded = filterRecords(gradedSubs, s => s.userId === sv.id);
      const svAvg = svGraded.length
        ? reduceSummary(svGraded, (sum, s) => sum + Number(s.score), 0) / svGraded.length
        : null;
      return {
        id: sv.id,
        name: sv.name,
        department: sv.department,
        status: sv.status,
        completedLessons: done,
        progressPct: Math.round((done / totalLessonCount) * 100),
        avgScore: svAvg !== null ? Number(svAvg.toFixed(1)) : null
      };
    }),
    (a, b) => (b.avgScore ?? -1) - (a.avgScore ?? -1) || b.progressPct - a.progressPct
  );

  // .map() + .find(): danh sách bài chờ chấm kèm tên SV & bài tập
  const pendingQueue = mapRecords(pendingSubs, (sub) => {
    const sv = findRecordById(students, sub.userId);
    const asg = findRecordById(assignments, sub.assignmentId);
    return {
      ...sub,
      studentName: sv?.name || sub.userId,
      assignmentTitle: asg?.title || sub.assignmentId
    };
  });

  const analytics = {
    totalStudents: students.length,
    gradedCount: gradedSubs.length,
    pendingCount: pendingSubs.length,
    averageScore,
    leaderboard,
    pendingQueue
  };

  if (typeof onReady === 'function') onReady(analytics);
  return analytics;
}

/**
 * Gửi thông báo tới toàn bộ học viên hoặc riêng 1 lớp.
 */
export async function sendClassNotification(teacherName, className, message) {
  const cleanMsg = String(message || '').trim();
  if (!cleanMsg) throw new Error('Nội dung thông báo không được để trống.');

  if (!className || className === 'all') {
    const created = await api.create('notifications', {
      userId: 'all',
      title: 'Thông báo từ Giảng viên',
      message: cleanMsg,
      type: 'info',
      read: false,
      senderRole: 'teacher'
    });
    await api.logActivity(teacherName || 'Giảng viên', `Đăng thông báo chung: "${cleanMsg.slice(0, 60)}"`, 'system');
    return [created];
  }

  const allStudents = await api.getAll('users', { role: 'student', department: className });
  const title = `Thông báo ${formatClassLabel(className)}`;
  const results = [];
  for (const sv of allStudents) {
    results.push(await api.create('notifications', {
      userId: sv.id,
      title,
      message: cleanMsg,
      type: 'info',
      read: false,
      senderRole: 'teacher'
    }));
  }
  await api.logActivity(teacherName || 'Giảng viên', `Gửi ${title}: "${cleanMsg.slice(0, 60)}"`, 'system');
  return results;
}
