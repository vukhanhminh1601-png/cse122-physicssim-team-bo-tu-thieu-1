/**
 * js/modules/sim-style-3d.js
 * Bộ tiện ích phong cách đồ họa 3D minh họa kỹ thuật (cel-shaded + viền nét mực)
 * lấy cảm hứng từ bàn thí nghiệm sáng ấm (Electronics 101).
 * Tái sử dụng được cho toàn bộ 7 động cơ Three.js của PhysicsSim.
 */

import * as THREE from 'three';

export const INK_COLOR = 0x1b2432;

let cachedToonGrad = null;

/**
 * Gradient texture 3 nấc cho MeshToonMaterial (ánh sáng dịu, rõ khối).
 */
export function createToonGradient() {
  if (cachedToonGrad) return cachedToonGrad;
  const data = new Uint8Array([
    145, 145, 145, 255,
    215, 215, 215, 255,
    255, 255, 255, 255
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  cachedToonGrad = tex;
  return tex;
}

/**
 * Tạo vật liệu cel-shaded sạch mắt, không bị chói nhựa.
 */
export function createToonMat(color, opts = {}) {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: createToonGradient(),
    ...opts
  });
}

/**
 * Viền nét mực tối (inverted hull) cho các khối cong (trụ, cầu, ống).
 */
export function addInkOutline(mesh, thickness = 1.045, color = INK_COLOR) {
  if (!mesh || !mesh.geometry) return null;
  const outlineMat = new THREE.MeshBasicMaterial({
    color,
    side: THREE.BackSide
  });
  const outline = new THREE.Mesh(mesh.geometry, outlineMat);
  outline.scale.setScalar(thickness);
  outline.renderOrder = -1;
  mesh.add(outline);
  return outline;
}

/**
 * Đường nét góc cạnh sắc nét cho hộp, đế gỗ, trụ đỡ.
 */
export function addCreaseLines(mesh, thresholdAngle = 24, color = INK_COLOR, opacity = 0.85) {
  if (!mesh || !mesh.geometry) return null;
  const edges = new THREE.EdgesGeometry(mesh.geometry, thresholdAngle);
  const lines = new THREE.LineSegments(
    edges,
    new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity })
  );
  mesh.add(lines);
  return lines;
}

/**
 * Bóng tiếp xúc mềm dưới chân thiết bị giúp mô hình "đứng vững" trên mặt bàn.
 */
export function createContactShadow(w, d, opacity = 0.16) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  g.addColorStop(0, `rgba(15, 23, 42, ${opacity})`);
  g.addColorStop(0.58, `rgba(15, 23, 42, ${opacity * 0.45})`);
  g.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = 0.015;
  return plane;
}

/**
 * Quầng sáng mềm (sprite) quanh bóng đèn / nguồn phát, nhìn rõ trên cả nền sáng lẫn tối.
 */
