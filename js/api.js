/**
 * js/api.js
 * Tầng Mock API chuẩn REST (100% JavaScript thuần, không dùng thư viện ngoài) cho PhysicsSim.
 * Cơ chế Fallback 3 tầng tự động (timeout 800ms):
 *   (1) Gọi http://localhost:3000 (json-server) — tương thích thêm cổng 3001 nếu chưa đặt URL riêng.
 *   (2) Nếu không có server thì tự động fetch('./db.json') hoặc fetch('../db.json').
 *   (3) Nếu vẫn lỗi (mở trực tiếp file:/// bị chặn CORS) thì nạp từ window.APP_FALLBACK_DB
 *       và lưu mọi thao tác Thêm / Sửa / Xóa vào localStorage.
 */

const STORAGE_KEY = 'physicssim_db_v10';
const DEFAULT_PORT_URL = 'http://localhost:3000';
const LEGACY_PORT_URL = 'http://localhost:3001';
const PROBE_TIMEOUT_MS = 800;

let activeServerBase = ((typeof localStorage !== 'undefined' ? localStorage.getItem('physicssim_api_url') : '') || DEFAULT_PORT_URL).replace(/\/+$/, '');
let apiMode = null; // 'json-server' | 'db-json' | 'fallback-memory'
let initPromise = null;
const changeListeners = new Set();

function isInPagesDirectory() {
  if (typeof window === 'undefined') return false;
  return window.location.pathname.replace(/\\/g, '/').includes('/pages/');
}

function getRelativeDbUrl() {
  return isInPagesDirectory() ? '../db.json' : './db.json';
}

