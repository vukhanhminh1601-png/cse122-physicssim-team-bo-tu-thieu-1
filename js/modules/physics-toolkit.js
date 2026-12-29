/**
 * js/modules/physics-toolkit.js
 * Sổ tay Hằng số Vật lý, Công cụ Đổi đơn vị nhanh & Bảng công thức 6 chương.
 * Hiển thị dạng slide-over drawer mở từ Navbar trên mọi trang HTML.
 */

import { showToast, formatPhysicsHtml } from '../main.js';

const CONSTANTS = [
  { sym: 'g', name: 'Gia tốc trọng trường (Trái Đất)', val: '9.81', unit: 'm/s²' },
  { sym: 'R', name: 'Hằng số khí lý tưởng', val: '8.314', unit: 'J/(mol·K)' },
  { sym: 'k_B', name: 'Hằng số Boltzmann', val: '1.381e-23', unit: 'J/K' },
  { sym: 'N_A', name: 'Số Avogadro', val: '6.022e23', unit: 'mol⁻¹' },
  { sym: 'c', name: 'Tốc độ ánh sáng chân không', val: '2.998e8', unit: 'm/s' },
  { sym: 'e', name: 'Điện tích nguyên tố', val: '1.602e-19', unit: 'C' },
  { sym: 'm_e', name: 'Khối lượng electron', val: '9.109e-31', unit: 'kg' },
  { sym: 'm_p', name: 'Khối lượng proton', val: '1.673e-27', unit: 'kg' },
  { sym: 'μ_0', name: 'Độ từ thẩm chân không', val: '1.257e-6', unit: 'T·m/A' },
  { sym: 'ε_0', name: 'Hằng số điện môi chân không', val: '8.854e-12', unit: 'F/m' },
  { sym: 'h', name: 'Hằng số Planck', val: '6.626e-34', unit: 'J·s' }
];

const CHEATSHEET = [
  { ch: '⚙️ Cơ học', items: ['x = v₀·cosθ·t ; y = h₀ + v₀·sinθ·t − ½gt²', 'a = g·(sinα − μ_k·cosα)', 'W = ½mv² + mgh'] },
  { ch: '🔥 Nhiệt học', items: ['p·V = n·R·T (R = 8.314)', 'Đoạn nhiệt: T·V^(γ−1) = const', 'U = (i/2)·n·R·T ; H_Carnot = 1 − T₂/T₁'] },
  { ch: '⚡ Điện học', items: ['I = E / (R_ngoài + r)', 'Nối tiếp: R = R₁+R₂ ; Song song: 1/R = 1/R₁+1/R₂', 'P = I²·R = U²/R'] },
  { ch: '🧲 Từ học', items: ['B_solenoid = μ₀·(N/L)·I', 'F_L = |q|·v·B·sinα', 'R = m·v⊥ / (|q|·B)'] },
  { ch: '🌈 Quang học', items: ['n₁·sin(i₁) = n₂·sin(r₁)', 'r₁ + r₂ = A ; D = i₁ + i₂ − A', 'sin(i_gh) = n₂ / n₁'] },
  { ch: '🌊 Sóng', items: ['v = λ·f = λ/T ; ω = 2πf', 'Sóng dừng 2 đầu cố định: L = n·(λ/2)', 'Giao thoa cùng pha: d₂ − d₁ = k·λ'] }
];

let mounted = false;

