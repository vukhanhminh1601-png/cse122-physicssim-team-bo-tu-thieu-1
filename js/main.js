/**
 * js/main.js
 * Module dùng chung cho toàn bộ trang PhysicsSim:
 * - Navbar động theo vai trò (Khách / Sinh viên / Giảng viên / Quản trị)
 * - Bộ chuyển vai trò demo nhanh (Role Switcher) & kiểm soát quyền truy cập (Route Guard)
 * - Chuyển đổi giao diện Sáng / Tối (Light / Dark Mode)
 * - Hệ thống Toast notification và tiện ích định dạng
 */

import { api } from './api.js';
import { togglePhysicsToolkit } from './modules/physics-toolkit.js';

const AUTH_KEY = 'physicssim_current_user';
const THEME_KEY = 'physicssim_theme';
const SYSTEM_CONFIG_KEY = 'physicssim_system_config';

export const DEFAULT_SYSTEM_CONFIG = {
  siteName: 'PhysicsSim',
  requireApprovalForTeachers: true,
  requireApprovalForAll: false,
  passScore: 5.0,
  maintenanceMode: false
};

export function getSystemConfig() {
  try {
    const raw = localStorage.getItem(SYSTEM_CONFIG_KEY);
    if (!raw) return { ...DEFAULT_SYSTEM_CONFIG };
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_SYSTEM_CONFIG, ...(parsed && typeof parsed === 'object' ? parsed : {}) };
  } catch {
    return { ...DEFAULT_SYSTEM_CONFIG };
  }
}

export function saveSystemConfig(patch = {}) {
  const next = { ...getSystemConfig(), ...patch };
  try {
    localStorage.setItem(SYSTEM_CONFIG_KEY, JSON.stringify(next));
  } catch (err) {
    console.warn('[PhysicsSim] Không thể lưu cấu hình hệ thống:', err);
  }
  return next;
}

// Các tài khoản demo tương ứng với db.json để chuyển nhanh trên thanh điều hướng
const DEMO_ROLE_EMAILS = {
  student: 'sv.nam@physicssim.edu.vn',
  teacher: 'gv.an@physicssim.edu.vn',
  admin: 'admin@physicssim.edu.vn'
};

export const ROLE_LABELS = {
  guest: 'Khách',
  student: 'Sinh viên',
  teacher: 'Giảng viên',
  admin: 'Quản trị viên'
};

/**
 * Xác định đang đứng trong thư mục /pages/ hay ở thư mục gốc.
 */
export function isInPagesDir() {
  return window.location.pathname.replace(/\\/g, '/').includes('/pages/');
}

/**
 * Tạo đường dẫn tương đối chính xác từ trang hiện tại.
 */
export function resolvePath(pathFromRoot) {
  const clean = pathFromRoot.replace(/^\/+/, '');
  return isInPagesDir() ? `../${clean}` : `./${clean}`;
}

/**
 * Chống XSS khi render chuỗi do người dùng nhập vào HTML.
 */
export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Kiểm tra mã màu hex an toàn khi đưa vào thuộc tính style nội tuyến.
 */
export function isSafeHexColor(val, fallback = '#0284c7') {
  return typeof val === 'string' && /^#[0-9a-f]{3,8}$/i.test(val.trim()) ? val.trim() : fallback;
}

/**
 * Làm sạch HTML rich-text theo allowlist bằng DOMParser (không bao giờ thực thi event handler khi parse).
 */