function getRelativeFallbackScriptUrl() {
  return isInPagesDirectory() ? '../js/db-fallback.js' : './js/db-fallback.js';
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function isCacheValid(db) {
  if (!db || typeof db !== 'object') return false;
  const requiredArrays = ['users', 'topics', 'courses', 'lessons', 'simulations', 'assignments', 'submissions', 'progress'];
  if (!requiredArrays.every(k => Array.isArray(db[k]))) return false;
  // Tự làm mới cache nếu localStorage còn lưu bản dữ liệu cũ bị thiếu
  if (db.users.length < 10 || db.simulations.length < 30 || !db.settings) return false;
  const elec2 = db.simulations.find(s => s.id === 'sim-elec-2');
  if (!elec2 || elec2.defaultParams?.mode !== 'conductor') return false;
  // Tự làm mới nếu còn bộ thông báo mẫu bị trùng lặp ở bản cũ
  if (Array.isArray(db.notifications)) {
    const n5 = db.notifications.find(n => n.id === 'noti-5');
    const n9 = db.notifications.find(n => n.id === 'noti-9');
    if (n5 && n9 && n5.title === n9.title && n5.message === n9.message) return false;
  }
  return true;
}

/* ==========================================================================
   Callback & 5 Higher-Order Functions (HOF) cốt lõi dùng chung toàn dự án
   ========================================================================== */

// Callback: đăng ký hàm lắng nghe mỗi khi dữ liệu thay đổi (POST / PUT / PATCH / DELETE / Reset)
export function onDataChange(callback) {
  if (typeof callback === 'function') changeListeners.add(callback);
  return () => changeListeners.delete(callback);
}

function emitDataChange(resource, action, detail) {
  changeListeners.forEach((cb) => {
    try { cb({ resource, action, detail }); } catch { /* bỏ qua lỗi callback phía UI */ }
  });
}

// Higher-Order Function .filter(): lọc danh sách bản ghi theo hàm điều kiện predicate
export function filterRecords(list = [], predicate) {
  return Array.isArray(list) ? list.filter(predicate) : [];
}

// Higher-Order Function .find(): tìm bản ghi đầu tiên khớp ID
export function findRecordById(list = [], id) {
  return Array.isArray(list) ? (list.find(item => String(item.id) === String(id)) || null) : null;
}

// Higher-Order Function .map(): biến đổi từng bản ghi thành cấu trúc mới phục vụ hiển thị
export function mapRecords(list = [], transformFn) {
  return Array.isArray(list) ? list.map(transformFn) : [];
}

// Higher-Order Function .reduce(): gộp toàn bộ danh sách thành một giá trị/báo cáo tổng hợp
export function reduceSummary(list = [], reducerFn, initialValue) {
  return Array.isArray(list) ? list.reduce(reducerFn, initialValue) : initialValue;
}

// Higher-Order Function .sort(): sắp xếp bản sao mảng theo hàm so sánh compareFn (không làm hỏng mảng gốc)
export function sortRecords(list = [], compareFn) {
  return Array.isArray(list) ? [...list].sort(compareFn) : [];
}

// Callback: truy vấn bất đồng bộ và trả kết quả qua cặp callback (onSuccess, onError)
export async function queryWithCallback(resource, predicate, onSuccess, onError) {
  try {
    const all = await getAll(resource);
    const result = typeof predicate === 'function' ? filterRecords(all, predicate) : all;
    if (typeof onSuccess === 'function') onSuccess(result);
    return result;
  } catch (err) {
    if (typeof onError === 'function') onError(err);
    return [];
  }
}

/* ==========================================================================
   Cơ chế kết nối & Fallback 3 tầng (timeout 800ms)
   ========================================================================== */

async function probeServerUrl(baseUrl) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);
  try {
    const res = await fetch(`${baseUrl}/topics`, {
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

function isLocalHostEnv() {
  if (typeof window === 'undefined' || !window.location) return false;
  const { protocol, hostname } = window.location;
  if (protocol === 'file:') return true;
  if (!hostname) return true;
  return (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '[::1]' ||
    hostname.endsWith('.local') ||
    /^10\.\d+\.\d+\.\d+$/.test(hostname) ||
    /^192\.168\.\d+\.\d+$/.test(hostname) ||
    /^172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+$/.test(hostname)
  );
}

async function probeJsonServer() {
  const customUrl = typeof localStorage !== 'undefined' ? localStorage.getItem('physicssim_api_url') : null;
  if (customUrl) {
    const clean = customUrl.replace(/\/+$/, '');
    const ok = await probeServerUrl(clean);
    if (ok) {
      activeServerBase = clean;
      return true;
    }
    return false;
  }
  // Bỏ qua dò localhost khi chạy bản triển khai tĩnh (VD: GitHub Pages) để tránh ERR_CONNECTION_REFUSED và độ trễ khởi tạo
  if (!isLocalHostEnv()) return false;
  if (await probeServerUrl(DEFAULT_PORT_URL)) {
    activeServerBase = DEFAULT_PORT_URL;
    return true;
  }
  if (await probeServerUrl(LEGACY_PORT_URL)) {
    activeServerBase = LEGACY_PORT_URL;
    return true;
  }
  return false;
}

function readLocalDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const db = JSON.parse(raw);
    if (!isCacheValid(db)) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return db;
  } catch {
    return null;
  }
}

function writeLocalDb(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (err) {
    throw new Error(`Không thể lưu dữ liệu vào LocalStorage (có thể đầy dung lượng): ${err?.message || err}`);
  }
}

async function loadFallbackScriptIfNeeded() {
  if (typeof window !== 'undefined' && window.APP_FALLBACK_DB) return window.APP_FALLBACK_DB;
  if (typeof document === 'undefined') return null;

  await new Promise((resolve) => {
    const sc = document.createElement('script');
    sc.src = getRelativeFallbackScriptUrl();
    sc.async = true;
    sc.onload = () => resolve();
    sc.onerror = () => resolve();
    document.head.appendChild(sc);
  });
  return window.APP_FALLBACK_DB || null;
}

async function loadSeedFromDbJsonOrFallback() {
  // Tầng 2: Thử fetch('./db.json') hoặc fetch('../db.json')
  try {
    const res = await fetch(getRelativeDbUrl(), { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const seed = await res.json();
    apiMode = 'db-json';
    return seed;
  } catch {
    // Tầng 3: Mở trực tiếp file:/// bị chặn CORS -> dùng window.APP_FALLBACK_DB
    const fallback = await loadFallbackScriptIfNeeded();
    if (fallback && typeof fallback === 'object') {
      apiMode = 'fallback-memory';
      return deepClone(fallback);
    }
    apiMode = 'fallback-memory';
    return {
      users: [], topics: [], courses: [], lessons: [],
      simulations: [], flashcards: [], questions: [],
      assignments: [], submissions: [], progress: [],
      activityLogs: [], notifications: [], settings: {}
    };
  }
}

async function ensureLocalSeed() {
  const existing = readLocalDb();
  if (existing) return existing;
  const seed = await loadSeedFromDbJsonOrFallback();
  writeLocalDb(seed);
  return seed;
}

export async function initApi() {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    const hasServer = await probeJsonServer();
    if (hasServer) {
      apiMode = 'json-server';
    } else {
      const existing = readLocalDb();
      if (existing) {
        apiMode = typeof window !== 'undefined' && window.location.protocol === 'file:'
          ? 'fallback-memory'
          : 'db-json';
      } else {
        await ensureLocalSeed();
      }
    }
    return apiMode;
  })();
  return initPromise;
}

export function getApiMode() {
  return apiMode || 'db-json';
}

export function getApiBaseUrl() {
  return activeServerBase;
}

function generateId(resource) {
  const prefix = String(resource || 'rec').slice(0, 3);
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/* ==========================================================================
   CRUD chuẩn REST: GET / POST / PUT / PATCH / DELETE
   ========================================================================== */

export async function getAll(resource, filters = {}) {
  await initApi();

  let items = [];
  if (apiMode === 'json-server') {
    try {
      const res = await fetch(`${activeServerBase}/${resource}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      items = await res.json();
    } catch {
      const db = await ensureLocalSeed();
      items = Array.isArray(db[resource]) ? [...db[resource]] : [];
    }
  } else {
    const db = await ensureLocalSeed();
    items = Array.isArray(db[resource]) ? [...db[resource]] : [];
  }

  const keys = filterRecords(Object.keys(filters), (k) =>
    filters[k] !== undefined && filters[k] !== '' && filters[k] !== 'all'
  );
  if (keys.length === 0) return items;

  return filterRecords(items, (item) =>
    keys.every(k => String(item[k]) === String(filters[k]))
  );
}

export async function getById(resource, id) {
  const list = await getAll(resource);
  return findRecordById(list, id);
}

export async function create(resource, payload = {}) {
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
      res = await fetch(`${activeServerBase}/${resource}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem)
      });
    } catch {
      apiMode = 'db-json';
      res = null;
    }
    if (res) {
      if (!res.ok) throw new Error(`HTTP ${res.status} khi tạo bản ghi ${resource}`);
      const saved = await res.json();
      emitDataChange(resource, 'create', saved);
      return saved;
    }
  }

  const db = await ensureLocalSeed();
  if (!Array.isArray(db[resource])) db[resource] = [];
  db[resource].push(newItem);
  writeLocalDb(db);
  emitDataChange(resource, 'create', newItem);
  return newItem;
}

