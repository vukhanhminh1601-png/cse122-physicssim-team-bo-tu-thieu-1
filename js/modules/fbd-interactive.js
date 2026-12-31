/**
 * js/modules/fbd-interactive.js
 * Bài tập Vẽ Biểu đồ Lực Tự Do (Free-Body Diagram) tương tác & Chấm điểm tự động (Mục 11.2).
 * - Sinh viên chọn loại lực (P, N, Fms, Fk/T), kéo chuột/cảm ứng từ tâm vật trên Canvas để đặt phương chiều vector.
 * - Hệ thống kiểm tra sai số góc (<= 20°), phát hiện lực vẽ thừa, chấm điểm thang 10 và vẽ nét đứt đáp án chuẩn để đối chiếu.
 */

import { escapeHtml, getCurrentUser, showToast } from '../main.js';
import { api } from '../api.js';

function getFbdScoresKey() {
  const user = getCurrentUser();
  return `physicssim_fbd_scores_v1_${user?.id || 'guest-local'}`;
}

function loadFbdScores() {
  try {
    const key = getFbdScoresKey();
    const scoped = localStorage.getItem(key);
    if (scoped !== null) {
      const parsed = JSON.parse(scoped);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    }
    const legacy = localStorage.getItem('physicssim_fbd_scores_v1');
    if (legacy) {
      const parsed = JSON.parse(legacy);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        localStorage.setItem(key, JSON.stringify(parsed));
        return parsed;
      }
    }
    return {};
  } catch {
    return {};
  }
}
function saveFbdScores(map) {
  try { localStorage.setItem(getFbdScoresKey(), JSON.stringify(map)); } catch {}
}

const FORCE_TOOLS = [
  { key: 'P', label: 'P (Trọng lực)', color: '#ef4444' },
  { key: 'N', label: 'N (Phản lực)', color: '#10b981' },
  { key: 'Fms', label: 'Fms (Ma sát)', color: '#a855f7' },
  { key: 'Fk', label: 'Fk / T (Lực kéo / Căng dây)', color: '#f59e0b' }
];