export function sanitizeRichHtml(raw = '') {
  const ALLOWED_TAGS = new Set([
    'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'sub', 'sup',
    'h1', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'blockquote', 'pre',
    'code', 'span', 'div', 'a', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'hr'
  ]);
  const DROP_CONTENT_TAGS = new Set([
    'script', 'style', 'iframe', 'object', 'embed', 'svg', 'math',
    'form', 'base', 'meta', 'link', 'template', 'noscript', 'textarea'
  ]);
  const ALLOWED_ATTRS = new Set(['class', 'title', 'colspan', 'rowspan', 'href', 'target', 'rel']);

  const doc = new DOMParser().parseFromString(String(raw || ''), 'text/html');

  function cleanNode(node) {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.COMMENT_NODE) {
        child.remove();
        continue;
      }
      if (child.nodeType !== Node.ELEMENT_NODE) continue;
      const tag = child.tagName.toLowerCase();
      if (DROP_CONTENT_TAGS.has(tag)) {
        child.remove();
        continue;
      }
      if (!ALLOWED_TAGS.has(tag)) {
        cleanNode(child);
        const parent = child.parentNode;
        while (child.firstChild) parent.insertBefore(child.firstChild, child);
        child.remove();
        continue;
      }

      for (const attr of Array.from(child.attributes)) {
        const name = attr.name.toLowerCase();
        if (name.startsWith('on') || !ALLOWED_ATTRS.has(name)) {
          child.removeAttribute(attr.name);
          continue;
        }
        if ((name === 'href' || name === 'target' || name === 'rel') && tag !== 'a') {
          child.removeAttribute(attr.name);
          continue;
        }
        if ((name === 'colspan' || name === 'rowspan') && tag !== 'td' && tag !== 'th') {
          child.removeAttribute(attr.name);
          continue;
        }
        if (name === 'target') {
          const tv = attr.value.trim().toLowerCase();
          if (tv !== '_blank' && tv !== '_self') child.removeAttribute('target');
          else if (tv === '_blank') child.setAttribute('rel', 'noopener noreferrer');
        }
        if (name === 'href') {
          const val = attr.value.trim();
          const safe = /^(https?:|mailto:|#|\.\.?\/|\/(?!\/))/i.test(val);
          if (!safe) {
            child.removeAttribute('href');
          } else if (/^https?:/i.test(val)) {
            child.setAttribute('rel', 'noopener noreferrer');
          }
        }
      }
      cleanNode(child);
    }
  }

  cleanNode(doc.body);
  return doc.body.innerHTML;
}

/**
 * Kiểm tra đáp án câu hỏi dùng chung (hỗ trợ cả trắc nghiệm MCQ và tự nhập số numeric).
 */
export function isQuestionCorrect(q, picked) {
  if (!q) return false;
  if (picked === undefined || picked === null || String(picked).trim() === '') return false;
  if (q.type === 'numeric') {
    const userVal = Number(picked);
    const expected = Number(q.numericAnswer);
    if (!Number.isFinite(userVal) || !Number.isFinite(expected)) return false;
    const pct = q.tolerancePct ?? 3;
    const tol = Math.max(1e-6, Math.abs(expected) * (Number(pct) / 100));
    return Math.abs(userVal - expected) <= tol;
  }
  const idx = Number(picked);
  return Number.isFinite(idx) && idx === Number(q.correctIndex);
}

/**
 * Chuyển các ký hiệu Vật lý dạng gạch dưới (k_B, N_A, H_max, v_x, R_đèn, μ_k...)
 * và ký hiệu mũ/khoa học (1.381e-23, ^(γ−1)) sang thẻ <sub>/<sup> an toàn (đã escape HTML).
 */
export function formatPhysicsHtml(str = '') {
  let out = escapeHtml(str);
  out = out.replace(/(\d+(?:\.\d+)?)e([+-]?\d+)/g, (_, m, exp) => {
    const cleanExp = exp.startsWith('-') ? '−' + exp.slice(1) : exp.replace(/^\+/, '');
    return `${m} × 10<sup>${cleanExp}</sup>`;
  });
  out = out.replace(/\^\(([^)]+)\)/g, '<sup>$1</sup>');
  out = out.replace(/([A-Za-zÀ-ỹα-ωΑ-Ω])_([A-Za-z0-9À-ỹ⊥]+)/g, '$1<sub>$2</sub>');
  return out;
}

