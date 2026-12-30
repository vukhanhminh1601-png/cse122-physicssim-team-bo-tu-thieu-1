/**
 * js/modules/admin-service.js
 * Module dịch vụ dữ liệu cho vai trò Quản trị viên (KPI hệ thống, duyệt/khóa tài khoản, reset DB).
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
 * Tổng hợp KPI hệ thống cho Admin Dashboard.
 * @param {Function} [onReady] - Callback nhận báo cáo tổng quan
 */
export async function getAdminOverview(onReady) {
  const [users, topics, courses, lessons, simulations, assignments, submissions, activityLogs] = await Promise.all([
    api.getAll('users'),
    api.getAll('topics'),
    api.getAll('courses'),
    api.getAll('lessons'),
    api.getAll('simulations'),
    api.getAll('assignments'),
    api.getAll('submissions'),
    api.getAll('activityLogs')
  ]);

  // .reduce(): thống kê số lượng người dùng theo vai trò và trạng thái
  const roleCounts = reduceSummary(users, (acc, u) => {
    const r = u.role || 'student';
    acc[r] = (acc[r] || 0) + 1;
    return acc;
  }, {});

  const statusCounts = reduceSummary(users, (acc, u) => {
    const st = u.status || 'active';
    acc[st] = (acc[st] || 0) + 1;
    return acc;
  }, {});

  // .filter(): danh sách tài khoản chờ phê duyệt
  const pendingUsers = filterRecords(users, u => u.status === 'pending');

  // .map(): phân bố mô phỏng 3D theo từng chuyên đề
  const simByTopic = mapRecords(
    sortRecords(topics, (a, b) => (a.order || 0) - (b.order || 0)),
    (topic) => ({
      topicId: topic.id,
      name: topic.name,
      icon: topic.icon,
      count: filterRecords(simulations, s => s.topicId === topic.id).length
    })
  );

  // .sort(): 10 nhật ký hoạt động mới nhất
  const recentLogs = sortRecords(activityLogs, (a, b) =>
    new Date(b.createdAt) - new Date(a.createdAt)
  ).slice(0, 10);

  const overview = {
    totalUsers: users.length,
    roleCounts,
    statusCounts,
    pendingUsers,
    totalCourses: courses.length,
    totalLessons: lessons.length,
    totalSimulations: simulations.length,
    totalAssignments: assignments.length,
    totalSubmissions: submissions.length,
    simByTopic,
    recentLogs
  };

  if (typeof onReady === 'function') onReady(overview);
  return overview;
}

/**
 * Duyệt / từ chối / khóa / mở khóa tài khoản người dùng kèm ghi nhật ký hệ thống.
 */
export async function updateUserStatus(userId, status, actorName = 'Quản trị viên') {
  const users = await api.getAll('users');
  const target = findRecordById(users, userId);
  if (!target) return null;

  const updated = await api.update('users', userId, { status });
  const labels = {
    active: 'Kích hoạt / Duyệt',
    pending: 'Chuyển chờ duyệt',
    rejected: 'Từ chối',
    locked: 'Tạm khóa'
  };
  await api.logActivity(actorName, `${labels[status] || status} tài khoản ${target.name} (${target.email})`, 'user');
  return updated;
}

/**
 * Khôi phục toàn bộ dữ liệu mẫu từ db.json gốc.
 */
export async function resetAllData() {
  return api.resetDatabase();
}