// Hệ tọa độ toán học trực quan: 0° sang phải, +90° thẳng đứng lên trên, −90° thẳng đứng xuống dưới, 180° sang trái.
const EXERCISES = [
  {
    id: 'fbd-ex-1',
    title: 'Bài 1: Khối gỗ trượt xuống mặt phẳng nghiêng 30° có ma sát',
    scene: 'ramp30',
    description: 'Một khối gỗ đang trượt xuống dốc nghiêng α = 30° có hệ số ma sát μ = 0.25. Hãy vẽ các vector lực tác dụng lên khối gỗ.',
    hint: 'Trọng lực P luôn hướng thẳng xuống (−90°). Phản lực N vuông góc mặt dốc (60°). Ma sát ngược chiều trượt (150°).',
    required: [
      { key: 'P', angleDeg: -90, desc: 'Trọng lực P hướng thẳng đứng xuống dưới (−90°)' },
      { key: 'N', angleDeg: 60, desc: 'Phản lực N vuông góc mặt phẳng nghiêng hướng lên (60°)' },
      { key: 'Fms', angleDeg: 150, desc: 'Lực ma sát Fms ngược chiều trượt, dọc lên dốc (150°)' }
    ]
  },
  {
    id: 'fbd-ex-2',
    title: 'Bài 2: Kéo khối hộp sang phải trên sàn ngang có ma sát',
    scene: 'flat',
    description: 'Một người dùng lực kéo nằm ngang Fk kéo khối hộp chuyển động sang phải trên mặt sàn nhám (μ > 0).',
    hint: 'Có đủ 4 lực: Trọng lực P (−90°), Phản lực N (+90°), Lực kéo Fk sang phải (0°), Ma sát Fms sang trái (180°).',
    required: [
      { key: 'P', angleDeg: -90, desc: 'Trọng lực P hướng thẳng xuống (−90°)' },
      { key: 'N', angleDeg: 90, desc: 'Phản lực N hướng thẳng lên (+90°)' },
      { key: 'Fk', angleDeg: 0, desc: 'Lực kéo Fk hướng ngang sang phải (0°)' },
      { key: 'Fms', angleDeg: 180, desc: 'Lực ma sát Fms cản trở hướng sang trái (180°)' }
    ]
  },
  {
    id: 'fbd-ex-3',
    title: 'Bài 3: Quả cầu treo đứng yên trên sợi dây thẳng đứng',
    scene: 'hanging',
    description: 'Một quả cầu kim loại nặng treo lơ lửng đứng yên dưới trần nhà bằng một sợi dây không giãn (dùng công cụ Fk / T cho lực căng dây).',
    hint: 'Vật không tiếp xúc mặt sàn nên không có N hay Fms; chỉ có P (−90°) và lực căng dây T (+90°).',
    required: [
      { key: 'P', angleDeg: -90, desc: 'Trọng lực P hướng thẳng đứng xuống (−90°)' },
      { key: 'Fk', angleDeg: 90, desc: 'Lực căng dây T hướng thẳng đứng lên (+90°)' }
    ]
  },
  {
    id: 'fbd-ex-4',
    title: 'Bài 4: Vật trượt trên mặt phẳng nghiêng nhẵn không ma sát (μ = 0)',
    scene: 'ramp30',
    description: 'Bỏ qua ma sát hoàn toàn (μ = 0), khối vật trượt xuống mặt phẳng nghiêng α = 30°. Chú ý không vẽ lực thừa!',
    hint: 'Vì μ = 0 nên KHÔNG có lực ma sát Fms! Chỉ có Trọng lực P (−90°) và Phản lực N (60°).',
    required: [
      { key: 'P', angleDeg: -90, desc: 'Trọng lực P hướng thẳng đứng xuống (−90°)' },
      { key: 'N', angleDeg: 60, desc: 'Phản lực N vuông góc mặt dốc hướng lên (60°)' }
    ]
  },
  {
    id: 'fbd-ex-5',
    title: 'Bài 5: Kéo khối gỗ trượt LÊN mặt phẳng nghiêng 30° có ma sát',
    scene: 'ramp30',
    description: 'Một sợi dây kéo khối gỗ trượt LÊN mặt phẳng nghiêng α = 30° có ma sát. Hãy chú ý chiều lực ma sát ngược chiều chuyển động!',
    hint: 'Vật trượt lên dốc nên lực kéo Fk hướng lên dốc (150°), còn ma sát Fms phải hướng xuống dốc (−30°)!',
    required: [
      { key: 'P', angleDeg: -90, desc: 'Trọng lực P hướng thẳng đứng xuống (−90°)' },
      { key: 'N', angleDeg: 60, desc: 'Phản lực N vuông góc mặt dốc hướng lên (60°)' },
      { key: 'Fk', angleDeg: 150, desc: 'Lực kéo Fk song song dốc hướng lên (150°)' },
      { key: 'Fms', angleDeg: -30, desc: 'Lực ma sát Fms ngược chiều trượt, dọc xuống dốc (−30°)' }
    ]
  },
  {
    id: 'fbd-ex-6',
    title: 'Bài 6: Ép khối hộp đứng yên vào tường thẳng đứng bằng lực ngang',
    scene: 'wall',
    description: 'Dùng lực ngang Fk đẩy khối hộp ép chặt đứng yên vào bức tường thẳng đứng bên phải. Chú ý phương phản lực N từ tường!',
    hint: 'Phản lực N luôn vuông góc bề mặt tiếp xúc (tường dọc → N hướng sang trái 180°). Ma sát nghỉ giữ vật không rơi nên hướng lên (+90°).',
    required: [
      { key: 'P', angleDeg: -90, desc: 'Trọng lực P hướng thẳng đứng xuống (−90°)' },
      { key: 'Fk', angleDeg: 0, desc: 'Lực ép ngang Fk hướng vào tường sang phải (0°)' },
      { key: 'N', angleDeg: 180, desc: 'Phản lực N từ tường vuông góc hướng sang trái (180°)' },
      { key: 'Fms', angleDeg: 90, desc: 'Ma sát nghỉ Fms hướng thẳng đứng lên cân bằng với P (+90°)' }
    ]
  }
];

function normalizeAngle(deg) {
  const a = ((deg + 180) % 360 + 360) % 360 - 180;
  return Math.abs(a + 180) < 1e-6 ? 180 : a;
}

function angleDiff(a, b) {
  return Math.abs(normalizeAngle(a - b));
}