/**
 * Chỉ chuyển ký hiệu Vật lý trong phần text thuần của chuỗi HTML sẵn có (không chạm vào thẻ/thuộc tính).
 */
export function formatPhysicsInHtml(html = '') {
  return String(html)
    .split(/(<(?:"[^"]*"|'[^']*'|[^>])+>)/g)
    .map((part, idx) => {
      if (idx % 2 === 1) return part;
      return part
        .replace(/\^\(([^)]+)\)/g, '<sup>$1</sup>')
        .replace(/([A-Za-zÀ-ỹα-ωΑ-Ω])_([A-Za-z0-9À-ỹ⊥]+)/g, '$1<sub>$2</sub>');
    })
    .join('');
}

/**
 * Định dạng ngày theo chuẩn Việt Nam.
 */
export function formatDate(isoStr) {
  if (!isoStr) return '—';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return isoStr;
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/**
 * Lấy chữ cái đầu làm avatar (đã escape an toàn).
 */
export function getInitials(name = 'PS') {
  const parts = String(name).trim().split(/\s+/);
  const raw = parts.length === 1
    ? parts[0].slice(0, 2).toUpperCase()
    : (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return escapeHtml(raw);
}

let cachedTopicsMap = {};

/**
 * Ánh xạ thông tin hiển thị cho các chuyên đề Vật lý (tự cập nhật với chủ đề mới từ DB).
 */
export function getTopicBadge(topicId) {
  const map = {
    't-mechanics': { label: 'Cơ học', cls: 'badge-blue', icon: '⚙️' },
    't-thermo': { label: 'Nhiệt học', cls: 'badge-orange', icon: '🔥' },
    't-electric': { label: 'Điện học', cls: 'badge-yellow', icon: '⚡' },
    't-magnetism': { label: 'Từ học', cls: 'badge-teal', icon: '🧲' },
    't-optics': { label: 'Quang học', cls: 'badge-purple', icon: '🌈' },
    't-waves': { label: 'Sóng', cls: 'badge-cyan', icon: '🌊' }
  };
  if (map[topicId]) return map[topicId];
  const custom = cachedTopicsMap[topicId];
  if (custom) {
    return {
      label: escapeHtml(custom.name || 'Vật lý'),
      cls: 'badge-blue',
      icon: escapeHtml(custom.icon || '⚛️')
    };
  }
  return { label: 'Vật lý', cls: 'badge-gray', icon: '⚛️' };
}

/* ==========================================================================
   Quản lý Giao diện Sáng / Tối (Dark / Light Mode)
   ========================================================================== */
export function getTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'dark' || saved === 'light') return saved;
  return 'light';
}

export function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(THEME_KEY, theme);
  const btn = document.getElementById('theme-toggle-btn');
  if (btn) {
    btn.innerHTML = theme === 'dark' ? '☀️' : '🌙';
    btn.title = theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối';
  }
  window.dispatchEvent(new CustomEvent('physicssim:theme', { detail: theme }));
}

export function toggleTheme() {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  applyTheme(next);
}

/* ==========================================================================
   Quản lý Phiên Đăng nhập & Vai trò
   ========================================================================== */