// PUT: thay thế toàn bộ bản ghi theo ID
export async function replace(resource, id, fullPayload = {}) {
  await initApi();
  const nextObj = { ...fullPayload, id, updatedAt: new Date().toISOString() };

  if (apiMode === 'json-server') {
    let res;
    try {
      res = await fetch(`${activeServerBase}/${resource}/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextObj)
      });
    } catch {
      apiMode = 'db-json';
      res = null;
    }
    if (res) {
      if (!res.ok) throw new Error(`HTTP ${res.status} khi thay thế ${resource}/${id}`);
      const saved = await res.json();
      emitDataChange(resource, 'replace', saved);
      return saved;
    }
  }

  const db = await ensureLocalSeed();
  const list = db[resource] || [];
  const idx = list.findIndex(item => String(item.id) === String(id));
  if (idx === -1) return null;
  list[idx] = nextObj;
  writeLocalDb(db);
  emitDataChange(resource, 'replace', nextObj);
  return nextObj;
}

// PATCH: cập nhật một phần bản ghi theo ID
export async function update(resource, id, patch = {}) {
  await initApi();
  const updatedPatch = { ...patch, updatedAt: new Date().toISOString() };

  if (apiMode === 'json-server') {
    let res;
    try {
      res = await fetch(`${activeServerBase}/${resource}/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedPatch)
      });
    } catch {
      apiMode = 'db-json';
      res = null;
    }
    if (res) {
      if (!res.ok) throw new Error(`HTTP ${res.status} khi cập nhật ${resource}/${id}`);
      const saved = await res.json();
      emitDataChange(resource, 'update', saved);
      return saved;
    }
  }

  const db = await ensureLocalSeed();
  const list = db[resource] || [];
  const idx = list.findIndex(item => String(item.id) === String(id));
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...updatedPatch };
  writeLocalDb(db);
  emitDataChange(resource, 'update', list[idx]);
  return list[idx];
}

