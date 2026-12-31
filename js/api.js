/**
 * js/api.js
 * Lớp giao tiếp dữ liệu CRUD cho PhysicsSim.
 * - Ưu tiên kết nối tới json-server (mặc định http://localhost:3001).
 * - Tự động fallback sang localStorage (nạp dữ liệu mẫu từ db.json) khi chạy tĩnh.
 */

const STORAGE_KEY = 'physicssim_db_v5';
const DEFAULT_API_BASE = (localStorage.getItem('physicssim_api_url') || 'http://localhost:3001').replace(/\/+$/, '');

// Đường dẫn tương đối an toàn tới db.json (hoạt động ở cả index.html và pages/*.html)
const SEED_URL = new URL('../db.json', import.meta.url).href;

let apiMode = null; // 'json-server' | 'localStorage'
let initPromise = null;

/**
 * Kiểm tra xem json-server có đang chạy không (timeout nhanh 600ms).
 * Tự bỏ qua trên host tĩnh (không phải localhost) nếu người dùng chưa cấu hình API URL riêng.
 */
async function probeJsonServer() {
  const hasCustomUrl = Boolean(localStorage.getItem('physicssim_api_url'));
  const host = typeof window !== 'undefined' ? window.location.hostname : '';
  const isLocalHost = host === 'localhost' || host === '127.0.0.1' || host === '';
  if (!hasCustomUrl && !isLocalHost) {
    return false;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 600);
  try {
    const res = await fetch(`${DEFAULT_API_BASE}/topics`, {
      method: 'GET',
      signal: controller.signal
    });
    clearTimeout(timer);
    return res.ok;
  } catch {
    clearTimeout(timer);
    return false;
  }
}

/**
 * Đọc toàn bộ database từ localStorage.
 */
function readLocalDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    let changed = false;
    let text = raw;
    if (text.includes('\u20d7')) {
      text = text.replace(/\u20d7/g, '');
      changed = true;
    }
    const db = JSON.parse(text);
    if (Array.isArray(db?.courses) && !db.courses.some(c => c.level === 'Nâng cao')) {
      for (const c of db.courses) {
        if (c.id === 'c-phys105' || c.id === 'c-phys106') {
          c.level = 'Nâng cao';
          changed = true;
        }
      }
    }
    if (changed) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    }
    return db;
  } catch {
    return null;
  }
}

/**
 * Lưu toàn bộ database vào localStorage.
 */
function writeLocalDb(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (err) {
    throw new Error(`Không thể lưu dữ liệu vào LocalStorage (có thể đầy dung lượng): ${err?.message || err}`);
  }
}

/**
 * Nạp dữ liệu khởi tạo từ db.json nếu localStorage chưa có dữ liệu.
 */
async function ensureLocalSeed() {
  const existing = readLocalDb();
  if (existing && Array.isArray(existing.users) && Array.isArray(existing.topics)) {
    return existing;
  }
  try {
    const res = await fetch(SEED_URL);
    if (!res.ok) throw new Error('Không thể tải db.json');
    const seed = await res.json();
    writeLocalDb(seed);
    return seed;
  } catch (err) {
    console.warn('[PhysicsSim API] Không thể fetch db.json, khởi tạo DB rỗng tối thiểu:', err);
    const minimal = {
      users: [], topics: [], courses: [], lessons: [],
      simulations: [], flashcards: [], questions: [],
      assignments: [], submissions: [], progress: [], activityLogs: [], notifications: []
    };
    writeLocalDb(minimal);
    return minimal;
  }
}

/**
 * Khởi tạo lớp API (chỉ chạy một lần cho mỗi phiên tải trang).
 */
export async function initApi() {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    const hasServer = await probeJsonServer();
    if (hasServer) {
      apiMode = 'json-server';
    } else {
      apiMode = 'localStorage';
      await ensureLocalSeed();
    }
    return apiMode;
  })();
  return initPromise;
}

/**
 * Trả về nguồn dữ liệu hiện tại ('json-server' hoặc 'localStorage').
 */
export function getApiMode() {
  return apiMode || 'localStorage';
}

/**
 * Tạo ID duy nhất ngắn gọn theo tên bảng.
 */