export function getCurrentUser() {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function getCurrentRole() {
  const user = getCurrentUser();
  return user?.role || 'guest';
}

export function setCurrentUser(user) {
  if (!user) {
    localStorage.removeItem(AUTH_KEY);
  } else {
    // Không bao giờ lưu mật khẩu plaintext vào localStorage
    const { password, ...safeUser } = user;
    localStorage.setItem(AUTH_KEY, JSON.stringify(safeUser));
  }
}

export function logoutUser() {
  setCurrentUser(null);
  showToast('Đã đăng xuất khỏi hệ thống.', 'info');
  setTimeout(() => {
    window.location.href = resolvePath('index.html');
  }, 350);
}

/**
 * Chuyển nhanh vai trò demo (dành cho giảng viên/người đánh giá kiểm thử mọi màn hình).
 */
export async function switchDemoRole(role) {
  const currentFile = window.location.pathname.split('/').pop() || 'index.html';
  const staffOnly = ['admin-dashboard.html', 'admin-users.html', 'admin-topics.html', 'class-stats.html', 'lesson-editor.html', 'sim-editor.html', 'assignment-manager.html', 'settings.html'];
  const authOnly = [...staffOnly, 'profile.html', 'exam-taking.html'];

  if (role === 'guest') {
    setCurrentUser(null);
    showToast('Đã chuyển sang chế độ Khách.', 'info');
    if (authOnly.includes(currentFile)) {
      window.location.href = resolvePath('index.html');
    } else {
      window.location.reload();
    }
    return;
  }

  const users = await api.getAll('users');
  const targetEmail = DEMO_ROLE_EMAILS[role];
  const found = users.find(u => u.email === targetEmail) || users.find(u => u.role === role);

  if (found) {
    setCurrentUser(found);
    showToast(`Đang xem với vai trò ${ROLE_LABELS[role]} (${found.name})`, 'success');
    setTimeout(() => {
      if (role === 'teacher') {
        window.location.href = resolvePath('pages/class-stats.html');
      } else if (role === 'admin') {
        window.location.href = resolvePath('pages/admin-dashboard.html');
      } else if (role === 'student' && (staffOnly.includes(currentFile) || currentFile === '403.html')) {
        const fromParam = new URLSearchParams(window.location.search).get('from') || '';
        const allowedStudentTargets = ['exam-taking.html', 'profile.html', 'my-progress.html', 'practice.html', 'lesson-view.html', 'simulation.html', 'courses.html', 'sim-library.html', 'notifications.html'];
        window.location.href = allowedStudentTargets.includes(fromParam)
          ? resolvePath(`pages/${fromParam}`)
          : resolvePath('pages/my-progress.html');
      } else {
        window.location.reload();
      }
    }, 250);
  } else {
    showToast('Không tìm thấy tài khoản demo cho vai trò này.', 'error');
  }
}

/**
 * Bảo vệ trang theo vai trò cho phép. Nếu không đủ quyền sẽ chuyển về pages/403.html.
 */
export function requireRole(allowedRoles = []) {
  const currentRole = getCurrentRole();
  if (!allowedRoles.includes(currentRole)) {
    const from = encodeURIComponent(window.location.pathname.split('/').pop() || '');
    const need = encodeURIComponent(allowedRoles.join(','));
    window.location.replace(resolvePath(`pages/403.html?from=${from}&need=${need}`));
    return false;
  }
  return true;
}

/* ==========================================================================
   Toast Notifications
   ========================================================================== */
export function showToast(message, type = 'info', duration = 3200) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = { success: '✅', error: '⛔', warning: '⚠️', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    toast.style.transition = 'all 0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, duration);
}

/* ==========================================================================
   Render Navbar & Footer dùng chung
   ========================================================================== */
function getNavItemsByRole(role) {
  if (role === 'student') {
    return [
      { label: 'Khóa học', href: 'pages/courses.html' },
      { label: 'Bài giảng', href: 'pages/lesson-view.html' },
      { label: 'Thí nghiệm 3D', href: 'pages/simulation.html' },
      { label: 'Luyện tập', href: 'pages/practice.html' },
      { label: 'Kiểm tra', href: 'pages/exam-taking.html' },
      { label: 'Tiến độ', href: 'pages/my-progress.html' }
    ];
  }
  if (role === 'teacher') {
    return [
      { label: 'Không gian GV', href: 'pages/class-stats.html' },
      { label: 'Soạn bài', href: 'pages/lesson-editor.html' },
      { label: 'Cấu hình 3D', href: 'pages/sim-editor.html' },
      { label: 'Bài tập & Đề', href: 'pages/assignment-manager.html' },
      { label: 'Thư viện 3D', href: 'pages/sim-library.html' }
    ];
  }
  if (role === 'admin') {
    return [
      { label: 'Tổng quan', href: 'pages/admin-dashboard.html' },
      { label: 'Người dùng', href: 'pages/admin-users.html' },
      { label: 'Chủ đề Vật lý', href: 'pages/admin-topics.html' },
      { label: 'Cài đặt', href: 'pages/settings.html' },
      { label: 'Thí nghiệm 3D', href: 'pages/simulation.html' }
    ];
  }
  // Mặc định: Khách (guest)
  return [
    { label: 'Trang chủ', href: 'index.html' },
    { label: 'Khóa học', href: 'pages/courses.html' },
    { label: 'Thư viện 3D', href: 'pages/sim-library.html' },
    { label: 'Phòng lab 3D', href: 'pages/simulation.html' },
    { label: 'Luyện tập', href: 'pages/practice.html' }
  ];
}

function renderNavbar() {
  const header = document.getElementById('app-navbar');
  if (!header) return;

  const user = getCurrentUser();
  const role = getCurrentRole();
  const navItems = getNavItemsByRole(role);
  const currentFile = window.location.pathname.split('/').pop() || 'index.html';

  const linksHtml = navItems.map(item => {
    const file = item.href.split('/').pop();
    const isActive = file === currentFile ? 'active' : '';
    return `<li><a class="nav-link ${isActive}" href="${resolvePath(item.href)}">${item.label}</a></li>`;
  }).join('');

  const roleOptions = [
    { key: 'guest', icon: '👀', label: 'Khách', desc: 'Xem khóa học & Lab 3D' },
    { key: 'student', icon: '🎓', label: 'Sinh viên', desc: 'Học bài, luyện tập & thi' },
    { key: 'teacher', icon: '👨‍🏫', label: 'Giảng viên', desc: 'Soạn bài, 3D & chấm điểm' },
    { key: 'admin', icon: '🛡️', label: 'Quản trị', desc: 'Duyệt user & cấu hình' }
  ];
  const currentRoleMeta = roleOptions.find(o => o.key === role) || roleOptions[0];
  const roleMenuItemsHtml = roleOptions.map(opt => {
    const isActive = opt.key === role;
    return `
      <button type="button" class="role-menu-item ${isActive ? 'active' : ''}" role="menuitemradio" aria-checked="${isActive}" data-switch-role="${opt.key}">
        <span class="role-menu-icon">${opt.icon}</span>
        <span class="role-menu-text">
          <span class="role-menu-title">${opt.label}</span>
          <span class="role-menu-desc">${opt.desc}</span>
        </span>
        <span class="role-menu-check" aria-hidden="true">${isActive ? '✓' : ''}</span>
      </button>
    `;
  }).join('');

  const authHtml = user
    ? `
      <a class="user-chip" href="${resolvePath('pages/profile.html')}" title="Hồ sơ cá nhân">
        <span class="avatar-circle">${getInitials(user.name)}</span>
        <span class="user-name-text">${escapeHtml(user.name)}</span>
      </a>
      <button class="btn btn-ghost btn-sm" id="btn-logout" title="Đăng xuất">Thoát</button>
    `
    : `
      <a class="btn btn-ghost btn-sm" href="${resolvePath('pages/login.html')}">Đăng nhập</a>
      <a class="btn btn-primary btn-sm" href="${resolvePath('pages/register.html')}">Đăng ký</a>
    `;

  header.className = 'navbar';
  header.innerHTML = `
    <div class="container navbar-inner">
      <a class="nav-brand" href="${resolvePath('index.html')}">
        <span class="brand-mark">Φ</span>
        <span class="nav-brand-text">
          <span>Physics<span style="color:var(--primary)">Sim</span></span>
          <span class="nav-brand-sub">BTL-04 · VẬT LÝ ĐẠI CƯƠNG</span>
        </span>
      </a>

      <ul class="nav-links" id="nav-links-list">
        ${linksHtml}
      </ul>

      <div class="nav-actions">
        <div class="role-switcher" id="role-switcher">
          <button type="button" class="role-switcher-trigger" id="role-switcher-trigger" aria-haspopup="menu" aria-expanded="false" title="Chuyển nhanh vai trò để trải nghiệm hệ thống">
            <span class="role-switcher-label text-muted">Vai trò:</span>
            <span class="role-switcher-current">${currentRoleMeta.icon} ${currentRoleMeta.label}</span>
            <svg class="role-switcher-chevron" width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M5.5 7.75L10 12.25L14.5 7.75" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <div class="role-menu" id="role-switcher-menu" role="menu" aria-label="Chuyển vai trò demo">
            <div class="role-menu-header">Chuyển nhanh vai trò</div>
            ${roleMenuItemsHtml}
          </div>
        </div>

        <button class="theme-toggle" id="toolkit-toggle-btn" title="Sổ tay Hằng số & Đổi đơn vị Vật lý" aria-label="Sổ tay Vật lý">📐</button>
        <a class="theme-toggle nav-icon-wrap" id="nav-noti-link" href="${resolvePath('pages/notifications.html')}" title="Trung tâm thông báo" aria-label="Thông báo">🔔<span class="nav-badge" id="nav-noti-badge" hidden></span></a>
        <button class="theme-toggle" id="theme-toggle-btn" aria-label="Đổi giao diện Sáng/Tối">🌙</button>

        ${authHtml}

        <button class="hamburger" id="nav-hamburger" aria-label="Mở menu" aria-expanded="false" aria-controls="nav-links-list">☰</button>
      </div>
    </div>
  `;

  // Gắn sự kiện tương tác Navbar
  document.getElementById('toolkit-toggle-btn')?.addEventListener('click', togglePhysicsToolkit);
  document.getElementById('theme-toggle-btn')?.addEventListener('click', toggleTheme);
  document.getElementById('btn-logout')?.addEventListener('click', logoutUser);

  const roleSwitcher = document.getElementById('role-switcher');
  const roleTrigger = document.getElementById('role-switcher-trigger');
  const closeRoleMenu = () => {
    roleSwitcher?.classList.remove('open');
    roleTrigger?.setAttribute('aria-expanded', 'false');
  };
  roleTrigger?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = roleSwitcher.classList.toggle('open');
    roleTrigger.setAttribute('aria-expanded', String(isOpen));
  });
  roleSwitcher?.querySelectorAll('[data-switch-role]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetRole = btn.dataset.switchRole;
      closeRoleMenu();
      if (targetRole !== role) switchDemoRole(targetRole);
    });
  });
  if (!window.__physicssimRoleMenuBound) {
    window.__physicssimRoleMenuBound = true;
    document.addEventListener('click', (e) => {
      const sw = document.getElementById('role-switcher');
      if (sw && !sw.contains(e.target)) {
        sw.classList.remove('open');
        document.getElementById('role-switcher-trigger')?.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const sw = document.getElementById('role-switcher');
        if (sw?.classList.contains('open')) {
          sw.classList.remove('open');
          document.getElementById('role-switcher-trigger')?.setAttribute('aria-expanded', 'false');
        }
      }
    });
  }

  const hamburger = document.getElementById('nav-hamburger');
  const navList = document.getElementById('nav-links-list');
  hamburger?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = navList?.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(Boolean(isOpen)));
  });
  if (!window.__physicssimMobileNavBound) {
    window.__physicssimMobileNavBound = true;
    document.addEventListener('click', (e) => {
      const nl = document.getElementById('nav-links-list');
      const hb = document.getElementById('nav-hamburger');
      if (nl?.classList.contains('open') && !nl.contains(e.target) && !hb?.contains(e.target)) {
        nl.classList.remove('open');
        hb?.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const nl = document.getElementById('nav-links-list');
        if (nl?.classList.contains('open')) {
          nl.classList.remove('open');
          document.getElementById('nav-hamburger')?.setAttribute('aria-expanded', 'false');
        }
      }
    });
  }

  renderMaintenanceBanner();
}

