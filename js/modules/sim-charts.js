/**
 * js/modules/sim-charts.js
 * Đồ thị Vật lý 2D đồng bộ thời gian thực cho cả 7 động cơ mô phỏng 3D:
 * - projectile: Biểu đồ năng lượng (Wđ, Wt, W) + Đồ thị vận tốc đứng vy(t)
 * - thermo:     Giản đồ p–V (có tô diện tích công chu trình Carnot)
 * - fbd:        So sánh trực quan các lực P, Px, Py, N, Fms_nghỉ_max, Fms_thực
 * - circuit:    Đường đặc tuyến I(R) theo Ohm + Phân bổ hiệu điện thế (U_đèn, U_R, U_r)
 * - optics:     Đường cong góc lệch D(i₁) kèm D_min & vùng phản xạ toàn phần
 * - waves:      Mặt cắt sóng y(x) hoặc thước đo độ lệch đường đi giao thoa d₁, d₂, Δd
 * - magnetism:  Đường cong R(B) Cyclotron (Lorentz) hoặc B(I) tuyến tính (Solenoid/Nam châm)
 */

function getThemeColors() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  return isDark
    ? {
        bg: '#101218',
        grid: 'rgba(255, 255, 255, 0.08)',
        axis: '#6b7280',
        text: '#f3f4f6',
        muted: '#9ca3af',
        primary: '#60a5fa',
        accent: '#a855f7',
        good: '#22c55e',
        warn: '#f59e0b',
        danger: '#ef4444',
        orange: '#f97316'
      }
    : {
        bg: '#f7f7f9',
        grid: 'rgba(17, 24, 39, 0.09)',
        axis: '#6b7280',
        text: '#111827',
        muted: '#4b5563',
        primary: '#2563eb',
        accent: '#7c3aed',
        good: '#16a34a',
        warn: '#d97706',
        danger: '#dc2626',
        orange: '#ea580c'
      };
}