export function mountPhysicsToolkit() {
  if (mounted) return;
  mounted = true;

  const backdrop = document.createElement('div');
  backdrop.id = 'toolkit-backdrop';
  backdrop.className = 'toolkit-backdrop';

  const drawer = document.createElement('aside');
  drawer.id = 'toolkit-drawer';
  drawer.className = 'toolkit-drawer';
  drawer.setAttribute('aria-label', 'Sổ tay Hằng số và Đổi đơn vị Vật lý');
  drawer.innerHTML = `
    <div class="toolkit-header">
      <div>
        <strong style="font-size:1rem;">📐 Sổ tay Vật lý nhanh</strong>
        <div class="text-xs text-muted">Hằng số SI • Đổi đơn vị • Công thức 6 chương</div>
      </div>
      <button type="button" class="btn btn-ghost btn-sm" id="toolkit-close" aria-label="Đóng sổ tay">✕</button>
    </div>

    <div class="toolkit-tabs">
      <button type="button" class="btn btn-sm btn-primary" data-tk-tab="const">Hằng số</button>
      <button type="button" class="btn btn-sm btn-secondary" data-tk-tab="convert">Đổi đơn vị</button>
      <button type="button" class="btn btn-sm btn-secondary" data-tk-tab="formula">6 Chương</button>
    </div>

    <div class="toolkit-body">
      <div id="tk-panel-const">
        <p class="text-xs text-muted mb-3">Nhấn vào bất kỳ hằng số nào để sao chép giá trị.</p>
        <div class="flex" style="flex-direction:column; gap:8px;">
          ${CONSTANTS.map(item => `
            <button type="button" class="toolkit-const-row" data-copy-val="${item.val}">
              <div>
                <strong class="mono" style="color:var(--primary); font-size:0.96rem;">${formatPhysicsHtml(item.sym)}</strong>
                <div class="text-xs text-muted">${item.name}</div>
              </div>
              <div class="mono text-xs" style="font-weight:700; text-align:right;">
                ${formatPhysicsHtml(item.val)}<div class="text-muted">${item.unit}</div>
              </div>
            </button>
          `).join('')}
        </div>
      </div>

      <div id="tk-panel-convert" style="display:none;">
        <div class="card mb-3" style="padding:12px;">
          <strong class="text-xs">Nhiệt độ (°C ↔ K ↔ °F)</strong>
          <div class="form-row mt-2" style="grid-template-columns:1fr 1fr 1fr; gap:8px;">
            <div><label class="text-xs text-muted">°C</label><input id="cv-c" class="form-control mono" type="number" step="any" value="100" /></div>
            <div><label class="text-xs text-muted">K</label><input id="cv-k" class="form-control mono" type="number" step="any" value="373.15" /></div>
            <div><label class="text-xs text-muted">°F</label><input id="cv-f" class="form-control mono" type="number" step="any" value="212" /></div>
          </div>
        </div>

        <div class="card mb-3" style="padding:12px;">
          <strong class="text-xs">Áp suất (kPa ↔ atm ↔ mmHg)</strong>
          <div class="form-row mt-2" style="grid-template-columns:1fr 1fr 1fr; gap:8px;">
            <div><label class="text-xs text-muted">kPa</label><input id="cv-kpa" class="form-control mono" type="number" step="any" value="101.325" /></div>
            <div><label class="text-xs text-muted">atm</label><input id="cv-atm" class="form-control mono" type="number" step="any" value="1" /></div>
            <div><label class="text-xs text-muted">mmHg</label><input id="cv-mmhg" class="form-control mono" type="number" step="any" value="760" /></div>
          </div>
        </div>

        <div class="card mb-3" style="padding:12px;">
          <strong class="text-xs">Góc (Độ ° ↔ Radian)</strong>
          <div class="form-row mt-2" style="grid-template-columns:1fr 1fr; gap:8px;">
            <div><label class="text-xs text-muted">Độ (°)</label><input id="cv-deg" class="form-control mono" type="number" step="any" value="45" /></div>
            <div><label class="text-xs text-muted">rad</label><input id="cv-rad" class="form-control mono" type="number" step="any" value="0.7854" /></div>
          </div>
        </div>

        <div class="card mb-3" style="padding:12px;">
          <strong class="text-xs">Bước sóng (nm ↔ μm ↔ m)</strong>
          <div class="form-row mt-2" style="grid-template-columns:1fr 1fr 1fr; gap:8px;">
            <div><label class="text-xs text-muted">nm</label><input id="cv-nm" class="form-control mono" type="number" step="any" value="532" /></div>
            <div><label class="text-xs text-muted">μm</label><input id="cv-um" class="form-control mono" type="number" step="any" value="0.532" /></div>
            <div><label class="text-xs text-muted">m</label><input id="cv-m" class="form-control mono" type="text" value="5.32e-7" /></div>
          </div>
        </div>

        <div class="card" style="padding:12px;">
          <strong class="text-xs">Năng lượng (J ↔ eV)</strong>
          <div class="form-row mt-2" style="grid-template-columns:1fr 1fr; gap:8px;">
            <div><label class="text-xs text-muted">Joule (J)</label><input id="cv-j" class="form-control mono" type="text" value="1.602e-19" /></div>
            <div><label class="text-xs text-muted">eV</label><input id="cv-ev" class="form-control mono" type="number" step="any" value="1" /></div>
          </div>
        </div>
      </div>

      <div id="tk-panel-formula" style="display:none;">
        <div class="flex" style="flex-direction:column; gap:10px;">
          ${CHEATSHEET.map(sec => `
            <div class="card" style="padding:12px;">
              <strong class="text-sm">${sec.ch}</strong>
              <ul class="mt-2" style="display:flex; flex-direction:column; gap:6px; padding-left:16px;">
                ${sec.items.map(f => `<li class="mono text-xs text-secondary">${formatPhysicsHtml(f)}</li>`).join('')}
              </ul>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(backdrop);
  document.body.appendChild(drawer);

  const close = () => {
    drawer.classList.remove('open');
    backdrop.classList.remove('open');
  };
  drawer.querySelector('#toolkit-close').addEventListener('click', close);
  backdrop.addEventListener('click', close);
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

  drawer.querySelectorAll('[data-tk-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tkTab;
      drawer.querySelectorAll('[data-tk-tab]').forEach(b => {
        b.classList.toggle('btn-primary', b.dataset.tkTab === target);
        b.classList.toggle('btn-secondary', b.dataset.tkTab !== target);
      });
      ['const', 'convert', 'formula'].forEach(k => {
        drawer.querySelector(`#tk-panel-${k}`).style.display = k === target ? 'block' : 'none';
      });
    });
  });

  drawer.querySelectorAll('[data-copy-val]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const val = btn.dataset.copyVal;
      try {
        await navigator.clipboard.writeText(val);
        showToast(`Đã sao chép: ${val}`, 'success', 1800);
      } catch {
        showToast(`Giá trị: ${val}`, 'info', 2000);
      }
    });
  });

  // Liên kết bộ chuyển đổi hai chiều
  const num = (id) => Number(drawer.querySelector(`#${id}`).value);
  const set = (id, v) => { drawer.querySelector(`#${id}`).value = v; };
  const fmt = (v, d = 3) => (Number.isFinite(v) ? Number(v.toFixed(d)) : '');

  drawer.querySelector('#cv-c').addEventListener('input', () => {
    const c = num('cv-c');
    set('cv-k', fmt(c + 273.15, 2));
    set('cv-f', fmt(c * 9 / 5 + 32, 2));
  });
  drawer.querySelector('#cv-k').addEventListener('input', () => {
    const k = num('cv-k');
    set('cv-c', fmt(k - 273.15, 2));
    set('cv-f', fmt((k - 273.15) * 9 / 5 + 32, 2));
  });
  drawer.querySelector('#cv-f').addEventListener('input', () => {
    const f = num('cv-f');
    const c = (f - 32) * 5 / 9;
    set('cv-c', fmt(c, 2));
    set('cv-k', fmt(c + 273.15, 2));
  });

  drawer.querySelector('#cv-kpa').addEventListener('input', () => {
    const v = num('cv-kpa');
    set('cv-atm', fmt(v / 101.325, 4));
    set('cv-mmhg', fmt(v * 7.50062, 1));
  });
  drawer.querySelector('#cv-atm').addEventListener('input', () => {
    const v = num('cv-atm');
    set('cv-kpa', fmt(v * 101.325, 3));
    set('cv-mmhg', fmt(v * 760, 1));
  });
  drawer.querySelector('#cv-mmhg').addEventListener('input', () => {
    const v = num('cv-mmhg');
    set('cv-atm', fmt(v / 760, 4));
    set('cv-kpa', fmt(v / 7.50062, 3));
  });

  drawer.querySelector('#cv-deg').addEventListener('input', () => {
    set('cv-rad', fmt(num('cv-deg') * Math.PI / 180, 4));
  });
  drawer.querySelector('#cv-rad').addEventListener('input', () => {
    set('cv-deg', fmt(num('cv-rad') * 180 / Math.PI, 2));
  });

  drawer.querySelector('#cv-nm').addEventListener('input', () => {
    const nm = num('cv-nm');
    set('cv-um', fmt(nm / 1000, 4));
    set('cv-m', (nm * 1e-9).toExponential(2));
  });
  drawer.querySelector('#cv-um').addEventListener('input', () => {
    const um = num('cv-um');
    set('cv-nm', fmt(um * 1000, 1));
    set('cv-m', (um * 1e-6).toExponential(2));
  });
  drawer.querySelector('#cv-m').addEventListener('input', () => {
    const m = num('cv-m');
    if (Number.isFinite(m)) {
      set('cv-nm', fmt(m * 1e9, 1));
      set('cv-um', fmt(m * 1e6, 4));
    }
  });

  const EV = 1.602176634e-19;
  drawer.querySelector('#cv-ev').addEventListener('input', () => {
    set('cv-j', (num('cv-ev') * EV).toExponential(3));
  });
  drawer.querySelector('#cv-j').addEventListener('input', () => {
    const j = num('cv-j');
    if (Number.isFinite(j)) set('cv-ev', fmt(j / EV, 3));
  });
}

export function togglePhysicsToolkit() {
  mountPhysicsToolkit();
  document.getElementById('toolkit-drawer')?.classList.toggle('open');
  document.getElementById('toolkit-backdrop')?.classList.toggle('open');
}
