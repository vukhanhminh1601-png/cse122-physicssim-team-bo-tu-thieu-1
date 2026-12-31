/**
 * js/modules/step-visualizer.js
 * Trình minh họa Vật lý & Quang học/Sóng theo từng bước Tiến / Lùi ngay trong lesson-view.html (Mục 11.3).
 * Hỗ trợ đủ 6 chuyên đề (Quang học khúc xạ & giao thoa, Cơ học, Nhiệt học, Điện học, Từ học, Sóng).
 */

import { escapeHtml, formatPhysicsHtml } from '../main.js';

const STEP_SCENARIOS = {
  't-optics': {
    title: 'Minh họa từng bước: Khúc xạ tia sáng & Sóng qua Lăng kính',
    paramLabel: 'Góc tới i₁',
    min: 15, max: 70, step: 1, def: 42, unit: '°',
    steps: [
      { title: 'Bước 1: Chiếu tia tới & dựng đường pháp tuyến', text: 'Chiếu tia sáng từ không khí (n₁ = 1) tới mặt bên lăng kính dưới góc tới i₁ so với pháp tuyến n.' },
      { title: 'Bước 2: Áp dụng Định luật Snell tại mặt 1', text: 'Tia sáng đi vào thủy tinh (n₂ ≈ 1.52) bị bẻ lệch lại gần pháp tuyến với góc khúc xạ sin(r₁) = sin(i₁) / n₂.' },
      { title: 'Bước 3: Sóng ánh sáng tách bước sóng (Tán sắc)', text: 'Vì chiết suất thủy tinh phụ thuộc bước sóng n(λ), tia tím lệch nhiều hơn tia đỏ tạo thành chùm phổ.' },
      { title: 'Bước 4: Tia ló & Góc lệch D toàn phần', text: 'Tia sáng ló ra ngoài không khí tại mặt bên thứ hai với góc lệch D = i₁ + i₂ − A.' }
    ]
  },
  't-mechanics': {
    title: 'Minh họa từng bước: Phân tích lực & Chuyển động trên mặt phẳng nghiêng',
    paramLabel: 'Góc nghiêng α',
    min: 10, max: 55, step: 1, def: 30, unit: '°',
    steps: [
      { title: 'Bước 1: Xác định trọng lực P = m·g', text: 'Vẽ trọng lực P luôn hướng thẳng đứng từ trên xuống dưới (vuông góc mặt đất).' },
      { title: 'Bước 2: Chiếu trọng lực lên hệ trục mặt nghiêng', text: 'Tách P thành hai thành phần: Px = mg·sin(α) kéo trượt xuống dốc và Py = mg·cos(α) nén vuông góc mặt dốc.' },
      { title: 'Bước 3: Xác định Phản lực N và Ma sát F_ms', text: 'Mặt nghiêng tác dụng phản lực N = Py và lực ma sát Fms = μ·N cản trở chuyển động trượt.' },
      { title: 'Bước 4: Hợp lực & Gia tốc trượt theo Newton II', text: 'Khi Px > Fms (tan α > μ), vật trượt nhanh dần đều xuống dốc với gia tốc a = g(sin α − μ cos α).' }
    ]
  },
  't-thermo': {
    title: 'Minh họa từng bước: Chu trình Nhiệt động học Carnot (4 kỳ)',
    paramLabel: 'Nhiệt độ nguồn nóng T₁',
    min: 350, max: 700, step: 10, def: 550, unit: ' K',
    steps: [
      { title: 'Bước 1: Giãn đẳng nhiệt (T = T₁)', text: 'Khí nhận nhiệt lượng Q₁ từ nguồn nóng, giãn nở đẩy piston đi lên sinh công dương.' },
      { title: 'Bước 2: Giãn đoạn nhiệt (Q = 0)', text: 'Hệ cách nhiệt tiếp tục giãn nở, nội năng giảm làm nhiệt độ hạ từ T₁ xuống T₂.' },
      { title: 'Bước 3: Nén đẳng nhiệt (T = T₂)', text: 'Piston nén khí ở nhiệt độ thấp T₂ và nhả phần nhiệt lượng thừa Q₂ cho nguồn lạnh.' },
      { title: 'Bước 4: Nén đoạn nhiệt khép kín chu trình', text: 'Nén nhanh cách nhiệt đưa khí trở lại trạng thái đầu (p₁, V₁, T₁), hiệu suất H = 1 − T₂/T₁.' }
    ]
  },
  't-electric': {
    title: 'Minh họa từng bước: Dòng điện Electron & Công suất mạch kín',
    paramLabel: 'Hiệu điện thế nguồn U',
    min: 3, max: 24, step: 1, def: 12, unit: ' V',
    steps: [
      { title: 'Bước 1: Thiết lập hiệu điện thế nguồn U', text: 'Pin tạo điện trường giữa cực dương (+) và cực âm (−), sẵn sàng đẩy hạt tải điện.' },
      { title: 'Bước 2: Đóng công tắc K tạo mạch kín', text: 'Mạch dẫn liên thông giúp cường độ dòng điện xác lập theo định luật Ohm: I = U / (R + R_đèn).' },
      { title: 'Bước 3: Electron dịch chuyển có hướng (− → +)', text: 'Các electron tự do mang điện âm chạy từ cực âm sang cực dương, ngược chiều dòng điện quy ước.' },
      { title: 'Bước 4: Chuyển hóa điện năng thành quang năng', text: 'Dòng điện chạy qua dây tóc bóng đèn tỏa nhiệt & phát sáng với công suất P = I² · R_đèn.' }
    ]
  },
  't-magnetism': {
    title: 'Minh họa từng bước: Tương tác Từ trường & Lực Lorentz',
    paramLabel: 'Cảm ứng từ B',
    min: 0.5, max: 2.5, step: 0.1, def: 1.4, unit: ' T',
    steps: [
      { title: 'Bước 1: Tạo vùng từ trường đều B', text: 'Các đường sức từ B phân bố đều, song song và cùng chiều (xác định bằng quy tắc nắm tay phải).' },
      { title: 'Bước 2: Hạt mang điện bay vào với vận tốc v', text: 'Electron (q < 0) đi vào vùng từ trường với thành phần vận tốc v_⊥ vuông góc với đường sức.' },
      { title: 'Bước 3: Lực Lorentz F_L = q(v × B) xuất hiện', text: 'Lực từ luôn vuông góc với v nên chỉ làm uốn cong quỹ đạo mà không làm thay đổi độ lớn vận tốc.' },
      { title: 'Bước 4: Hình thành quỹ đạo tròn bán kính R', text: 'Lực Lorentz đóng vai trò lực hướng tâm giữ hạt chuyển động tròn với bán kính R = mv / (|q|B).' }
    ]
  },
  't-waves': {
    title: 'Minh họa từng bước: Giao thoa sóng cơ từ 2 nguồn kết hợp',
    paramLabel: 'Bước sóng λ',
    min: 18, max: 46, step: 2, def: 28, unit: ' px',
    steps: [
      { title: 'Bước 1: Hai nguồn sóng S₁, S₂ dao động kết hợp', text: 'Hai nguồn đặt cách nhau đoạn d cùng tần số và hiệu số pha không đổi theo thời gian.' },
      { title: 'Bước 2: Lan truyền các gợn sóng tròn đồng tâm', text: 'Mỗi nguồn phát ra các đỉnh sóng (nét liền) và hõm sóng (nét đứt) cách đều nhau từng bước sóng λ.' },
      { title: 'Bước 3: Chồng chất tạo vân Cực đại (d₂ − d₁ = kλ)', text: 'Tại nơi hai đỉnh sóng gặp nhau, biên độ tổng hợp tăng gấp đôi tạo thành các dãy vân hypebol cực đại.' },
      { title: 'Bước 4: Vân Cực tiểu đứng yên (d₂ − d₁ = (k + ½)λ)', text: 'Tại nơi đỉnh sóng gặp hõm sóng, hai dao động ngược pha triệt tiêu lẫn nhau thành vân cực tiểu.' }
    ]
  }
};

