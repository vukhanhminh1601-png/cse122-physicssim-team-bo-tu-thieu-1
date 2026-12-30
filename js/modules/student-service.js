/**
 * js/modules/student-service.js
 * Module dịch vụ dữ liệu cho vai trò Sinh viên (SV1 / nhóm phát triển chia nhánh dev).
 * Sử dụng tầng api.js kèm Callback và đủ 5 Higher-Order Functions (.filter, .map, .reduce, .find, .sort).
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
 * Tổng hợp dữ liệu bảng tiến độ cá nhân cho 1 sinh viên.
 * @param {string} userId - ID sinh viên (VD: 'u-sv-1')
 * @param {Function} [onReady] - Callback nhận dữ liệu đã tổng hợp
 */
export async function getStudentDashboardData(userId, onReady) {
  const [topics, lessons, assignments, progress, submissions] = await Promise.all([
    api.getAll('topics'),
    api.getAll('lessons'),
    api.getAll('assignments'),
    api.getAll('progress'),
    api.getAll('submissions')
  ]);

  // .filter(): lấy đúng tiến độ và bài nộp thuộc sinh viên đang xem
  const myProgress = filterRecords(progress, p => p.userId === userId);
  const mySubs = filterRecords(submissions, s => s.userId === userId);
  const completedLessons = filterRecords(myProgress, p => p.completed);

  // .reduce(): tính tổng điểm trung bình các bài đã có điểm
  const gradedSubs = filterRecords(mySubs, s => s.status === 'graded' && Number.isFinite(Number(s.score)));
  const totalScore = reduceSummary(gradedSubs, (sum, s) => sum + Number(s.score), 0);
  const avgScore = gradedSubs.length ? Number((totalScore / gradedSubs.length).toFixed(2)) : 0;

  // .map() + .find(): thống kê tiến độ theo 6 chuyên đề
  const topicBreakdown = mapRecords(
    sortRecords(topics, (a, b) => (a.order || 0) - (b.order || 0)),
    (topic) => {
      const topicLessons = filterRecords(lessons, l => l.topicId === topic.id);
      const doneCount = filterRecords(topicLessons, les =>
        Boolean(myProgress.find(p => p.lessonId === les.id && p.completed))
      ).length;
      const pct = topicLessons.length ? Math.round((doneCount / topicLessons.length) * 100) : 0;
      return {
        topicId: topic.id,
        name: topic.name,
        icon: topic.icon,
        doneCount,
        totalLessons: topicLessons.length,
        percent: pct
      };
    }
  );

  // .sort() + .map() + .find(): danh sách bài nộp gần nhất kèm tên bài tập
  const recentSubmissions = mapRecords(
    sortRecords(mySubs, (a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)),
    (sub) => {
      const asg = findRecordById(assignments, sub.assignmentId);
      return {
        ...sub,
        assignmentTitle: asg?.title || sub.assignmentId
      };
    }
  );

  const summary = {
    userId,
    completedCount: completedLessons.length,
    totalLessons: lessons.length,
    overallPercent: lessons.length ? Math.round((completedLessons.length / lessons.length) * 100) : 0,
    submissionCount: mySubs.length,
    avgScore,
    topicBreakdown,
    recentSubmissions
  };

  if (typeof onReady === 'function') onReady(summary);
  return summary;
}