export function createSimChartWidget(canvasEl) {
  if (!canvasEl) return { update: () => {}, clear: () => {} };
  const ctx = canvasEl.getContext('2d');

  function ensureSize() {
    const rect = canvasEl.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, Math.round(rect.width || canvasEl.clientWidth || 640));
    const h = 210;
    if (canvasEl.width !== w * dpr || canvasEl.height !== h * dpr) {
      canvasEl.width = w * dpr;
      canvasEl.height = h * dpr;
      canvasEl.style.height = `${h}px`;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  }

  function clear() {
    const { w, h } = ensureSize();
    const c = getThemeColors();
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, w, h);
  }

  function drawSubText(ctx, text, x, y, align = 'left') {
    const baseFont = ctx.font;
    const sizeMatch = baseFont.match(/(\d+(?:\.\d+)?)px/);
    const baseSize = sizeMatch ? Number(sizeMatch[1]) : 11;
    const subSize = Math.max(7.5, Math.round(baseSize * 0.74));
    const subFont = baseFont.replace(/(\d+(?:\.\d+)?)px/, `${subSize}px`);
    const parts = String(text).split(/([A-Za-zÀ-ỹα-ωΑ-Ω])_([A-Za-z0-9À-ỹ⊥]+)/g);

    const segs = [];
    let totalW = 0;
    ctx.save();
    for (let i = 0; i < parts.length; i += 3) {
      if (parts[i]) {
        ctx.font = baseFont;
        const w = ctx.measureText(parts[i]).width;
        segs.push({ t: parts[i], f: baseFont, dy: 0, w });
        totalW += w;
      }
      if (i + 2 < parts.length) {
        ctx.font = baseFont;
        const w1 = ctx.measureText(parts[i + 1]).width;
        segs.push({ t: parts[i + 1], f: baseFont, dy: 0, w: w1 });
        totalW += w1;
        ctx.font = subFont;
        const w2 = ctx.measureText(parts[i + 2]).width;
        segs.push({ t: parts[i + 2], f: subFont, dy: Math.round(baseSize * 0.24), w: w2 });
        totalW += w2;
      }
    }
    let cx = align === 'center' ? x - totalW / 2 : align === 'right' ? x - totalW : x;
    ctx.textAlign = 'left';
    for (const seg of segs) {
      ctx.font = seg.f;
      ctx.fillText(seg.t, cx, y + seg.dy);
      cx += seg.w;
    }
    ctx.restore();
  }

  function drawAxes(x0, y0, pw, ph, c, xLabel, yLabel) {
    ctx.strokeStyle = c.axis;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x0, y0 + ph);
    ctx.lineTo(x0 + pw, y0 + ph);
    ctx.stroke();

    ctx.fillStyle = c.muted;
    ctx.font = '600 10px "Be Vietnam Pro", sans-serif';
    drawSubText(ctx, xLabel, x0 + pw, y0 + ph + 15, 'right');
    drawSubText(ctx, yLabel, x0 + 6, y0 + 11, 'left');
  }

  function drawProjectile(w, h, c, params, tel, extra) {
    // Nửa trái: Cột năng lượng Wđ, Wt, W (m = 1 kg)
    const splitX = Math.round(w * 0.44);
    const Ek = Number(tel.Ek || 0);
    const Ep = Number(tel.Ep || 0);
    const Et = Number(tel.Etot || 0);
    const maxE = Math.max(10, Number(tel.E0 || Et || 10) * 1.15);

    ctx.fillStyle = c.text;
    ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Biểu đồ Năng lượng (m = 1 kg)', 14, 18);

    const bars = [
      { label: 'Wđ', val: Ek, color: c.orange },
      { label: 'Wt', val: Ep, color: c.good },
      { label: 'Cơ năng W', val: Et, color: c.primary }
    ];
    const barBaseY = h - 32;
    const barMaxH = h - 68;
    const colW = Math.max(28, (splitX - 58) / 3 - 10);

    bars.forEach((b, i) => {
      const bx = 24 + i * (colW + 18);
      const bh = Math.max(2, Math.min(barMaxH, (b.val / maxE) * barMaxH));
      ctx.fillStyle = c.grid;
      ctx.fillRect(bx, barBaseY - barMaxH, colW, barMaxH);
      ctx.fillStyle = b.color;
      ctx.fillRect(bx, barBaseY - bh, colW, bh);

      ctx.fillStyle = c.text;
      ctx.font = '700 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${b.val.toFixed(0)}J`, bx + colW / 2, barBaseY - bh - 5);
      ctx.fillStyle = c.muted;
      ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(b.label, bx + colW / 2, barBaseY + 14);
    });

    // Nửa phải: Đồ thị vy(t)
    const gx = splitX + 34;
    const gy = 34;
    const gw = Math.max(120, w - gx - 18);
    const gh = h - 66;
    const samples = extra?.samples || [];

    ctx.fillStyle = c.text;
    ctx.font = '700 11px "Be Vietnam Pro", sans-serif';
    drawSubText(ctx, 'Đồ thị vận tốc đứng v_y(t)', gx, 18, 'left');

    const Tmax = Math.max(0.5, Number(tel.flightTime || 1));
    const maxVy = Math.max(
      5,
      params.v0,
      ...(samples.length ? samples.map(s => Math.abs(s.vy || 0)) : [0])
    ) * 1.1;
    const zeroY = gy + gh / 2;

    // Đường v_y = 0 (đỉnh quỹ đạo)
    ctx.strokeStyle = c.grid;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(gx, zeroY);
    ctx.lineTo(gx + gw, zeroY);
    ctx.stroke();
    ctx.setLineDash([]);

    drawAxes(gx, gy, gw, gh, c, 't (s)', 'v_y (m/s)');

    if (samples.length > 1) {
      ctx.strokeStyle = c.good;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      samples.forEach((s, i) => {
        const px = gx + (s.t / Tmax) * gw;
        const py = zeroY - (s.vy / maxVy) * (gh * 0.46);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    }

    // Điểm tức thời
    const tCur = Math.min(Tmax, Number(tel.tNum ?? tel.t ?? 0));
    const vyCur = Number(tel.vyNum ?? tel.vy ?? 0);
    const cx = gx + (tCur / Tmax) * gw;
    const cy = zeroY - (vyCur / maxVy) * (gh * 0.46);
    ctx.fillStyle = c.warn;
    ctx.beginPath();
    ctx.arc(cx, Math.max(gy, Math.min(gy + gh, cy)), 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawThermo(w, h, c, params, tel) {
    const gx = 54;
    const gy = 28;
    const gw = w - gx - 24;
    const gh = h - 60;
    const R = 8.314;
    const n = params.moles || 1.5;
    const gamma = tel.gamma || 1.4;

    ctx.fillStyle = c.text;
    ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Giản đồ p–V (${tel.gasLabel || 'N₂'})`, gx, 16);

    const curV = Number(tel.pvPoint?.V ?? tel.V ?? params.volume);
    const curP = Number(tel.pvPoint?.P ?? tel.P ?? 400);
    let dynVmin = Math.min(3.5, Math.max(0.5, curV * 0.85));
    let dynVmax = Math.max(20.5, curV * 1.08);
    let dynPmax = Math.max(1200, curP * 1.15);
    if (params.process === 'carnot' && tel.carnotVertices) {
      const { tHot, V1, V3 } = tel.carnotVertices;
      dynVmin = Math.min(dynVmin, Math.max(0.5, V1 * 0.85));
      dynVmax = Math.max(dynVmax, V3 * 1.08);
      dynPmax = Math.max(dynPmax, ((n * R * tHot) / Math.max(0.5, V1)) * 1.12);
    } else if (params.process === 'isothermal') {
      dynPmax = Math.max(dynPmax, ((n * R * params.temperature) / 4) * 1.1);
    } else if (params.process === 'adiabatic' && tel.adiabaticRef) {
      const tAt4 = tel.adiabaticRef.T * Math.pow(tel.adiabaticRef.V / 4, gamma - 1);
      dynPmax = Math.max(dynPmax, ((n * R * tAt4) / 4) * 1.05);
    }
    const Vmin = dynVmin, Vmax = dynVmax;
    const Pmax = dynPmax;
    const mapX = (v) => gx + ((v - Vmin) / (Vmax - Vmin)) * gw;
    const mapY = (p) => gy + gh - Math.min(1, Math.max(0, p / Pmax)) * gh;

    // Lưới nhẹ
    ctx.strokeStyle = c.grid;
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      const ly = gy + (gh * i) / 4;
      ctx.beginPath(); ctx.moveTo(gx, ly); ctx.lineTo(gx + gw, ly); ctx.stroke();
    }
    drawAxes(gx, gy, gw, gh, c, 'V (L)', 'p (kPa)');

    // Vẽ đường quá trình
    if (params.process === 'carnot' && tel.carnotVertices) {
      const { tHot, tCold, V1, V2, V3, V4 } = tel.carnotVertices;
      const pts = [];
      const steps = 20;
      for (let i = 0; i <= steps; i++) {
        const v = V1 + ((V2 - V1) * i) / steps;
        pts.push([v, (n * R * tHot) / v]);
      }
      for (let i = 1; i <= steps; i++) {
        const v = V2 + ((V3 - V2) * i) / steps;
        const t = tHot * Math.pow(V2 / v, gamma - 1);
        pts.push([v, (n * R * t) / v]);
      }
      for (let i = 1; i <= steps; i++) {
        const v = V3 + ((V4 - V3) * i) / steps;
        pts.push([v, (n * R * tCold) / v]);
      }
      for (let i = 1; i <= steps; i++) {
        const v = V4 + ((V1 - V4) * i) / steps;
        const t = tCold * Math.pow(V4 / v, gamma - 1);
        pts.push([v, (n * R * t) / v]);
      }

      // Tô diện tích công sinh ra A = ∮ p dV
      ctx.fillStyle = 'rgba(249, 115, 22, 0.22)';
      ctx.beginPath();
      pts.forEach(([v, p], i) => {
        if (i === 0) ctx.moveTo(mapX(v), mapY(p));
        else ctx.lineTo(mapX(v), mapY(p));
      });
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = c.orange;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.fillStyle = c.muted;
      ctx.font = '600 10px monospace';
      ctx.fillText('W > 0', mapX((V1 + V3) / 2) - 16, mapY((n * R * (tHot + tCold) / 2) / ((V1 + V3) / 2)));
    } else if (params.process === 'isothermal') {
      ctx.strokeStyle = c.primary;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let v = 4; v <= 20; v += 0.4) {
        const p = (n * R * params.temperature) / v;
        if (v === 4) ctx.moveTo(mapX(v), mapY(p));
        else ctx.lineTo(mapX(v), mapY(p));
      }
      ctx.stroke();
    } else if (params.process === 'adiabatic' && tel.adiabaticRef) {
      const { T: t0, V: v0 } = tel.adiabaticRef;
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let v = 4; v <= 20; v += 0.4) {
        const t = t0 * Math.pow(v0 / v, gamma - 1);
        const p = (n * R * t) / v;
        if (v === 4) ctx.moveTo(mapX(v), mapY(p));
        else ctx.lineTo(mapX(v), mapY(p));
      }
      ctx.stroke();
    } else if (params.process === 'isobaric') {
      ctx.strokeStyle = c.good;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(mapX(Math.min(4, curV)), mapY(450));
      ctx.lineTo(mapX(Math.max(20, curV)), mapY(450));
      ctx.stroke();
    } else if (params.process === 'isochoric') {
      const pLow = (n * R * 120) / Math.max(1, params.volume);
      const pHigh = Math.max(curP * 1.08, (n * R * 700) / Math.max(1, params.volume));
      ctx.strokeStyle = c.orange;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(mapX(params.volume), mapY(pLow));
      ctx.lineTo(mapX(params.volume), mapY(pHigh));
      ctx.stroke();
    }

    // Điểm trạng thái hiện tại (V, p)
    ctx.fillStyle = c.danger;
    ctx.beginPath();
    ctx.arc(mapX(curV), mapY(curP), 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.text;
    ctx.font = '700 10px monospace';
    ctx.fillText(`(${curV.toFixed(1)}L, ${curP.toFixed(0)}kPa)`, Math.min(w - 110, mapX(curV) + 9), Math.max(36, mapY(curP) - 6));
  }

  function drawFbd(w, h, c, params, tel) {
    const items = [
      { label: 'Trọng lực P', val: Number(tel.P || 0), color: c.danger },
      { label: 'Phản lực N', val: Number(tel.N || 0), color: c.good },
      { label: 'Thành phần Px', val: Number(tel.Px || 0), color: c.orange },
      { label: 'Nghỉ cực đại μs·N', val: Number(tel.FmsMax || 0), color: c.warn },
      { label: 'Ma sát thực Fms', val: Number(tel.Fms || 0), color: c.accent }
    ];
    const maxVal = Math.max(10, ...items.map(i => i.val)) * 1.15;
    ctx.fillStyle = c.text;
    ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('So sánh độ lớn các lực (N) — Trượt khi Px > μs·N', 16, 18);

    const startX = 128;
    const barW = w - startX - 64;
    items.forEach((it, idx) => {
      const y = 38 + idx * 32;
      ctx.fillStyle = c.muted;
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(it.label, startX - 10, y + 14);

      ctx.fillStyle = c.grid;
      ctx.fillRect(startX, y + 2, barW, 18);
      const fillW = Math.max(2, (it.val / maxVal) * barW);
      ctx.fillStyle = it.color;
      ctx.fillRect(startX, y + 2, fillW, 18);

      ctx.fillStyle = c.text;
      ctx.font = '700 10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`${it.val.toFixed(1)} N`, startX + Math.min(barW + 6, fillW + 6), y + 15);
    });
  }

  function drawCircuit(w, h, c, params, tel) {
    if (params.mode === 'conductor') {
      const items = [
        { k: 'copper', label: 'Đồng', val: 294, color: '#d97706' },
        { k: 'steel', label: 'Thép', val: 261, color: '#64748b' },
        { k: 'graphite', label: 'Ruột chì', val: 107, color: '#334155' },
        { k: 'wood', label: 'Gỗ khô', val: 0, color: '#a16207' },
        { k: 'rubber', label: 'Cao su', val: 0, color: '#ec4899' }
      ];
      ctx.fillStyle = c.text;
      ctx.font = '700 11px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('So sánh dòng điện qua 5 vật liệu (mA)', 16, 18);
      items.forEach((it, idx) => {
        const y = 36 + idx * 32;
        const active = params.material === it.k;
        ctx.fillStyle = active ? c.primary : c.muted;
        ctx.font = `${active ? '700' : '500'} 10px "Be Vietnam Pro", sans-serif`;
        ctx.textAlign = 'left';
        ctx.fillText(it.label, 16, y + 14);
        const bx = 76, bw = w - 142;
        ctx.fillStyle = c.grid;
        ctx.fillRect(bx, y + 2, bw, 16);
        ctx.fillStyle = active ? '#0d9488' : it.color;
        ctx.fillRect(bx, y + 2, Math.max(it.val ? 4 : 0, (it.val / 320) * bw), 16);
        ctx.fillStyle = c.text;
        ctx.font = '700 10px monospace';
        ctx.fillText(`${it.val} mA`, bx + bw + 8, y + 14);
      });
      return;
    }
    if (params.mode === 'cells') {
      const items = [
        { k: 'single', label: '1 Pin AA (1.5V)', val: 13.3, max: 30 },
        { k: 'series', label: '2 Nối tiếp (3V)', val: 6.7, max: 30 },
        { k: 'parallel', label: '2 Song song (1.5V)', val: 26.7, max: 30 }
      ];
      ctx.fillStyle = c.text;
      ctx.font = '700 11px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Thời lượng pin ước tính (2000 mAh, đèn 10 Ω)', 16, 18);
      items.forEach((it, idx) => {
        const y = 44 + idx * 48;
        const active = params.cellConfig === it.k;
        ctx.fillStyle = active ? '#0d9488' : c.muted;
        ctx.font = `${active ? '700' : '500'} 10.5px "Be Vietnam Pro", sans-serif`;
        ctx.fillText(`${it.label}`, 16, y);
        const bw = w - 92;
        ctx.fillStyle = c.grid;
        ctx.fillRect(16, y + 7, bw, 20);
        ctx.fillStyle = active ? '#0d9488' : c.primary;
        ctx.fillRect(16, y + 7, (it.val / it.max) * bw, 20);
        ctx.fillStyle = c.text;
        ctx.font = '700 10.5px monospace';
        ctx.fillText(`${it.val} h`, 24 + bw, y + 21);
      });
      return;
    }
    if (params.mode === 'ac-dc') {
      const isAC = params.sourceType !== 'dc';
      const gx = 42, gy = 28, gw = w - 62, gh = h - 56;
      ctx.fillStyle = c.text;
      ctx.font = '700 11px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(isAC ? `Dạng sóng điện áp AC (${params.acFreq} Hz)` : 'Điện áp nguồn DC (3.0 V)', gx, 16);
      drawAxes(gx, gy, gw, gh, c, 't', 'u (V)');
      ctx.strokeStyle = c.axis; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(gx, gy + gh / 2); ctx.lineTo(gx + gw, gy + gh / 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = isAC ? '#16a34a' : c.warn;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const u = i / 80;
        const val = isAC ? 3 * Math.sin(u * Math.PI * 2 * Math.max(1, params.acFreq)) : 3;
        const px = gx + u * gw;
        const py = gy + gh / 2 - (val / 3.4) * (gh / 2 - 8);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      return;
    }
    const splitX = Math.round(w * 0.56);
    const gx = 42, gy = 28, gw = splitX - 58, gh = h - 60;
    const U = Number.isFinite(Number(params.voltage)) ? Number(params.voltage) : 12;
    const Rb = params.bulbResistance || 6;
    const r = Number(params.internalR) || 0;
    const isPar = params.topology === 'parallel';

    ctx.fillStyle = c.text;
    ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Đặc tuyến I(R)', gx, 16);

    const rMinExt = isPar ? (1 * Rb) / (1 + Rb) : 1 + Rb;
    const maxI = Math.max(2, (U / Math.max(0.5, rMinExt + r)) * 1.1);
    drawAxes(gx, gy, gw, gh, c, 'R (Ω)', 'I (A)');

    ctx.save();
    ctx.strokeStyle = params.switchClosed ? c.primary : c.muted;
    ctx.lineWidth = 2.2;
    if (!params.switchClosed) ctx.setLineDash([5, 4]);
    ctx.beginPath();
    for (let R = 1; R <= 40; R += 1) {
      const Rext = isPar ? (R * Rb) / (R + Rb) : R + Rb;
      const I = U / (Rext + r);
      const px = gx + ((R - 1) / 39) * gw;
      const py = gy + gh - Math.min(1, I / maxI) * gh;
      if (R === 1) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
    if (!params.switchClosed) {
      ctx.fillStyle = c.danger;
      ctx.font = '700 10px "Be Vietnam Pro", sans-serif';
      ctx.fillText('Mạch hở (I = 0 A)', gx + 8, gy + 26);
    }

    const curI = Number(tel.I || 0);
    const dotX = gx + ((Math.max(1, Math.min(40, params.resistance)) - 1) / 39) * gw;
    const dotY = gy + gh - Math.min(1, curI / maxI) * gh;
    ctx.fillStyle = c.warn;
    ctx.beginPath(); ctx.arc(dotX, dotY, 5.5, 0, Math.PI * 2); ctx.fill();

    // Nửa phải: Phân bổ sụt áp
    const vx = splitX + 18;
    const vw = w - vx - 18;
    ctx.fillStyle = c.text;
    ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Phân bổ U (V)', vx, 16);

    const uItems = [
      { label: 'U_đèn', val: Number(tel.Ubulb || 0), color: c.warn },
      { label: 'U_R', val: Number(tel.Ures || 0), color: c.primary },
      { label: 'Sụt áp trong U_r', val: Number(tel.Uinternal || 0), color: c.danger }
    ];
    const uMax = Math.max(1, U);
    uItems.forEach((it, idx) => {
      const y = 44 + idx * 46;
      ctx.fillStyle = c.muted;
      ctx.font = '600 10px "Be Vietnam Pro", sans-serif';
      drawSubText(ctx, `${it.label}: ${it.val.toFixed(2)} V`, vx, y, 'left');
      ctx.fillStyle = c.grid;
      ctx.fillRect(vx, y + 6, vw, 18);
      ctx.fillStyle = it.color;
      ctx.fillRect(vx, y + 6, Math.max(1, (it.val / uMax) * vw), 18);
    });
  }

  function drawOptics(w, h, c, params, tel) {
    const gx = 48, gy = 28, gw = w - gx - 24, gh = h - 60;
    const n = Number(tel.nEff || params.ior);
    const A = (params.apexAngle * Math.PI) / 180;
    ctx.fillStyle = c.text;
    ctx.font = '700 11px "Be Vietnam Pro", sans-serif';
    drawSubText(ctx, `Góc lệch D(i₁) — n_eff = ${n.toFixed(3)} · D_min = ${tel.minDeviation}° (tại i₁ = ${tel.i1MinDev}°)`, gx, 16, 'left');
    drawAxes(gx, gy, gw, gh, c, 'i₁ (°)', 'D (°)');

    const pts = [];
    let maxD = 85;
    for (let deg = 10; deg <= 80; deg += 1) {
      const i1 = (deg * Math.PI) / 180;
      const sinR1 = Math.sin(i1) / n;
      if (Math.abs(sinR1) > 1) { pts.push(null); continue; }
      const r1 = Math.asin(sinR1);
      const r2 = A - r1;
      const sinI2 = n * Math.sin(r2);
      if (Math.abs(sinI2) <= 1) {
        const i2 = Math.asin(sinI2);
        const D = deg + (i2 * 180) / Math.PI - params.apexAngle;
        if (D > maxD) maxD = Math.ceil(D / 10) * 10;
        pts.push({ deg, D });
      } else {
        pts.push(null);
      }
    }

    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    let started = false;
    for (const pt of pts) {
      if (!pt) { started = false; continue; }
      const px = gx + ((pt.deg - 10) / 70) * gw;
      const py = gy + gh - Math.max(0, Math.min(1, pt.D / maxD)) * gh;
      if (!started) { ctx.moveTo(px, py); started = true; }
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    if (tel.deviationNum !== null && tel.deviationNum !== undefined) {
      const px = gx + ((params.incidence - 10) / 70) * gw;
      const py = gy + gh - Math.max(0, Math.min(1, tel.deviationNum / maxD)) * gh;
      ctx.fillStyle = c.good;
      ctx.beginPath(); ctx.arc(px, py, 5.5, 0, Math.PI * 2); ctx.fill();
    } else if (tel.tir) {
      ctx.fillStyle = c.danger;
      ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Đang xảy ra Phản xạ toàn phần tại mặt 2!', gx + 12, gy + 26);
    }
  }

  function drawWaves(w, h, c, params, tel) {
    if (params.mode === 'interference' && tel.probeInfo) {
      const p = tel.probeInfo;
      ctx.fillStyle = c.text;
      ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`Đầu dò giao thoa M(${p.x}, ${p.z}) — Click mặt nước để dời đầu dò`, 16, 18);

      const items = [
        { label: 'Khoảng cách d₁ (S₁M)', val: Number(p.d1), color: c.warn },
        { label: 'Khoảng cách d₂ (S₂M)', val: Number(p.d2), color: '#f472b6' },
        { label: 'Hiệu đường đi Δd = |d₂−d₁|', val: Number(p.deltaD), color: c.primary }
      ];
      const maxD = Math.max(8, Number(p.d1), Number(p.d2)) * 1.1;
      items.forEach((it, idx) => {
        const y = 38 + idx * 36;
        ctx.fillStyle = c.muted;
        ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(`${it.label}: ${it.val.toFixed(2)} m`, 16, y);
        ctx.fillStyle = c.grid;
        ctx.fillRect(16, y + 6, w - 32, 16);
        ctx.fillStyle = it.color;
        ctx.fillRect(16, y + 6, Math.max(2, (it.val / maxD) * (w - 32)), 16);
      });

      const isMax = p.nodeType.includes('Cực đại');
      const isMin = p.nodeType.includes('Cực tiểu');
      ctx.fillStyle = isMax ? c.good : isMin ? c.danger : c.primary;
      ctx.font = '700 12px monospace';
      ctx.fillText(`Bậc hiệu dụng k = ${p.kRatio}  →  ${p.nodeType.toUpperCase()}`, 16, h - 22);
      return;
    }

    const gx = 44, gy = 28, gw = w - gx - 20, gh = h - 56;
    const midY = gy + gh / 2;
    ctx.fillStyle = c.text;
    ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Mặt cắt sóng y(x) — λ = ${tel.lambda} m, v = ${tel.v} m/s`, gx, 16);
    drawAxes(gx, gy, gw, gh, c, 'x (m)', 'y');

    ctx.strokeStyle = c.grid;
    ctx.beginPath(); ctx.moveTo(gx, midY); ctx.lineTo(gx + gw, midY); ctx.stroke();

    const lam = Math.max(0.5, Number(tel.lambda) || params.wavelength);
    const ampScale = Math.max(0.15, Math.min(1, (Number(params.amplitude) || 1.2) / 2.2));
    ctx.strokeStyle = c.primary;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    const tNow = Number(tel.simTime ?? 0);
    const omega = 2 * Math.PI * (params.frequency || 1);
    for (let i = 0; i <= 120; i++) {
      const u = i / 120;
      const x = u * 12;
      const yVal = params.mode === 'standing'
        ? Math.sin((params.harmonic * Math.PI * x) / 12) * Math.cos(omega * params.harmonic * tNow * 0.5)
        : Math.sin((2 * Math.PI * x) / lam - omega * tNow);
      const px = gx + u * gw;
      const py = midY - yVal * ampScale * (gh * 0.44);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  function drawMagnetism(w, h, c, params, tel) {
    const gx = 56, gy = 28, gw = w - gx - 24, gh = h - 60;
    if (params.mode === 'lorentz') {
      const isProton = (params.chargeQ ?? -1) >= 0;
      const E_CHARGE = 1.602176634e-19;
      const mass = isProton ? 1.6726219e-27 : 9.1093837e-31;
      const unitScale = isProton ? 100 : 1e6; // cm cho proton, μm cho electron
      const unitLabel = isProton ? 'cm' : 'μm';
      const vPerp = (params.speedV || 6) * Math.cos(((params.pitchAngle || 0) * Math.PI) / 180);
      const rAt = (bVal) => ((mass * vPerp * 1e6) / (E_CHARGE * Math.max(0.4, bVal))) * unitScale;
      const maxR = Math.max(1e-6, rAt(0.4) * 1.1);

      ctx.fillStyle = c.text;
      ctx.font = '700 11px "Be Vietnam Pro", sans-serif';
      drawSubText(ctx, `Bán kính Cyclotron R(B) = mv⊥/(|q|B) — ${isProton ? 'Proton' : 'Electron'} (${unitLabel})`, gx, 16, 'left');
      drawAxes(gx, gy, gw, gh, c, 'B (T)', `R (${unitLabel})`);
      ctx.strokeStyle = c.primary;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let b = 0.4; b <= 2.5; b += 0.05) {
        const px = gx + ((b - 0.4) / 2.1) * gw;
        const py = gy + gh - Math.min(1, rAt(b) / maxR) * gh;
        if (b === 0.4) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      const curR = rAt(params.fieldB);
      ctx.fillStyle = c.warn;
      ctx.beginPath();
      ctx.arc(gx + ((Math.max(0.4, Math.min(2.5, params.fieldB)) - 0.4) / 2.1) * gw, gy + gh - Math.min(1, curR / maxR) * gh, 5.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (params.mode === 'bar') {
      // Nam châm vĩnh cửu: cảm ứng từ dọc trục giảm theo lập phương khoảng cách r (~ 1/r³)
      const B0 = params.fieldB || 1.2;
      ctx.fillStyle = c.text;
      ctx.font = '700 11px "Be Vietnam Pro", sans-serif';
      ctx.fillText('Suy giảm từ trường lưỡng cực dọc trục B(r) ∝ 1/r³', gx, 16);
      drawAxes(gx, gy, gw, gh, c, 'r (cm)', 'B (T)');
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let rCm = 2; rCm <= 12; rCm += 0.25) {
        const bVal = B0 * Math.pow(2 / rCm, 3);
        const px = gx + ((rCm - 2) / 10) * gw;
        const py = gy + gh - Math.min(1, bVal / (B0 * 1.1)) * gh;
        if (rCm === 2) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.fillStyle = c.warn;
      ctx.beginPath();
      ctx.arc(gx, gy + gh - (B0 / (B0 * 1.1)) * gh, 5.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = c.text;
      ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Cảm ứng từ Solenoid B(I) = μ₀·(N/L)·I (L = 0.20 m)', gx, 16);
      drawAxes(gx, gy, gw, gh, c, 'I (A)', 'B (mT)');
      const mu0 = 4 * Math.PI * 1e-7;
      const turns = params.turnsN || 12;
      const maxB = mu0 * (turns / 0.2) * 15 * 1000 * 1.1;
      ctx.strokeStyle = c.good;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let I = 0; I <= 15; I += 1) {
        const B = mu0 * (turns / 0.2) * I * 1000;
        const px = gx + (I / 15) * gw;
        const py = gy + gh - (B / maxB) * gh;
        if (I === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      const curI = Math.min(15, Math.abs(params.currentI || 0));
      const curB = mu0 * (turns / 0.2) * curI * 1000;
      ctx.fillStyle = c.warn;
      ctx.beginPath();
      ctx.arc(gx + (curI / 15) * gw, gy + gh - (curB / maxB) * gh, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function update(type, params, telemetry, extra = {}) {
    if (!canvasEl.offsetParent) return;
    const { w, h } = ensureSize();
    const c = getThemeColors();
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, w, h);
    if (!telemetry) return;

    if (type === 'projectile') drawProjectile(w, h, c, params, telemetry, extra);
    else if (type === 'thermo') drawThermo(w, h, c, params, telemetry);
    else if (type === 'fbd') drawFbd(w, h, c, params, telemetry);
    else if (type === 'circuit') drawCircuit(w, h, c, params, telemetry);
    else if (type === 'optics') drawOptics(w, h, c, params, telemetry);
    else if (type === 'waves') drawWaves(w, h, c, params, telemetry);
    else if (type === 'magnetism') drawMagnetism(w, h, c, params, telemetry);
  }

  return { update, clear };
}