function generateId(resource) {
  const prefix = resource.slice(0, 3);
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Đọc danh sách bản ghi từ resource, hỗ trợ lọc đơn giản theo object filters.
 */
export async function getAll(resource, filters = {}) {
  await initApi();

  let items = [];
  if (apiMode === 'json-server') {
    try {
      const res = await fetch(`${DEFAULT_API_BASE}/${resource}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      items = await res.json();
    } catch {
      apiMode = 'localStorage';
      const db = await ensureLocalSeed();
      items = db[resource] || [];
    }
  } else {
    const db = await ensureLocalSeed();
    items = db[resource] ? [...db[resource]] : [];
  }

  // Lọc dữ liệu phía client nếu có điều kiện
  const keys = Object.keys(filters).filter(k => filters[k] !== undefined && filters[k] !== '' && filters[k] !== 'all');
  if (keys.length === 0) return items;

  return items.filter(item => keys.every(k => String(item[k]) === String(filters[k])));
}

/**
 * Lấy 1 bản ghi theo ID.
 */
export async function getById(resource, id) {
  const list = await getAll(resource);
  return list.find(item => String(item.id) === String(id)) || null;
}

/**
 * Tạo bản ghi mới (POST).
 */
export async function create(resource, payload) {
  await initApi();
  const now = new Date().toISOString();
  const { id: payloadId, createdAt: payloadCreatedAt, ...rest } = payload || {};
  const newItem = {
    ...rest,
    id: payloadId || generateId(resource),
    createdAt: payloadCreatedAt || now,
    updatedAt: now
  };

  if (apiMode === 'json-server') {
    let res;
    try {
      res = await fetch(`${DEFAULT_API_BASE}/${resource}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem)
      });
    } catch {
      apiMode = 'localStorage';
      res = null;
    }
    if (res) {
      if (!res.ok) throw new Error(`HTTP ${res.status} khi tạo bản ghi ${resource}`);
      return await res.json();
    }
  }

  const db = await ensureLocalSeed();
  if (!Array.isArray(db[resource])) db[resource] = [];
  db[resource].push(newItem);
  writeLocalDb(db);
  return newItem;
}

/**
 * Cập nhật một phần bản ghi theo ID (PATCH).
 */
export async function update(resource, id, patch) {
  await initApi();
  const updatedPatch = { ...patch, updatedAt: new Date().toISOString() };

  if (apiMode === 'json-server') {
    let res;
    try {
      res = await fetch(`${DEFAULT_API_BASE}/${resource}/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedPatch)
      });
    } catch {
      apiMode = 'localStorage';
      res = null;
    }
    if (res) {
      if (!res.ok) throw new Error(`HTTP ${res.status} khi cập nhật ${resource}/${id}`);
      return await res.json();
    }
  }

  const db = await ensureLocalSeed();
  const list = db[resource] || [];
  const idx = list.findIndex(item => String(item.id) === String(id));
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...updatedPatch };
  writeLocalDb(db);
  return list[idx];
}

/**
 * Hủy / Lưu trữ mềm bản ghi (chuyển status sang 'archived' hoặc giá trị tùy chọn).
 */
export async function archive(resource, id, archivedStatus = 'archived') {
  return update(resource, id, { status: archivedStatus });
}

/**
 * Xóa vĩnh viễn bản ghi theo ID (DELETE).
 */
export async function remove(resource, id) {
  await initApi();

  if (apiMode === 'json-server') {
    let res;
    try {
      res = await fetch(`${DEFAULT_API_BASE}/${resource}/${encodeURIComponent(id)}`, { method: 'DELETE' });
    } catch {
      apiMode = 'localStorage';
      res = null;
    }
    if (res) {
      if (!res.ok) throw new Error(`HTTP ${res.status} khi xóa ${resource}/${id}`);
      return true;
    }
  }

  const db = await ensureLocalSeed();
  const list = db[resource] || [];
  db[resource] = list.filter(item => String(item.id) !== String(id));
  writeLocalDb(db);
  return true;
}

/**
 * Ghi nhật ký hoạt động vào bảng activityLogs.
 */
export async function logActivity(actor, action, type = 'system') {
  return create('activityLogs', { actor, action, type });
}

/**
 * Khôi phục toàn bộ dữ liệu mẫu từ db.json về trạng thái ban đầu.
 * Ở chế độ json-server, server đang giữ dữ liệu db.json trên đĩa nên trả về thông báo rõ ràng.
 */
export async function resetDatabase() {
  await initApi();
  if (apiMode === 'json-server') {
    return { mode: 'json-server', reset: false };
  }
  const res = await fetch(SEED_URL);
  if (!res.ok) throw new Error('Không thể đọc db.json để khôi phục');
  const seed = await res.json();
  writeLocalDb(seed);
  apiMode = 'localStorage';
  return { mode: 'localStorage', reset: true, seed };
}

export const api = {
  init: initApi,
  getMode: getApiMode,
  getAll,
  getById,
  create,
  update,
  archive,
  remove,
  logActivity,
  resetDatabase
};