function renderMaintenanceBanner() {
  const existing = document.getElementById('maintenance-banner');
  const cfg = getSystemConfig();
  const header = document.getElementById('app-navbar');
  if (!cfg.maintenanceMode || !header) {
    existing?.remove();
    return;
  }
  const plainMsg = `🛠️ ${cfg.siteName || 'PhysicsSim'} đang ở chế độ bảo trì — Quản trị viên vẫn có thể cấu hình và kiểm tra dữ liệu.`;
  if (existing) {
    existing.querySelector('.container').textContent = plainMsg;
    return;
  }
  const banner = document.createElement('div');
  banner.id = 'maintenance-banner';
  banner.className = 'maintenance-banner';
  banner.setAttribute('role', 'status');
  const inner = document.createElement('div');
  inner.className = 'container';
  inner.textContent = plainMsg;
  banner.appendChild(inner);
  header.insertAdjacentElement('afterend', banner);
}

export function getBroadcastState(userId) {
  if (!userId) return { readIds: [], dismissedIds: [] };
  try {
    const raw = localStorage.getItem(`physicssim_broadcast_state_${userId}`);
    if (!raw) return { readIds: [], dismissedIds: [] };
    const parsed = JSON.parse(raw);
    return {
      readIds: Array.isArray(parsed?.readIds) ? parsed.readIds : [],
      dismissedIds: Array.isArray(parsed?.dismissedIds) ? parsed.dismissedIds : []
    };
  } catch {
    return { readIds: [], dismissedIds: [] };
  }
}

