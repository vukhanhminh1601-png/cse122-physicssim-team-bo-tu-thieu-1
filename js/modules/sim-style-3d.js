/**
 * js/modules/sim-style-3d.js
 * Bộ tiện ích phong cách đồ họa 3D minh họa kỹ thuật (cel-shaded + viền nét mực)
 * lấy cảm hứng từ bàn thí nghiệm sáng ấm (Electronics 101).
 * Tái sử dụng được cho toàn bộ 7 động cơ Three.js của PhysicsSim.
 */

import * as THREE from 'three';

export const INK_COLOR = 0x1b2432;

/**
 * Gradient texture 3 nấc cho MeshToonMaterial (ánh sáng dịu, rõ khối).
 * Tạo mới mỗi lần (3x1 byte nhỏ gọn) để tránh dùng chung texture giữa nhiều WebGL context.
 */
export function createToonGradient() {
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
  return tex;
}

/**
 * Giải phóng toàn bộ geometry, material, texture trong scene và thu hồi WebGL context.
 */
export function disposeSceneResources(scene, renderer) {
  const disposedGeos = new Set();
  const disposedMats = new Set();
  const disposedTexs = new Set();

  const texKeys = ['map', 'emissiveMap', 'alphaMap', 'gradientMap', 'roughnessMap', 'metalnessMap', 'normalMap', 'aoMap', 'bumpMap'];

  if (scene && typeof scene.traverse === 'function') {
    scene.traverse((obj) => {
      if (obj.geometry && !disposedGeos.has(obj.geometry)) {
        disposedGeos.add(obj.geometry);
        obj.geometry.dispose?.();
      }
      const mats = Array.isArray(obj.material) ? obj.material : (obj.material ? [obj.material] : []);
      for (const m of mats) {
        if (!m || disposedMats.has(m)) continue;
        disposedMats.add(m);
        for (const k of texKeys) {
          const tex = m[k];
          if (tex && !disposedTexs.has(tex)) {
            disposedTexs.add(tex);
            tex.dispose?.();
          }
        }
        m.dispose?.();
      }
    });
  }

  if (renderer) {
    renderer.dispose?.();
    try { renderer.forceContextLoss?.(); } catch {}
  }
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
export function createDraftingBench(scene, {
  size = 32,
  divisions = 32,
  isDark = false,
  centerX = 0,
  centerZ = 0,
  floorY = 0,
  showGrid = true
} = {}) {
  let dark = Boolean(isDark);

  const floorGeo = new THREE.PlaneGeometry(size * 2.4, size * 2.4);
  const floorMat = new THREE.MeshBasicMaterial({ color: dark ? 0x0b1220 : 0xf5efe2 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(centerX, floorY - 0.02, centerZ);
  scene.add(floor);

  let grid = null;
  function rebuildGrid() {
    if (grid) {
      scene.remove(grid);
      grid.geometry.dispose();
      grid.material.dispose();
      grid = null;
    }
    if (!showGrid) return;
    const cMain = dark ? 0x24344d : 0xd9cebc;
    const cSub = dark ? 0x172336 : 0xe8dfd0;
    grid = new THREE.GridHelper(size, divisions, cMain, cSub);
    grid.position.set(centerX, floorY, centerZ);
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
  const sizeCache = new Map();
  let visible = true;
  const proj = new THREE.Vector3();

  function setVisible(v) {
    visible = Boolean(v);
    layer.style.display = visible ? 'block' : 'none';
  }

  function update(camera, width, height, items = []) {
    if (!visible || !width || !height) return;
    const isCanvasWrap = host.classList.contains('sim-canvas-wrap');
    const topMin = isCanvasWrap ? 82 : 28;
    const bottomPad = isCanvasWrap ? 48 : 10;
    const seen = new Set();

    // Bước 1: cập nhật DOM text/class và đánh dấu các nhãn cần đo lại kích thước
    const dirtyIds = [];
    for (const item of items) {
      seen.add(item.id);
      let el = els.get(item.id);
      let dirty = false;
      if (!el) {
        el = document.createElement('div');
        el.className = 'sim-3d-tag';
        layer.appendChild(el);
        els.set(item.id, el);
        dirty = true;
      }
      const nextCls = item.variant === 'readout'
        ? 'sim-3d-tag is-readout'
        : item.variant === 'accent'
          ? 'sim-3d-tag is-accent'
          : 'sim-3d-tag';
      if (el.className !== nextCls) {
        el.className = nextCls;
        dirty = true;
      }
      if (el.textContent !== item.label) {
        el.textContent = item.label;
        dirty = true;
      }
      if (dirty || !sizeCache.has(item.id)) dirtyIds.push(item.id);
    }

    // Bước 2: chỉ đọc layout khi nội dung/class thay đổi và phần tử thực sự đang hiển thị
    for (const id of dirtyIds) {
      const el = els.get(id);
      if (el && el.offsetWidth > 0 && el.offsetHeight > 0) {
        sizeCache.set(id, {
          halfW: el.offsetWidth / 2,
          pillH: el.offsetHeight
        });
      }
    }

    // Bước 3: tính tọa độ và áp dụng style vị trí
    for (const item of items) {
      const el = els.get(item.id);
      if (!el) continue;
      proj.copy(item.pos).project(camera);
      if (proj.z > 1 || proj.z < -1) {
        el.style.opacity = '0';
        continue;
      }
      let sx = (proj.x * 0.5 + 0.5) * width;
      let sy = (-proj.y * 0.5 + 0.5) * height;
      const farOut = sx < -60 || sx > width + 60 || sy < -50 || sy > height + 50;
      if (farOut) {
        el.style.opacity = '0';
        continue;
      }
      const { halfW, pillH } = sizeCache.get(item.id) || { halfW: 40, pillH: 24 };
      sx = Math.max(halfW + 8, Math.min(width - halfW - 8, sx));
      sy = Math.max(topMin + pillH, Math.min(height - bottomPad, sy));
      el.style.opacity = '1';
      el.style.left = `${sx.toFixed(1)}px`;
      el.style.top = `${sy.toFixed(1)}px`;
    }
    for (const [id, el] of els.entries()) {
      if (!seen.has(id)) {
        el.remove();
        els.delete(id);
        sizeCache.delete(id);
      }
    }
  }

  return {
    update,
    setVisible,
    isVisible: () => visible,
    dispose() {
      els.clear();
      sizeCache.clear();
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

/**
 * Gắn trọn bộ bàn thí nghiệm cel-shaded, lớp nhãn nổi 3D, thanh góc nhìn nhanh
 * và đồng bộ giao diện Sáng / Tối cho một động cơ mô phỏng Three.js.
 */
export function attachStudioRig({
  container,
  scene,
  camera,
  controls,
  defaultPos,
  topPos,
  target,
  benchOptions = {},
  defaultDark,
  onThemeChange
}) {
  const initialDark = defaultDark !== undefined
    ? Boolean(defaultDark)
    : (typeof document !== 'undefined' && document.documentElement?.dataset?.theme === 'dark');

  const bench = createDraftingBench(scene, { ...benchOptions, isDark: initialDark });
  const hasDom = typeof document !== 'undefined' && container && typeof container.appendChild === 'function';
  const canvasWrap = hasDom ? (container.closest?.('.sim-canvas-wrap') || null) : null;
  const callouts = hasDom ? createCalloutLayer(container) : {
    update: () => {},
    setVisible: () => {},
    isVisible: () => false,
    dispose: () => {}
  };

  let manualBenchOverride = false;
  let isTopView = false;
  const yAxis = new THREE.Vector3(0, 1, 0);
  const offset = new THREE.Vector3();

  function rotateCamera(angleRad) {
    offset.copy(camera.position).sub(controls.target).applyAxisAngle(yAxis, angleRad);
    camera.position.copy(controls.target).add(offset);
    isTopView = false;
    viewbar.setTopActive(false);
    controls.update();
  }

  function zoomCamera(factor) {
    offset.copy(camera.position).sub(controls.target);
    const nextLen = Math.max(3, Math.min(75, offset.length() * factor));
    if (offset.lengthSq() > 1e-6) offset.setLength(nextLen);
    camera.position.copy(controls.target).add(offset);
    controls.update();
  }

  function computeFitPos(basePos) {
    const cw = container.clientWidth || 720;
    const ch = container.clientHeight || 500;
    const aspect = cw / Math.max(1, ch);
    const pullBack = aspect < 1.35 ? Math.min(1.55, 1.35 / Math.max(0.72, aspect)) : 1;
    return basePos.clone().sub(target).multiplyScalar(pullBack).add(target);
  }

  function resetCamera() {
    camera.position.copy(computeFitPos(defaultPos));
    controls.target.copy(target);
    isTopView = false;
    viewbar.setTopActive(false);
    controls.update();
  }

  let viewbar = {
    setDark: () => {},
    setLabelsActive: () => {},
    setTopActive: () => {},
    dispose: () => {}
  };

  function syncBenchUi(dark) {
    const nextDark = Boolean(dark);
    bench.setDark(nextDark);
    viewbar.setDark(nextDark);
    canvasWrap?.classList.toggle('is-light-bench', !nextDark);
    onThemeChange?.(nextDark);
  }

  if (hasDom) {
    viewbar = createViewbar(container, {
      onTurnLeft: () => rotateCamera(Math.PI / 8),
      onTurnRight: () => rotateCamera(-Math.PI / 8),
      onZoomIn: () => zoomCamera(0.82),
      onZoomOut: () => zoomCamera(1.22),
      onReset: () => resetCamera(),
      onToggleTop: () => {
        if (isTopView) {
          resetCamera();
        } else {
          camera.position.copy(computeFitPos(topPos));
          controls.target.copy(target);
          isTopView = true;
          viewbar.setTopActive(true);
          controls.update();
        }
      },
      onToggleLabels: () => {
        const next = !callouts.isVisible();
        callouts.setVisible(next);
        viewbar.setLabelsActive(next);
      },
      onToggleBench: () => {
        manualBenchOverride = true;
        syncBenchUi(!bench.isDark());
      }
    });
  }

  syncBenchUi(initialDark);
  resetCamera();

  const onGlobalTheme = (ev) => {
    if (manualBenchOverride || defaultDark !== undefined) return;
    const theme = typeof ev?.detail === 'string'
      ? ev.detail
      : (ev?.detail?.theme || document.documentElement?.dataset?.theme);
    syncBenchUi(theme === 'dark');
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('physicssim:theme', onGlobalTheme);
  }

  return {
    bench,
    callouts,
    viewbar,
    resetCamera,
    isDark: () => bench.isDark(),
    updateCallouts: (items) => {
      if (!hasDom) return;
      callouts.update(camera, container.clientWidth || 720, container.clientHeight || 500, items);
    },
    dispose: () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('physicssim:theme', onGlobalTheme);
      }
      canvasWrap?.classList.remove('is-light-bench');
      callouts.dispose();
      viewbar.dispose();
      bench.dispose();
    }
  };
}

/**
 * Thông báo cho giao diện (simulation.html / sim-editor.html) biết thông số vừa đổi
 * do người dùng click trực tiếp lên linh kiện trong khung 3D.
 */
export function notifyParamsChanged(container, params = {}) {
  if (!container || typeof container.dispatchEvent !== 'function') return;
  container.dispatchEvent(new CustomEvent('physicssim:params-changed', {
    bubbles: true,
    detail: { params: { ...params } }
  }));
}

/**
 * Gắn bộ kiểm tra tương tác 3D (hover hiện thẻ thông tin công dụng + click thao tác trực tiếp).
 * Tự phân biệt thao tác Click (< 6px) với kéo xoay OrbitControls để không bấm nhầm khi xoay camera.
 */
export function attachPartInspector({ container, domElement, camera, getParts, onHoverChange } = {}) {
  if (typeof document === 'undefined' || !container || !domElement || !camera || typeof getParts !== 'function') {
    return { hide: () => {}, dispose: () => {} };
  }

  const host = container.closest?.('.sim-canvas-wrap') || container;
  if (getComputedStyle(host).position === 'static') {
    host.style.position = 'relative';
  }

  const tooltip = document.createElement('div');
  tooltip.className = 'sim-3d-tooltip';
  tooltip.setAttribute('role', 'tooltip');
  tooltip.hidden = true;
  tooltip.innerHTML = `
    <div class="sim-3d-tooltip-title"></div>
    <div class="sim-3d-tooltip-desc"></div>
    <div class="sim-3d-tooltip-action" hidden></div>
  `;
  host.appendChild(tooltip);

  const titleEl = tooltip.querySelector('.sim-3d-tooltip-title');
  const descEl = tooltip.querySelector('.sim-3d-tooltip-desc');
  const actionEl = tooltip.querySelector('.sim-3d-tooltip-action');

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();

  let hoveredPart = null;
  let pointerDownPos = null;
  let isDragging = false;

  function findOwningPart(hitObj, parts) {
    let cur = hitObj;
    while (cur) {
      for (const part of parts) {
        const targets = Array.isArray(part.objects) ? part.objects : [part.object];
        if (targets.some(t => t && t === cur)) return part;
      }
      cur = cur.parent;
    }
    return null;
  }

  function pickPartAt(ev) {
    const parts = (getParts() || []).filter(Boolean);
    if (!parts.length) return null;
    const rect = domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    pointerNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);

    const meshTargets = [];
    for (const part of parts) {
      const roots = Array.isArray(part.objects) ? part.objects : [part.object];
      for (const root of roots) {
        if (!root || root.visible === false) continue;
        meshTargets.push(root);
      }
    }
    if (!meshTargets.length) return null;
    const hits = raycaster.intersectObjects(meshTargets, true);
    for (const hit of hits) {
      const part = findOwningPart(hit.object, parts);
      if (part) return part;
    }
    return null;
  }

  function renderTooltip(part, ev) {
    const title = typeof part.title === 'function' ? part.title() : part.title;
    const desc = typeof part.desc === 'function' ? part.desc() : part.desc;
    const actionHint = typeof part.actionHint === 'function' ? part.actionHint() : part.actionHint;

    titleEl.textContent = title || '';
    descEl.textContent = desc || '';
    if (actionHint) {
      actionEl.textContent = actionHint;
      actionEl.hidden = false;
    } else {
      actionEl.hidden = true;
    }
    tooltip.hidden = false;

    const hostRect = host.getBoundingClientRect();
    let x = ev.clientX - hostRect.left + 16;
    let y = ev.clientY - hostRect.top + 14;
    const tw = tooltip.offsetWidth || 228;
    const th = tooltip.offsetHeight || 86;
    if (x + tw + 10 > hostRect.width) x = ev.clientX - hostRect.left - tw - 14;
    if (y + th + 10 > hostRect.height) y = ev.clientY - hostRect.top - th - 14;
    x = Math.max(10, Math.min(hostRect.width - tw - 10, x));
    y = Math.max(10, Math.min(hostRect.height - th - 10, y));
    tooltip.style.left = `${x.toFixed(1)}px`;
    tooltip.style.top = `${y.toFixed(1)}px`;
  }

  function hide() {
    tooltip.hidden = true;
    if (hoveredPart !== null) {
      hoveredPart = null;
      domElement.style.cursor = '';
      onHoverChange?.(null);
    }
  }

  const onPointerDown = (ev) => {
    pointerDownPos = { x: ev.clientX, y: ev.clientY };
    isDragging = false;
  };

  const onPointerMove = (ev) => {
    if (pointerDownPos && ev.buttons > 0) {
      const dist = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
      if (dist >= 6) {
        isDragging = true;
        hide();
        return;
      }
    }
    const part = pickPartAt(ev);
    if (!part) {
      hide();
      return;
    }
    if (part !== hoveredPart) {
      hoveredPart = part;
      domElement.style.cursor = typeof part.onClick === 'function' ? 'pointer' : 'help';
      onHoverChange?.(part);
    }
    renderTooltip(part, ev);
  };

  const onPointerUp = (ev) => {
    const start = pointerDownPos;
    const dragged = isDragging;
    pointerDownPos = null;
    isDragging = false;
    if (!start || dragged) return;
    if (Math.hypot(ev.clientX - start.x, ev.clientY - start.y) >= 6) return;

    const part = pickPartAt(ev);
    if (part && typeof part.onClick === 'function') {
      part.onClick(ev);
      renderTooltip(part, ev);
    }
  };

  const onPointerLeave = () => {
    pointerDownPos = null;
    isDragging = false;
    hide();
  };

  domElement.addEventListener('pointerdown', onPointerDown, true);
  domElement.addEventListener('pointermove', onPointerMove);
  domElement.addEventListener('pointerup', onPointerUp, true);
  domElement.addEventListener('pointerleave', onPointerLeave);

  return {
    hide,
    dispose: () => {
      hide();
      domElement.removeEventListener('pointerdown', onPointerDown, true);
      domElement.removeEventListener('pointermove', onPointerMove);
      domElement.removeEventListener('pointerup', onPointerUp, true);
      domElement.removeEventListener('pointerleave', onPointerLeave);
      tooltip.remove();
    }
  };
}