export function initFbdExerciseWidget(container) {
  let exIndex = 0;
  let activeTool = 'P';
  let drawnVectors = {}; // { P: { angleDeg, length }, ... }
  let isDragging = false;
  let dragPreview = null; // { angleDeg, length }
  let gradeResult = null;
  let showHint = false;
  const bestScores = loadFbdScores();

  function renderUI() {
    const ex = EXERCISES[exIndex];
    const drawnKeys = Object.keys(drawnVectors);

    container.innerHTML = `
      <div class="flex-between flex-wrap gap-2 mb-4">
        <div class="flex flex-wrap gap-2">
          ${EXERCISES.map((item, idx) => `
            <button type="button" class="btn btn-sm ${idx === exIndex ? 'btn-primary' : 'btn-secondary'}" data-ex-idx="${idx}">
              Bài ${idx + 1}${bestScores[item.id] !== undefined ? ` (${bestScores[item.id]})` : ''}
            </button>
          `).join('')}
        </div>
        <span class="text-xs text-muted">Kéo chuột từ tâm vật màu xanh ra hướng lực mong muốn</span>
      </div>

      <div class="fbd-split-grid">
        <div class="card" style="padding:16px;">
          <div class="flex-between flex-wrap gap-2 mb-3">
            <strong>${escapeHtml(ex.title)}</strong>
            <span class="badge badge-blue mono" id="fbd-angle-hud">Góc kéo: —</span>
          </div>

          <canvas id="fbd-draw-canvas" width="620" height="390"
            style="width:100%; height:auto; border-radius:12px; background:#091122; border:1px solid var(--border-color); touch-action:none; cursor:crosshair;">
          </canvas>

          <div class="flex-between flex-wrap gap-2 mt-3">
            <div class="flex flex-wrap gap-2">
              ${FORCE_TOOLS.map(t => `
                <button type="button" class="btn btn-sm ${activeTool === t.key ? 'btn-primary' : 'btn-secondary'}"
                  data-tool="${t.key}" style="border-left:4px solid ${t.color};">
                  ${t.label} ${drawnVectors[t.key] ? '✓' : ''}
                </button>
              `).join('')}
            </div>
            <div class="flex gap-2">
              <button type="button" class="btn btn-ghost btn-sm" id="fbd-del-one">Xóa lực chọn</button>
              <button type="button" class="btn btn-danger btn-sm" id="fbd-clear-all">Vẽ lại</button>
            </div>
          </div>
        </div>

        <div class="card">
          <h3 class="mb-2">📋 Yêu cầu bài tập</h3>
          <p class="text-secondary text-sm mb-3">${escapeHtml(ex.description)}</p>
          <div class="mb-4">
            <button type="button" class="btn btn-ghost btn-sm" id="fbd-toggle-hint">
              ${showHint ? '🙈 Ẩn gợi ý' : '💡 Xem gợi ý (nếu cần)'}
            </button>
            ${showHint ? `<div class="formula-box text-xs mt-2">💡 ${escapeHtml(ex.hint)}</div>` : ''}
          </div>

          <div class="mb-4">
            <div class="text-xs text-muted mb-2" style="font-weight:700;" id="fbd-drawn-heading">CÁC VECTOR BẠN ĐÃ ĐẶT (${drawnKeys.length}):</div>
            <div class="flex flex-wrap gap-2" id="fbd-drawn-list">
              ${drawnKeys.length === 0
                ? `<span class="text-xs text-muted">Chưa vẽ vector nào. Hãy chọn lực bên dưới khung vẽ rồi kéo từ tâm vật!</span>`
                : drawnKeys.map(k => {
                    const t = FORCE_TOOLS.find(x => x.key === k);
                    return `<span class="badge badge-gray mono" style="border-left:3px solid ${t?.color || '#fff'};">${k}: ${Math.round(drawnVectors[k].angleDeg)}°</span>`;
                  }).join('')
              }
            </div>
          </div>

          <button type="button" class="btn btn-success" id="fbd-check-btn" style="width:100%;">✅ Kiểm tra & Chấm điểm</button>

          ${gradeResult ? `
            <div id="fbd-grade-panel" class="mt-4" style="border-top:1px solid var(--border-color); padding-top:14px;">
              <div class="flex-between mb-2">
                <strong>Kết quả chấm tự động</strong>
                <span class="badge ${gradeResult.score >= 8 ? 'badge-green' : gradeResult.score >= 5 ? 'badge-yellow' : 'badge-red'} mono">
                  ${gradeResult.score} / 10 điểm
                </span>
              </div>
              <div class="flex" style="flex-direction:column; gap:8px;">
                ${gradeResult.items.map(it => `
                  <div class="text-xs" style="padding:8px 10px; border-radius:8px; background:${it.ok ? 'var(--success-soft)' : 'var(--danger-soft)'};">
                    <strong>${it.ok ? '✅' : '❌'} ${escapeHtml(it.label)}:</strong> ${escapeHtml(it.msg)}
                  </div>
                `).join('')}
              </div>
              <p class="text-xs text-muted mt-2">Đường nét đứt màu xanh trên hình là phương chiều chuẩn để đối chiếu.</p>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    const canvas = container.querySelector('#fbd-draw-canvas');
    const angleHud = container.querySelector('#fbd-angle-hud');
    const center = { x: 310, y: 205 };

    function drawArrow(ctx, x1, y1, angleDeg, len, color, label, dashed = false) {
      const rad = (angleDeg * Math.PI) / 180;
      const x2 = x1 + Math.cos(rad) * len;
      const y2 = y1 - Math.sin(rad) * len; // Canvas Y hướng xuống nên trừ sin

      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = dashed ? 2 : 3.2;
      if (dashed) ctx.setLineDash([6, 5]);

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Đầu mũi tên
      ctx.setLineDash([]);
      const headLen = 12;
      const lineAngle = Math.atan2(y2 - y1, x2 - x1);
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - headLen * Math.cos(lineAngle - Math.PI / 6), y2 - headLen * Math.sin(lineAngle - Math.PI / 6));
      ctx.lineTo(x2 - headLen * Math.cos(lineAngle + Math.PI / 6), y2 - headLen * Math.sin(lineAngle + Math.PI / 6));
      ctx.closePath();
      ctx.fill();

      // Nhãn vector
      ctx.font = 'bold 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(label, x2 + Math.cos(rad) * 14 - 8, y2 - Math.sin(rad) * 14 + 4);
      ctx.restore();
    }

    function paintCanvas() {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Lưới tọa độ nhẹ
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < canvas.width; gx += 30) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, canvas.height); ctx.stroke();
      }
      for (let gy = 0; gy < canvas.height; gy += 30) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(canvas.width, gy); ctx.stroke();
      }

      // Vẽ bối cảnh vật lý
      ctx.save();
      if (ex.scene === 'ramp30') {
        // Mặt phẳng nghiêng 30° từ trái-cao xuống phải-thấp
        const rampAngle = (30 * Math.PI) / 180;
        ctx.save();
        ctx.translate(center.x, center.y);
        ctx.rotate(rampAngle);
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2;
        ctx.fillRect(-230, 28, 460, 16);
        ctx.strokeRect(-230, 28, 460, 16);
        // Khối hộp nằm trên mặt dốc
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(-34, -28, 68, 56);
        ctx.strokeStyle = '#93c5fd';
        ctx.strokeRect(-34, -28, 68, 56);
        ctx.restore();

        // Ký hiệu góc 30° ở đáy
        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 12px monospace';
        ctx.fillText('α = 30°', 110, 345);
      } else if (ex.scene === 'flat') {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(60, center.y + 30, 500, 18);
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(center.x - 36, center.y - 30, 72, 60);
        ctx.strokeStyle = '#93c5fd';
        ctx.lineWidth = 2;
        ctx.strokeRect(center.x - 36, center.y - 30, 72, 60);
      } else if (ex.scene === 'hanging') {
        ctx.fillStyle = '#334155';
        ctx.fillRect(190, 28, 240, 14);
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(center.x, 42);
        ctx.lineTo(center.x, center.y - 28);
        ctx.stroke();

        ctx.fillStyle = '#2563eb';
        ctx.beginPath();
        ctx.arc(center.x, center.y, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#93c5fd';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (ex.scene === 'wall') {
        ctx.fillStyle = '#334155';
        ctx.fillRect(center.x + 30, 50, 26, 310);
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2;
        ctx.strokeRect(center.x + 30, 50, 26, 310);
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(center.x - 30, center.y - 32, 60, 64);
        ctx.strokeStyle = '#93c5fd';
        ctx.strokeRect(center.x - 30, center.y - 32, 60, 64);
      }
      ctx.restore();

      // Tâm vật
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(center.x, center.y, 5, 0, Math.PI * 2);
      ctx.fill();

      // Vẽ nét đứt đáp án chuẩn sau khi đã chấm điểm
      if (gradeResult) {
        ex.required.forEach(req => {
          drawArrow(ctx, center.x, center.y, req.angleDeg, 108, 'rgba(34, 197, 94, 0.78)', `${req.key} (chuẩn)`, true);
        });
      }

      // Vẽ các vector sinh viên đã đặt
      Object.entries(drawnVectors).forEach(([key, vec]) => {
        const tool = FORCE_TOOLS.find(t => t.key === key);
        drawArrow(ctx, center.x, center.y, vec.angleDeg, vec.length, tool?.color || '#fff', key, false);
      });

      // Vẽ vector đang kéo trực tiếp
      if (dragPreview) {
        const tool = FORCE_TOOLS.find(t => t.key === activeTool);
        drawArrow(ctx, center.x, center.y, dragPreview.angleDeg, dragPreview.length, tool?.color || '#fff', `${activeTool}...`, false);
      }
    }

    function getCanvasPos(evt) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      return {
        x: (evt.clientX - rect.left) * scaleX,
        y: (evt.clientY - rect.top) * scaleY
      };
    }

    function computeDragVector(pt) {
      const dx = pt.x - center.x;
      const dy = center.y - pt.y; // Đảo trục Y về hệ tọa độ toán học hướng lên
      const rawDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      // Bắt dính nhẹ mỗi 15 độ giúp sinh viên dễ kéo chuẩn hướng 0°, 60°, 90°, 150°, 180°, -90°
      const snapped = Math.round(rawDeg / 15) * 15;
      const angleDeg = Math.abs(rawDeg - snapped) < 6 ? normalizeAngle(snapped) : normalizeAngle(rawDeg);
      const length = Math.max(60, Math.min(135, Math.hypot(dx, dy)));
      return { angleDeg, length };
    }

    canvas.addEventListener('pointerdown', (e) => {
      canvas.setPointerCapture(e.pointerId);
      isDragging = true;
      gradeResult = null;
      container.querySelector('#fbd-grade-panel')?.remove();
      const pt = getCanvasPos(e);
      dragPreview = computeDragVector(pt);
      angleHud.textContent = `Góc kéo (${activeTool}): ${Math.round(dragPreview.angleDeg)}°`;
      paintCanvas();
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const pt = getCanvasPos(e);
      dragPreview = computeDragVector(pt);
      angleHud.textContent = `Góc kéo (${activeTool}): ${Math.round(dragPreview.angleDeg)}°`;
      paintCanvas();
    });

    function syncDrawnSummary() {
      const keys = Object.keys(drawnVectors);
      const heading = container.querySelector('#fbd-drawn-heading');
      if (heading) heading.textContent = `CÁC VECTOR BẠN ĐÃ ĐẶT (${keys.length}):`;
      const list = container.querySelector('#fbd-drawn-list');
      if (list) {
        list.innerHTML = keys.length === 0
          ? `<span class="text-xs text-muted">Chưa vẽ vector nào. Hãy chọn lực bên dưới khung vẽ rồi kéo từ tâm vật!</span>`
          : keys.map(k => {
              const t = FORCE_TOOLS.find(x => x.key === k);
              return `<span class="badge badge-gray mono" style="border-left:3px solid ${t?.color || '#fff'};">${k}: ${Math.round(drawnVectors[k].angleDeg)}°</span>`;
            }).join('');
      }
      container.querySelectorAll('[data-tool]').forEach(btn => {
        const t = FORCE_TOOLS.find(x => x.key === btn.dataset.tool);
        if (t) btn.textContent = `${t.label} ${drawnVectors[t.key] ? '✓' : ''}`;
      });
    }

    canvas.addEventListener('pointerup', () => {
      if (!isDragging) return;
      isDragging = false;
      if (dragPreview) {
        drawnVectors[activeTool] = { ...dragPreview };
        dragPreview = null;
        paintCanvas();
        syncDrawnSummary();
      }
    });

    canvas.addEventListener('pointercancel', () => {
      isDragging = false;
      dragPreview = null;
      paintCanvas();
    });

    // Gắn sự kiện nút bài tập, công cụ & chấm điểm
    container.querySelectorAll('[data-ex-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        exIndex = Number(btn.dataset.exIdx);
        drawnVectors = {};
        gradeResult = null;
        showHint = false;
        renderUI();
      });
    });

    container.querySelector('#fbd-toggle-hint')?.addEventListener('click', () => {
      showHint = !showHint;
      renderUI();
    });

    container.querySelectorAll('[data-tool]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTool = btn.dataset.tool;
        renderUI();
      });
    });

    container.querySelector('#fbd-del-one')?.addEventListener('click', () => {
      delete drawnVectors[activeTool];
      gradeResult = null;
      renderUI();
    });

    container.querySelector('#fbd-clear-all')?.addEventListener('click', () => {
      drawnVectors = {};
      gradeResult = null;
      renderUI();
    });

    container.querySelector('#fbd-check-btn')?.addEventListener('click', () => {
      const items = [];
      let correctPoints = 0;

      ex.required.forEach(req => {
        const userVec = drawnVectors[req.key];
        if (!userVec) {
          items.push({ label: req.key, ok: false, msg: `Thiếu vector! Cần có: ${req.desc}.` });
        } else {
          const diff = angleDiff(userVec.angleDeg, req.angleDeg);
          if (diff <= 20) {
            correctPoints++;
            items.push({ label: req.key, ok: true, msg: `Đúng phương chiều (lệch ${Math.round(diff)}°).` });
          } else {
            let diag = '';
            if (req.key === 'N' && ex.scene === 'ramp30' && angleDiff(userVec.angleDeg, 90) <= 20) {
              diag = ' (Lỗi phổ biến: Phản lực N vuông góc mặt dốc, không phải thẳng đứng lên!)';
            } else if (req.key === 'N' && ex.scene === 'wall' && angleDiff(userVec.angleDeg, 90) <= 20) {
              diag = ' (Lỗi phổ biến: Tường thẳng đứng nên phản lực N hướng ngang sang trái 180°!)';
            } else if (req.key === 'Fms' && ex.id === 'fbd-ex-5' && angleDiff(userVec.angleDeg, 150) <= 20) {
              diag = ' (Lỗi phổ biến: Vật kéo LÊN dốc nên ma sát phải ngược lại — hướng XUỐNG dốc!)';
            }
            items.push({ label: req.key, ok: false, msg: `Sai hướng (${Math.round(userVec.angleDeg)}°). Đúng phải là: ${req.desc}.${diag}` });
          }
        }
      });

      // Mẹo kiểm tra độ dài tương đối trên mặt nghiêng: N = P*cos(α) < P
      if (ex.scene === 'ramp30' && drawnVectors.N && drawnVectors.P && drawnVectors.N.length > drawnVectors.P.length * 1.05) {
        items.push({ label: 'Tỉ lệ độ dài', ok: false, msg: 'Lưu ý: Trên dốc nghiêng N = P·cos(α) nên hãy vẽ N ngắn hơn P một chút!' });
      }

      // Kiểm tra lực vẽ thừa
      const reqSet = new Set(ex.required.map(r => r.key));
      let extraCount = 0;
      Object.keys(drawnVectors).forEach(k => {
        if (!reqSet.has(k)) {
          extraCount++;
          items.push({ label: `${k} (dư)`, ok: false, msg: `Lực ${k} không xuất hiện trong tình huống này!` });
        }
      });

      const rawScore = ((correctPoints - extraCount * 0.5) / ex.required.length) * 10;
      const score = Math.max(0, Math.min(10, Number(rawScore.toFixed(1))));
      gradeResult = { score, items };

      if (bestScores[ex.id] === undefined || score > bestScores[ex.id]) {
        bestScores[ex.id] = score;
        saveFbdScores(bestScores);
      }
      if (score >= 8) {
        api.logActivity?.(getCurrentUser()?.name || 'Sinh viên', `Hoàn thành vẽ FBD "${ex.title}" (${score}/10)`, 'practice').catch(() => {});
      }

      showToast(score >= 8 ? `Tuyệt vời! Bạn đạt ${score}/10 điểm FBD.` : `Điểm biểu đồ lực: ${score}/10. Xem đối chiếu nét đứt màu xanh.`, score >= 8 ? 'success' : 'warning');
      renderUI();
    });

    paintCanvas();
  }

  renderUI();
}