export function saveBroadcastState(userId, state) {
  if (!userId) return;
  try {
    localStorage.setItem(`physicssim_broadcast_state_${userId}`, JSON.stringify({
      readIds: [...new Set(state?.readIds || [])],
      dismissedIds: [...new Set(state?.dismissedIds || [])]
    }));
  } catch {}
}

export async function updateUnreadNotificationBadge() {
  const badge = document.getElementById('nav-noti-badge');
  const link = document.getElementById('nav-noti-link');
  if (!badge) return;
  try {
    const user = getCurrentUser();
    const bState = getBroadcastState(user?.id);
    const notifications = await api.getAll('notifications');
    const unreadCount = notifications.filter(n => {
      if (n.userId === 'all') {
        if (bState.dismissedIds.includes(n.id) || bState.readIds.includes(n.id)) return false;
        return !n.read;
      }
      if (n.read) return false;
      return Boolean(user && String(n.userId) === String(user.id));
    }).length;
    if (unreadCount > 0) {
      badge.textContent = unreadCount > 9 ? '9+' : String(unreadCount);
      badge.hidden = false;
      if (link) link.title = `Trung tâm thông báo (${unreadCount} chưa đọc)`;
    } else {
      badge.textContent = '';
      badge.hidden = true;
      if (link) link.title = 'Trung tâm thông báo';
    }
  } catch {
    badge.hidden = true;
    if (link) link.title = 'Trung tâm thông báo';
  }
}