export function mountStepVisualizer(container, lesson) {
  if (!container || !lesson) return () => {};
  const cfg = STEP_SCENARIOS[lesson.topicId] || STEP_SCENARIOS['t-optics'];

  let stepIdx = 0;
  let paramVal = cfg.def;
  let animFrame = null;
  let tPhase = 0;

  function render() {
    const curStep = cfg.steps[stepIdx];
    container.innerHTML = `
      <div class="card" style="border-color:var(--accent); background:var(--bg-surface-2);">
        <div class="flex-between flex-wrap gap-2 mb-3">
          <div>
            <span class="badge badge-blue">Minh họa từng bước (Step-by-Step)</span>
            <h3 class="mt-2" style="font-size:1.08rem;">${escapeHtml(cfg.title)}</h3>
          </div>
          <span class="badge badge-purple mono">Bước ${stepIdx + 1} / ${cfg.steps.length}</span>
        </div>

        <div class="step-viz-grid">
          <canvas id="step-viz-canvas" width="540" height="250"
            style="width:100%; height:auto; border-radius:10px; background:#070e1d; border:1px solid var(--border-color);">
          </canvas>

          <div class="flex" style="flex-direction:column; gap:12px;">
            <div class="card" style="padding:14px;">
              <strong style="color:var(--primary);">${formatPhysicsHtml(curStep.title)}</strong>
              <p class="text-sm text-secondary mt-2">${formatPhysicsHtml(curStep.text)}</p>
            </div>

            <div class="control-group">
              <div class="control-label-row">
                <label>${escapeHtml(cfg.paramLabel)}</label>
                <span class="control-val mono" id="sv-param-val">${paramVal}${cfg.unit}</span>
              </div>
              <input type="range" id="sv-param-slider" min="${cfg.min}" max="${cfg.max}" step="${cfg.step}" value="${paramVal}" />
            </div>

            <div class="flex-between gap-2">
              <button type="button" class="btn btn-secondary btn-sm" id="sv-prev" ${stepIdx === 0 ? 'disabled' : ''}>← Bước trước</button>
              <button type="button" class="btn btn-primary btn-sm" id="sv-next" ${stepIdx === cfg.steps.length - 1 ? 'disabled' : ''}>Bước sau →</button>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#sv-prev')?.addEventListener('click', () => {
      if (stepIdx > 0) { stepIdx--; render(); }
    });
    container.querySelector('#sv-next')?.addEventListener('click', () => {
      if (stepIdx < cfg.steps.length - 1) { stepIdx++; render(); }
    });
    container.querySelector('#sv-param-slider')?.addEventListener('input', (e) => {
      paramVal = Number(e.target.value);
      container.querySelector('#sv-param-val').textContent = `${paramVal}${cfg.unit}`;
    });
  }

  function drawSubText(ctx, text, x, y) {
    const baseFont = ctx.font;
    const sizeMatch = baseFont.match(/(\d+(?:\.\d+)?)px/);
    const baseSize = sizeMatch ? Number(sizeMatch[1]) : 12;
    const subSize = Math.max(8, Math.round(baseSize * 0.74));
    const subFont = baseFont.replace(/(\d+(?:\.\d+)?)px/, `${subSize}px`);
    const parts = String(text).split(/([A-Za-zÀ-ỹα-ωΑ-Ω])_([A-Za-z0-9À-ỹ⊥]+)/g);
    let cx = x;
    ctx.save();
    for (let i = 0; i < parts.length; i += 3) {
      const normal = parts[i];
      if (normal) {
        ctx.font = baseFont;
        ctx.fillText(normal, cx, y);
        cx += ctx.measureText(normal).width;
      }
      if (i + 2 < parts.length) {
        ctx.font = baseFont;
        ctx.fillText(parts[i + 1], cx, y);
        cx += ctx.measureText(parts[i + 1]).width;
        ctx.font = subFont;
        ctx.fillText(parts[i + 2], cx, y + Math.round(baseSize * 0.24));
        cx += ctx.measureText(parts[i + 2]).width;
      }
    }
    ctx.restore();
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, label = '') {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    const ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 9 * Math.cos(ang - 0.5), y2 - 9 * Math.sin(ang - 0.5));
    ctx.lineTo(x2 - 9 * Math.cos(ang + 0.5), y2 - 9 * Math.sin(ang + 0.5));
    ctx.closePath();
    ctx.fill();
    if (label) {
      ctx.font = 'bold 11px sans-serif';
      drawSubText(ctx, label, x2 + 6, y2 - 4);
    }
    ctx.restore();
  }

  let lastTs = 0;
  function drawFrame(now = 0) {
    animFrame = requestAnimationFrame(drawFrame);
    const dt = lastTs ? Math.min(0.05, (now - lastTs) / 1000) : 0.016;
    lastTs = now;
    tPhase += dt * 1.8;
    const canvas = container.querySelector('#step-viz-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const topic = lesson.topicId;
    if (topic === 't-optics') {
      // Lăng kính tam giác cân (đỉnh A = 60°) ở giữa canvas
      const V0 = { x: 260, y: 45 }, V1 = { x: 185, y: 205 }, V2 = { x: 335, y: 205 };
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(V0.x, V0.y); ctx.lineTo(V1.x, V1.y); ctx.lineTo(V2.x, V2.y); ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Pháp tuyến mặt trái (hướng từ trong ra ngoài góc ~ -154.9°)
      const e1x = V1.x - V0.x, e1y = V1.y - V0.y;
      const l1 = Math.hypot(e1x, e1y);
      let n1x = e1y / l1, n1y = -e1x / l1;
      if (n1x > 0) { n1x = -n1x; n1y = -n1y; }
      const n1InAng = Math.atan2(-n1y, -n1x);

      const I1 = { x: (V0.x + V1.x) / 2, y: (V0.y + V1.y) / 2 };
      const iRad = (paramVal * Math.PI) / 180;
      const incDirAng = n1InAng - iRad;
      const incX = I1.x - Math.cos(incDirAng) * 130;
      const incY = I1.y - Math.sin(incDirAng) * 130;

      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(I1.x + n1x * 46, I1.y + n1y * 46);
      ctx.lineTo(I1.x - n1x * 46, I1.y - n1y * 46);
      ctx.stroke();
      ctx.restore();

      drawArrow(ctx, incX, incY, I1.x, I1.y, '#f8fafc', `i₁=${paramVal}°`);

      if (stepIdx >= 1) {
        // Tính chính xác theo định luật Snell: sin(r1) = sin(i1) / n
        const raySpecs = stepIdx >= 3
          ? [
              { n: 1.50, col: '#ef4444' },
              { n: 1.53, col: '#facc15' },
              { n: 1.56, col: '#22c55e' },
              { n: 1.59, col: '#3b82f6' },
              { n: 1.63, col: '#a855f7' }
            ]
          : stepIdx >= 2
            ? [{ n: 1.50, col: '#ef4444' }, { n: 1.63, col: '#a855f7' }]
            : [{ n: 1.52, col: '#22c55e' }];

        const e2x = V2.x - V0.x, e2y = V2.y - V0.y;
        const l2 = Math.hypot(e2x, e2y);
        let n2x = -e2y / l2, n2y = e2x / l2;
        if (n2x < 0) { n2x = -n2x; n2y = -n2y; }
        const n2OutAng = Math.atan2(n2y, n2x);
        const apexRad = 2 * Math.atan2(V2.x - V0.x, V2.y - V0.y);

        raySpecs.forEach(({ n, col }, idx) => {
          const r1 = Math.asin(Math.min(1, Math.sin(iRad) / n));
          const refAng = n1InAng - r1;
          const dx = Math.cos(refAng), dy = Math.sin(refAng);
          const sx = V2.x - V0.x, sy = V2.y - V0.y;
          const denom = dx * sy - dy * sx;
          const qpx = V0.x - I1.x, qpy = V0.y - I1.y;
          const tHit = Math.abs(denom) > 1e-5 ? (qpx * sy - qpy * sx) / denom : 80;
          const I2 = { x: I1.x + tHit * dx, y: I1.y + tHit * dy };
          drawArrow(ctx, I1.x, I1.y, I2.x, Math.min(204, I2.y), stepIdx >= 2 ? col : '#22c55e', idx === 0 && stepIdx === 1 ? 'r₁' : '');

          if (stepIdx >= 2) {
            const r2 = apexRad - r1;
            const sinI2 = n * Math.sin(r2);
            if (Math.abs(sinI2) <= 1) {
              const i2 = Math.asin(sinI2);
              const exitAng = n2OutAng + i2;
              const len = Math.min(240, (488 - I2.x) / Math.max(0.15, Math.cos(exitAng)));
              drawArrow(ctx, I2.x, I2.y, I2.x + Math.cos(exitAng) * len, Math.min(235, Math.max(30, I2.y + Math.sin(exitAng) * len)), col, '');
            } else {
              // Phản xạ toàn phần
              const dot = dx * n2x + dy * n2y;
              drawArrow(ctx, I2.x, I2.y, I2.x + (dx - 2 * dot * n2x) * 80, I2.y + (dy - 2 * dot * n2y) * 80, col, 'TIR');
            }
          }
        });
        if (stepIdx >= 3) {
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(490, 35, 8, 195);
          ctx.font = '11px monospace';
          ctx.fillText('Quang phổ', 462, 26);
        }
      }
    } else if (topic === 't-mechanics') {
      const ang = (paramVal * Math.PI) / 180;
      const cx = 250, cy = 135;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.fillStyle = '#334155';
      ctx.fillRect(-190, 22, 380, 12);
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(-26, -24, 52, 46);
      ctx.restore();

      const lenP = 75;
      const lenPx = Math.max(14, lenP * Math.sin(ang));
      const lenPy = Math.max(20, lenP * Math.cos(ang));
      const rawAcc = 9.81 * (Math.sin(ang) - 0.25 * Math.cos(ang));
      const acc = Math.max(0, rawAcc);
      const lenFms = acc === 0 ? lenPx : Math.max(14, 0.25 * lenPy);

      drawArrow(ctx, cx, cy, cx, cy + lenP, '#ef4444', 'P');
      if (stepIdx >= 1) {
        drawArrow(ctx, cx, cy, cx + Math.cos(ang) * lenPx, cy + Math.sin(ang) * lenPx, '#f97316', 'Px');
        drawArrow(ctx, cx, cy, cx - Math.sin(ang) * lenPy, cy + Math.cos(ang) * lenPy, '#facc15', 'Py');
      }
      if (stepIdx >= 2) {
        drawArrow(ctx, cx, cy, cx + Math.sin(ang) * lenPy, cy - Math.cos(ang) * lenPy, '#10b981', 'N');
        drawArrow(ctx, cx, cy, cx - Math.cos(ang) * lenFms, cy - Math.sin(ang) * lenFms, '#a855f7', 'Fms');
      }
      if (stepIdx >= 3) {
        ctx.fillStyle = acc === 0 ? '#10b981' : '#38bdf8';
        ctx.font = 'bold 12px monospace';
        const txt = acc === 0
          ? 'Cân bằng tĩnh (Px ≤ μs·N) ⇒ a = 0.00 m/s²'
          : `Hợp lực trượt ⇒ a = ${acc.toFixed(2)} m/s²`;
        ctx.fillText(txt, 24, 30);
      }
    } else if (topic === 't-thermo') {
      // Xi-lanh & Piston khớp chính xác 4 bước: 1->2 giãn nóng (T1), 2->3 giãn đoạn nhiệt max V, 3->4 nén đẳng nhiệt (T2), 4->1 nén đoạn nhiệt min V
      const pistonOffsets = [100, 62, 108, 138];
      const py = pistonOffsets[stepIdx];
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.strokeRect(180, 45, 180, 175);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(182, py, 176, 16);
      ctx.fillRect(264, 25, 12, py - 25);

      const speed = Math.sqrt(paramVal / 300) * 1.8;
      const molColor = stepIdx === 0 || stepIdx === 3 ? '#f97316' : stepIdx === 1 ? '#f59e0b' : '#38bdf8';
      for (let i = 0; i < 16; i++) {
        const mx = 195 + ((i * 37 + Math.sin(tPhase * speed + i) * 65 + 150) % 150);
        const my = py + 24 + ((i * 29 + Math.cos(tPhase * speed + i * 1.3) * 40 + 100) % Math.max(20, 210 - py - 24));
        ctx.fillStyle = molColor;
        ctx.beginPath(); ctx.arc(mx, my, 4.5, 0, Math.PI * 2); ctx.fill();
      }
      const eff = ((1 - 300 / paramVal) * 100).toFixed(1);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '12px monospace';
      drawSubText(ctx, `T₁ = ${paramVal} K  |  T₂ = 300 K  |  H_max = ${eff}%`, 24, 28);
    } else if (topic === 't-electric') {
      // Mạch chữ nhật 2D minh họa từng bước
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 4;
      ctx.strokeRect(110, 55, 320, 140);
      // Nguồn bên trái (+ trên, − dưới)
      ctx.fillStyle = '#ef4444'; ctx.fillRect(96, 100, 28, 22);
      ctx.fillStyle = '#3b82f6'; ctx.fillRect(96, 122, 28, 22);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px monospace';
      ctx.fillText('+', 106, 116);
      ctx.fillText('−', 106, 138);
      // Đèn ở cạnh trên
      const brightness = stepIdx >= 3 ? Math.min(1, paramVal / 24) : 0.1;
      ctx.fillStyle = `rgba(250, 204, 21, ${0.2 + brightness * 0.8})`;
      ctx.beginPath(); ctx.arc(270, 55, 20, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#facc15'; ctx.stroke();

      if (stepIdx >= 2) {
        // Electron mang điện âm đi ngược chiều kim đồng hồ: ra khỏi cực âm (-) phía dưới → phải → đèn → về cực dương (+) phía trên
        const speed = paramVal * 0.08;
        for (let i = 0; i < 12; i++) {
          const p = ((i / 12) + tPhase * 0.04 * speed) % 1;
          let ex = 110, ey = 195;
          if (p < 0.25) { ex = 110 + (p / 0.25) * 320; ey = 195; }
          else if (p < 0.5) { ex = 430; ey = 195 - ((p - 0.25) / 0.25) * 140; }
          else if (p < 0.75) { ex = 430 - ((p - 0.5) / 0.25) * 320; ey = 55; }
          else { ex = 110; ey = 55 + ((p - 0.75) / 0.25) * 140; }
          ctx.fillStyle = '#22d3ee';
          ctx.beginPath(); ctx.arc(ex, ey, 4.5, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '12px monospace';
      const curText = stepIdx === 0
        ? `U = ${paramVal} V  |  R_tđ = 14 Ω  |  I = 0.00 A (Mạch hở)`
        : `U = ${paramVal} V  |  R_tđ = 14 Ω  |  I = ${(paramVal / 14).toFixed(2)} A`;
      drawSubText(ctx, curText, 24, 28);
    } else if (topic === 't-waves') {
      // Giao thoa 2 nguồn S1, S2 từng bước
      const s1 = { x: 205, y: 135 }, s2 = { x: 335, y: 135 };
      const lam = paramVal;

      if (stepIdx >= 1) {
        const shift = (tPhase * 8) % lam;
        for (let r = shift; r < 240; r += lam) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(s1.x, s1.y, r, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
          ctx.beginPath(); ctx.arc(s2.x, s2.y, r, 0, Math.PI * 2); ctx.stroke();
        }
      }
      if (stepIdx >= 2) {
        // Đường cực đại trung tâm & bậc 1
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(270, 20); ctx.lineTo(270, 235); ctx.stroke();
      }
      if (stepIdx >= 3) {
        // Đường cực tiểu hypebol bậc 1 (Δd = ±λ/2), bắt đầu ở đúng điểm trên trục S1S2 cách trung điểm ±λ/4
        const dSrc = s2.x - s1.x; // 130px
        const aHyp = Math.min(dSrc * 0.42, lam * 0.25);
        const cHyp = dSrc / 2;
        const bHyp = Math.sqrt(Math.max(1, cHyp * cHyp - aHyp * aHyp));
        ctx.save();
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 2;
        [-1, 1].forEach(side => {
          ctx.beginPath();
          for (let y = 24; y <= 230; y += 6) {
            const dy = y - 135;
            const x = 270 + side * aHyp * Math.sqrt(1 + (dy * dy) / (bHyp * bHyp));
            if (y === 24) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        });
        ctx.restore();
      }
      [s1, s2].forEach((s, idx) => {
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.arc(s.x, s.y, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 12px monospace';
        ctx.fillText(`S${idx + 1}`, s.x - 8, s.y + 20);
      });
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '12px monospace';
      ctx.fillText(`λ = ${paramVal} px  |  Vàng: Cực đại  |  Đỏ đứt: Cực tiểu`, 20, 26);
    } else {
      // Từ học: Vòng quỹ đạo tròn Lorentz
      for (let gx = 120; gx <= 420; gx += 60) {
        for (let gy = 55; gy <= 205; gy += 50) {
          ctx.fillStyle = '#3b82f6';
          ctx.font = '13px monospace';
          ctx.fillText('⊙ B', gx - 10, gy);
        }
      }
      const R = Math.max(36, Math.min(84, 95 / paramVal));
      if (stepIdx >= 3) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(270, 128, R, 0, Math.PI * 2); ctx.stroke();
      }
      if (stepIdx >= 1) {
        // Electron (q < 0) trong từ trường ⊙B hướng ra ngoài màn hình chuyển động NGƯỢC chiều kim đồng hồ
        // trên canvas (góc giảm dần) để F_L = q(v × B) luôn hướng vào tâm!
        const ang = stepIdx >= 3 ? -tPhase : -0.4;
        const px = 270 + Math.cos(ang) * R;
        const py = 128 + Math.sin(ang) * R;
        ctx.fillStyle = '#22d3ee';
        ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fill();
        drawArrow(ctx, px, py, px + Math.sin(ang) * 42, py - Math.cos(ang) * 42, '#facc15', 'v');
        if (stepIdx >= 2) {
          drawArrow(ctx, px, py, px - Math.cos(ang) * 42, py - Math.sin(ang) * 42, '#22c55e', 'F_L');
        }
      }
    }
  }

  render();
  drawFrame();

  return () => cancelAnimationFrame(animFrame);
}