export function createGlowHalo(hexColor = '#fde047', size = 3.2) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const col = new THREE.Color(hexColor);
  const r = Math.round(col.r * 255);
  const g = Math.round(col.g * 255);
  const b = Math.round(col.b * 255);
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.85)`);
  grad.addColorStop(0.4, `rgba(${r}, ${g}, ${b}, 0.38)`);
  grad.addColorStop(0.75, `rgba(${r}, ${g}, ${b}, 0.08)`);
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.NormalBlending
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(size, size, 1);
  return sprite;
}

/**
 * Bàn kỹ thuật sáng ấm (#f5efe2) / tối (#0b1220) kèm lưới mảnh và bộ đèn studio dịu.
 */
export function createDraftingBench(scene, { size = 32, divisions = 32, isDark = false } = {}) {
  let dark = Boolean(isDark);

  const floorGeo = new THREE.PlaneGeometry(size * 2.4, size * 2.4);
  const floorMat = new THREE.MeshBasicMaterial({ color: dark ? 0x0b1220 : 0xf5efe2 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.02;
  scene.add(floor);

  let grid = null;
  function rebuildGrid() {
    if (grid) {
      scene.remove(grid);
      grid.geometry.dispose();
      grid.material.dispose();
    }
    const cMain = dark ? 0x24344d : 0xd9cebc;
    const cSub = dark ? 0x172336 : 0xe8dfd0;
    grid = new THREE.GridHelper(size, divisions, cMain, cSub);
    grid.position.y = 0;
    scene.add(grid);
  }

  const hemi = new THREE.HemisphereLight(0xfffaf0, 0xd6cbb8, dark ? 0.55 : 0.95);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffffff, dark ? 0.95 : 1.15);
  keyLight.position.set(10, 18, 12);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xbae6fd, dark ? 0.35 : 0.32);
  fillLight.position.set(-10, 8, -8);
  scene.add(fillLight);

  function applyTheme() {
    const bgHex = dark ? 0x0b1220 : 0xf5efe2;
    scene.background = new THREE.Color(bgHex);
    floorMat.color.setHex(bgHex);
    hemi.intensity = dark ? 0.55 : 0.95;
    hemi.groundColor.setHex(dark ? 0x1e293b : 0xd6cbb8);
    keyLight.intensity = dark ? 0.95 : 1.15;
    rebuildGrid();
  }

  applyTheme();

  return {
    setDark(nextDark) {
      dark = Boolean(nextDark);
      applyTheme();
    },
    isDark: () => dark,
    dispose() {
      if (grid) {
        scene.remove(grid);
        grid.geometry.dispose();
        grid.material.dispose();
      }
      scene.remove(floor);
      floorGeo.dispose();
      floorMat.dispose();
      scene.remove(hemi, keyLight, fillLight);
    }
  };
}

/**
 * Lớp nhãn chú thích 3D nổi bám theo vị trí vật thể trong không gian.
 */
export function createCalloutLayer(container) {
  const host = container.closest('.sim-canvas-wrap') || container;
  if (getComputedStyle(host).position === 'static') {
    host.style.position = 'relative';
  }
  const layer = document.createElement('div');
  layer.className = 'sim-3d-tags';
  host.appendChild(layer);

  const els = new Map();
  let visible = true;
  const proj = new THREE.Vector3();

  function setVisible(v) {
    visible = Boolean(v);
    layer.style.display = visible ? 'block' : 'none';
  }

  function update(camera, width, height, items = []) {
    if (!visible || !width || !height) return;
    const seen = new Set();
    for (const item of items) {
      seen.add(item.id);
      let el = els.get(item.id);
      if (!el) {
        el = document.createElement('div');
        el.className = 'sim-3d-tag';
        layer.appendChild(el);
        els.set(item.id, el);
      }
      if (item.variant === 'readout') el.className = 'sim-3d-tag is-readout';
      else if (item.variant === 'accent') el.className = 'sim-3d-tag is-accent';
      else el.className = 'sim-3d-tag';

      if (el.textContent !== item.label) el.textContent = item.label;

      proj.copy(item.pos).project(camera);
      if (proj.z > 1 || proj.z < -1) {
        el.style.opacity = '0';
        continue;
      }
      const sx = (proj.x * 0.5 + 0.5) * width;
      const sy = (-proj.y * 0.5 + 0.5) * height;
      const off = sx < -30 || sx > width + 30 || sy < -30 || sy > height + 30;
      el.style.opacity = off ? '0' : '1';
      el.style.left = `${sx.toFixed(1)}px`;
      el.style.top = `${sy.toFixed(1)}px`;
    }
    for (const [id, el] of els.entries()) {
      if (!seen.has(id)) {
        el.remove();
        els.delete(id);
      }
    }
  }

  return {
    update,
    setVisible,
    isVisible: () => visible,
    dispose() {
      els.clear();
      layer.remove();
    }
  };
}

/**
 * Thanh điều khiển góc nhìn nhanh kiểu Electronics 101 ở góc phải khung 3D.
 */
export function createViewbar(container, callbacks = {}) {
  const host = container.closest('.sim-canvas-wrap') || container;
  if (getComputedStyle(host).position === 'static') {
    host.style.position = 'relative';
  }
  const bar = document.createElement('div');
  bar.className = 'sim-3d-viewbar';
  bar.setAttribute('aria-label', 'Điều khiển góc nhìn 3D');
  bar.innerHTML = `
    <button type="button" class="sim-3d-vbtn" data-vb="left" title="Xoay trái">⟲</button>
    <button type="button" class="sim-3d-vbtn" data-vb="right" title="Xoay phải">⟳</button>
    <button type="button" class="sim-3d-vbtn" data-vb="out" title="Thu nhỏ">−</button>
    <button type="button" class="sim-3d-vbtn" data-vb="in" title="Phóng to">+</button>
    <button type="button" class="sim-3d-vbtn" data-vb="reset" title="Đặt lại góc nhìn">⌖</button>
    <button type="button" class="sim-3d-vbtn" data-vb="top" title="Nhìn từ trên xuống">⊤</button>
    <span class="sim-3d-vsep"></span>
    <button type="button" class="sim-3d-vbtn is-active" data-vb="labels" title="Bật / Tắt nhãn chú thích 3D">🏷</button>
    <button type="button" class="sim-3d-vbtn" data-vb="bench" title="Đổi nền bàn Sáng / Tối">🌙</button>
  `;
  host.appendChild(bar);

  const btnTop = bar.querySelector('[data-vb="top"]');
  const btnLabels = bar.querySelector('[data-vb="labels"]');
  const btnBench = bar.querySelector('[data-vb="bench"]');

  bar.addEventListener('click', (e) => {
    const b = e.target.closest('[data-vb]');
    if (!b) return;
    const act = b.dataset.vb;
    if (act === 'left') callbacks.onTurnLeft?.();
    else if (act === 'right') callbacks.onTurnRight?.();
    else if (act === 'out') callbacks.onZoomOut?.();
    else if (act === 'in') callbacks.onZoomIn?.();
    else if (act === 'reset') callbacks.onReset?.();
    else if (act === 'top') callbacks.onToggleTop?.();
    else if (act === 'labels') callbacks.onToggleLabels?.();
    else if (act === 'bench') callbacks.onToggleBench?.();
  });

  return {
    setDark(isDark) {
      bar.classList.toggle('is-dark', Boolean(isDark));
      if (btnBench) btnBench.textContent = isDark ? '☀️' : '🌙';
    },
    setLabelsActive(active) {
      btnLabels?.classList.toggle('is-active', Boolean(active));
    },
    setTopActive(active) {
      btnTop?.classList.toggle('is-active', Boolean(active));
    },
    dispose() {
      bar.remove();
    }
  };
}