function renderFooter() {
  const footer = document.getElementById('app-footer');
  if (!footer) return;

  const mode = api.getMode();
  const modeLabel = mode === 'json-server' ? 'Kết nối JSON Server (Live)' : 'Chế độ Offline (LocalStorage)';

  footer.className = 'footer';
  footer.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div>
          <a class="nav-brand" href="${resolvePath('index.html')}">
            <span class="brand-mark">Φ</span>
            <span>Physics<span style="color:var(--primary)">Sim</span></span>
          </a>
          <p class="text-secondary text-sm mt-3" style="max-width:340px;">
            Hệ thống hỗ trợ giảng dạy và học tập Vật lý đại cương (Cơ – Nhiệt – Điện – Từ – Quang – Sóng) tích hợp phòng thí nghiệm WebGL 3D tương tác thời gian thực.
          </p>
        </div>

        <div>
          <h4>Học tập</h4>
          <ul>
            <li><a href="${resolvePath('pages/courses.html')}">Danh mục khóa học</a></li>
            <li><a href="${resolvePath('pages/sim-library.html')}">Thư viện mô phỏng 3D</a></li>
            <li><a href="${resolvePath('pages/lesson-view.html')}">Bài giảng tương tác</a></li>
            <li><a href="${resolvePath('pages/practice.html')}">Flashcards & Trắc nghiệm</a></li>
          </ul>
        </div>

        <div>
          <h4>Giảng dạy</h4>
          <ul>
            <li><a href="${resolvePath('pages/lesson-editor.html')}">Soạn thảo bài giảng</a></li>
            <li><a href="${resolvePath('pages/sim-editor.html')}">Cấu hình kịch bản 3D</a></li>
            <li><a href="${resolvePath('pages/assignment-manager.html')}">Quản lý bài tập & Đề thi</a></li>
            <li><a href="${resolvePath('pages/class-stats.html')}">Thống kê lớp học</a></li>
          </ul>
        </div>

        <div>
          <h4>Hệ thống</h4>
          <ul>
            <li><a href="${resolvePath('pages/admin-dashboard.html')}">Bảng điều khiển Admin</a></li>
            <li><a href="${resolvePath('pages/admin-users.html')}">Quản lý người dùng</a></li>
            <li><a href="${resolvePath('pages/admin-topics.html')}">Quản lý chủ đề</a></li>
            <li><a href="${resolvePath('pages/notifications.html')}">Trung tâm thông báo</a></li>
            <li><a href="${resolvePath('pages/settings.html')}">Cài đặt hệ thống</a></li>
            <li><a href="${resolvePath('pages/profile.html')}">Hồ sơ cá nhân</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span>© 2026 PhysicsSim EdTech — Xây dựng bằng HTML5, CSS3, ES6+ & Three.js WebGL.</span>
        <span class="api-status-pill" id="footer-api-status">
          <span class="status-dot"></span>
          <span>${modeLabel}</span>
        </span>
      </div>
    </div>
  `;
}

/**
 * Hàm khởi tạo chuẩn được gọi ở đầu mọi trang HTML.
 */
export async function initApp({ allowedRoles = null } = {}) {
  const savedFont = localStorage.getItem('physicssim_fontsize');
  if (savedFont) document.documentElement.style.fontSize = savedFont;
  applyTheme(getTheme());
  await api.init();

  // Tải cache chủ đề để getTopicBadge() hỗ trợ cả chủ đề mới tạo
  try {
    const topics = await api.getAll('topics');
    cachedTopicsMap = Object.fromEntries((topics || []).map(t => [t.id, t]));
  } catch {
    cachedTopicsMap = {};
  }

  // Xác thực lại phiên đăng nhập hiện tại với DB (chặn tài khoản bị khóa/đổi quyền)
  const localUser = getCurrentUser();
  if (localUser && localUser.id) {
    try {
      const dbUser = await api.getById('users', localUser.id);
      if (!dbUser || dbUser.status !== 'active') {
        setCurrentUser(null);
        if (dbUser && dbUser.status !== 'active') {
          showToast('Tài khoản của bạn đã bị khóa hoặc không còn hoạt động.', 'error');
        }
      } else {
        setCurrentUser(dbUser);
      }
    } catch {
      // Giữ phiên nếu lỗi tạm thời
    }
  }

  if (Array.isArray(allowedRoles) && allowedRoles.length > 0) {
    if (!requireRole(allowedRoles)) return false;
  }

  renderNavbar();
  renderFooter();
  applyTheme(getTheme());
  updateUnreadNotificationBadge();
  return true;
}