export async function archive(resource, id, archivedStatus = 'archived') {
  return update(resource, id, { status: archivedStatus });
}

// DELETE: xóa bản ghi theo ID
export async function remove(resource, id) {
  await initApi();

  if (apiMode === 'json-server') {
    let res;
    try {
      res = await fetch(`${activeServerBase}/${resource}/${encodeURIComponent(id)}`, { method: 'DELETE' });
    } catch {
      apiMode = 'db-json';
      res = null;
    }
    if (res) {
      if (!res.ok) throw new Error(`HTTP ${res.status} khi xóa ${resource}/${id}`);
      emitDataChange(resource, 'delete', { id });
      return true;
    }
  }

  const db = await ensureLocalSeed();
  db[resource] = filterRecords(db[resource] || [], item => String(item.id) !== String(id));
  writeLocalDb(db);
  emitDataChange(resource, 'delete', { id });
  return true;
}

// Đọc / cập nhật đối tượng cấu hình singleton settings
export async function getSettings() {
  await initApi();
  if (apiMode === 'json-server') {
    try {
      const res = await fetch(`${activeServerBase}/settings`);
      if (res.ok) return await res.json();
    } catch { /* fallback */ }
  }
  const db = await ensureLocalSeed();
  return db.settings ? { ...db.settings } : {};
}

export async function updateSettings(patch = {}) {
  await initApi();
  const nextPatch = { ...patch, updatedAt: new Date().toISOString() };
  if (apiMode === 'json-server') {
    try {
      const res = await fetch(`${activeServerBase}/settings`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextPatch)
      });
      if (res.ok) return await res.json();
    } catch { /* fallback */ }
  }
  const db = await ensureLocalSeed();
  db.settings = { ...(db.settings || {}), ...nextPatch };
  writeLocalDb(db);
  emitDataChange('settings', 'update', db.settings);
  return db.settings;
}

export async function logActivity(actor, action, type = 'system') {
  return create('activityLogs', { actor, action, type });
}

/**
 * Khôi phục toàn bộ dữ liệu mẫu về đúng db.json gốc (hỗ trợ cả file:/// qua APP_FALLBACK_DB).
 */
export async function resetDatabase() {
  await initApi();
  if (apiMode === 'json-server') {
    return { mode: 'json-server', reset: false };
  }
  localStorage.removeItem(STORAGE_KEY);
  const seed = await loadSeedFromDbJsonOrFallback();
  writeLocalDb(seed);
  emitDataChange('*', 'reset', { mode: apiMode });
  return { mode: apiMode, reset: true };
}

export const api = {
  init: initApi,
  getMode: getApiMode,
  getBaseUrl: getApiBaseUrl,
  getAll,
  getById,
  create,
  replace,
  update,
  archive,
  remove,
  getSettings,
  updateSettings,
  logActivity,
  resetDatabase,
  onDataChange,
  queryWithCallback,
  filterRecords,
  findRecordById,
  mapRecords,
  reduceSummary,
  sortRecords
};
