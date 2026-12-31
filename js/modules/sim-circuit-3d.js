/**
 * js/modules/sim-circuit-3d.js
 * Mô phỏng Điện học 3D — 5 mô hình trực quan riêng biệt phong cách cel-shaded + viền nét mực
 * lấy cảm hứng từ Electronics 101:
 *   1. 'ohm'       : Mạch kín & Định luật Ohm (Pin, Công tắc K click đóng/ngắt, Bóng đèn, Biến trở IEC)
 *   2. 'conductor' : Vật dẫn & Vật cách điện (Đồng, Kẹp thép, Ruột chì, Gỗ khô, Tẩy cao su)
 *   3. 'dual-bulb' : Mạch 2 bóng đèn Nối tiếp vs Song song (click Đèn 1 để tháo/cháy bóng!)
 *   4. 'cells'     : Ghép nguồn Pin AA Nối tiếp & Song song (1 Pin / 2 Nối tiếp / 2 Song song — 2000 mAh)
 *   5. 'ac-dc'     : Dòng Xoay chiều (AC) & Một chiều (DC) — Máy phát, 2 LED Đỏ/Xanh & Dao động ký 3D
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  INK_COLOR,
  createToonMat,
  addInkOutline,
  addCreaseLines,
  createContactShadow,
  createGlowHalo,
  createDraftingBench,
  createCalloutLayer,
  createViewbar,
  disposeSceneResources,
  attachPartInspector,
  notifyParamsChanged
} from './sim-style-3d.js';

export const MATERIAL_LIST = [
  { key: 'copper', label: 'Đồng', short: 'ĐỒNG', R: 0.2, color: 0xd97706, desc: 'Kim loại dẫn điện cực tốt — dùng làm lõi dây điện và bo mạch.' },
  { key: 'steel', label: 'Kẹp thép', short: 'KẸP THÉP', R: 1.5, color: 0x94a3b8, desc: 'Thép dẫn điện khá tốt dù điện trở cao hơn đồng.' },
  { key: 'graphite', label: 'Ruột chì', short: 'RUỘT CHÌ', R: 18, color: 0x334155, desc: 'Than chì (carbon) dẫn điện yếu — đèn sáng mờ hơn kim loại.' },
  { key: 'wood', label: 'Gỗ khô', short: 'GỖ KHÔ', R: Infinity, color: 0xa16207, desc: 'Vật cách điện tự nhiên — hầu như không có dòng điện chạy qua.' },
  { key: 'rubber', label: 'Tẩy cao su', short: 'TẨY CAO SU', R: Infinity, color: 0xf48fb1, desc: 'Vật cách điện rất tốt — lý do tay cầm tua-vít, kìm bọc cao su.' }
];

const MATERIAL_MAP = Object.fromEntries(MATERIAL_LIST.map(m => [m.key, m]));
const CELL_ORDER = ['single', 'series', 'parallel'];
const VOLT_STEPS = [6, 12, 18, 24];
const RES_STEPS = [4, 8, 16, 32];
const IEC_COLORS = [
  0x111827, 0x78350f, 0xef4444, 0xf97316, 0xeab308,
  0x22c55e, 0x3b82f6, 0xa855f7, 0x64748b, 0xf8fafc
];

function createBatteryLabelTexture(labelText, isAA = false) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Nền xanh lá chuẩn phong cách Electronics 101
  ctx.fillStyle = '#84cc16';
  ctx.fillRect(0, 0, 512, 256);

  // Vòng vàng cực dương (+) ở cạnh dưới canvas (v = 0 -> local -Y -> world -Z)
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 198, 512, 28);

  // Hai dải đen ở 2 đầu pin
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 512, 18);
  ctx.fillRect(0, 238, 512, 18);

  // Vẽ nhãn chữ dọc trục pin ở cả 2 mặt nhìn chính (u = 0.375 và u = 0.875)
  const drawFace = (cx) => {
    ctx.save();
    ctx.translate(cx, 112);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#1e293b';
    ctx.font = `bold ${isAA ? 56 : 62}px "Space Grotesk", "Be Vietnam Pro", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, 0, 0);
    ctx.restore();

    // Ký hiệu "+" gần cực dương
    ctx.save();
    ctx.translate(cx, 182);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 34px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('+', 0, 0);
    ctx.restore();
  };
  drawFace(192);
  drawFace(448);

  // Biểu tượng tia sét đỏ nhỏ ở góc
  ctx.save();
  ctx.translate(192, 42);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(-10, 2);
  ctx.lineTo(-1, 2);
  ctx.lineTo(-6, 18);
  ctx.lineTo(10, -4);
  ctx.lineTo(1, -4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const Y_AXIS = new THREE.Vector3(0, 1, 0);
const tmpTan = new THREE.Vector3();

function addFlowWire(parent, curve, colorHex, {
  radius = 0.088,
  flowList = null,
  branch = 'main',
  flowSign = 1,
  spacing = 0.72,
  dashMat = null
} = {}) {
  const geo = new THREE.TubeGeometry(curve, 56, radius, 12, false);
  const mesh = new THREE.Mesh(geo, createToonMat(colorHex));
  parent.add(mesh);

  // Tạo ống viền mực đồng tâm (không dùng scale để tránh bị lệch tâm khỏi gốc toạ độ)
  const outlineGeo = new THREE.TubeGeometry(curve, 56, radius + 0.026, 12, false);
  const outline = new THREE.Mesh(
    outlineGeo,
    new THREE.MeshBasicMaterial({ color: INK_COLOR, side: THREE.BackSide })
  );
  parent.add(outline);

  if (flowList && dashMat) {
    const len = Math.max(0.25, curve.getLength());
    const count = Math.max(2, Math.round(len / spacing));
    const dashGeo = new THREE.CapsuleGeometry(radius * 1.16, 0.22, 4, 10);
    const dashes = [];
    for (let i = 0; i < count; i++) {
      const dm = new THREE.Mesh(dashGeo, dashMat);
      const u = (i + 0.5) / count;
      dm.position.copy(curve.getPointAt(u));
      dm.quaternion.setFromUnitVectors(Y_AXIS, curve.getTangentAt(u, tmpTan).normalize());
      parent.add(dm);
      dashes.push({ mesh: dm, u });
    }
    flowList.push({ curve, len, branch, flowSign, dashes });
  }
  return mesh;
}

function addJunctionDot(parent, x, y, z, color = 0x334155) {
  const dot = new THREE.Mesh(
    new THREE.SphereGeometry(0.135, 14, 14),
    createToonMat(color)
  );
  dot.position.set(x, y, z);
  addInkOutline(dot, 1.16, INK_COLOR);
  parent.add(dot);
  return dot;
}

function stepFlow(flowList, dt, getBranchSpeed) {
  if (!flowList) return;
  for (const seg of flowList) {
    const spd = getBranchSpeed(seg);
    const active = Math.abs(spd) > 0.001;
    const du = (spd * seg.flowSign * dt) / seg.len;
    for (const d of seg.dashes) {
      d.mesh.visible = active;
      if (!active) continue;
      d.u = (d.u + du + 10) % 1;
      d.mesh.position.copy(seg.curve.getPointAt(d.u));
      d.mesh.quaternion.setFromUnitVectors(Y_AXIS, seg.curve.getTangentAt(d.u, tmpTan).normalize());
    }
  }
}

function makeWoodBase(w, h, d, color = 0xc28a52) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), createToonMat(color));
  m.position.y = h / 2;
  addCreaseLines(m, 25, INK_COLOR, 0.85);
  return m;
}

function makePost(height = 0.55) {
  const g = new THREE.Group();
  const flange = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.17, 0.08, 16),
    createToonMat(0x64748b)
  );
  flange.position.y = 0.04;
  addInkOutline(flange, 1.12, INK_COLOR);
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.105, height, 16),
    createToonMat(0xcbd5e1)
  );
  stem.position.y = height / 2;
  addInkOutline(stem, 1.12, INK_COLOR);
  const nut = new THREE.Mesh(
    new THREE.CylinderGeometry(0.155, 0.155, 0.11, 16),
    createToonMat(0x64748b)
  );
  nut.position.y = height;
  addInkOutline(nut, 1.12, INK_COLOR);
  g.add(flange, stem, nut);
  return g;
}

function buildBatteryUnit(labelText, { radius = 0.62, length = 2.3, isAA = false } = {}) {
  const g = new THREE.Group();
  const labelMat = createToonMat(0xffffff);
  labelMat.map = createBatteryLabelTexture(labelText, isAA);
  labelMat.needsUpdate = true;

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, length, 28),
    [labelMat, createToonMat(0x1e293b), createToonMat(0x1e293b)]
  );
  body.rotation.x = Math.PI / 2;
  body.position.y = radius + 0.06;
  addInkOutline(body, 1.04, INK_COLOR);

  const posCap = new THREE.Mesh(
    new THREE.CylinderGeometry(radius + 0.015, radius + 0.015, 0.24, 24),
    createToonMat(0x1e293b)
  );
  posCap.rotation.x = Math.PI / 2;
  posCap.position.set(0, radius + 0.06, -length / 2 + 0.03);
  addInkOutline(posCap, 1.04, INK_COLOR);

  const posTip = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.38, radius * 0.38, 0.24, 18),
    createToonMat(0xfacc15)
  );
  posTip.rotation.x = Math.PI / 2;
  posTip.position.set(0, radius + 0.06, -length / 2 - 0.16);
  addInkOutline(posTip, 1.08, INK_COLOR);

  const negCap = new THREE.Mesh(
    new THREE.CylinderGeometry(radius + 0.015, radius + 0.015, 0.24, 24),
    createToonMat(0x334155)
  );
  negCap.rotation.x = Math.PI / 2;
  negCap.position.set(0, radius + 0.06, length / 2 - 0.03);
  addInkOutline(negCap, 1.04, INK_COLOR);

  g.add(body, posCap, posTip, negCap);
  return { group: g, labelMat };
}

function buildBulbUnit() {
  const group = new THREE.Group();
  group.add(createContactShadow(3.0, 1.9, 0.2));
  group.add(makeWoodBase(2.4, 0.34, 1.45, 0xb87f47));

  const bpL = makePost(0.35); bpL.position.set(-0.92, 0.34, 0); group.add(bpL);
  const bpR = makePost(0.35); bpR.position.set(0.92, 0.34, 0); group.add(bpR);

  const socketBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.56, 0.52, 24),
    createToonMat(0x94a3b8)
  );
  socketBase.position.y = 0.6;
  addInkOutline(socketBase, 1.05, INK_COLOR);
  group.add(socketBase);

  const glassGroup = new THREE.Group();
  const filamentMat = new THREE.MeshBasicMaterial({ color: 0x78716c });
  const filament = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.048, 12, 24, Math.PI), filamentMat);
  filament.position.y = 1.24;
  glassGroup.add(filament);

  const glassMat = new THREE.MeshToonMaterial({
    color: 0xfef9c3,
    emissive: 0xfde047,
    emissiveIntensity: 0,
    transparent: true,
    opacity: 0.48
  });
  const glassBulb = new THREE.Mesh(new THREE.SphereGeometry(0.76, 28, 28), glassMat);
  glassBulb.position.y = 1.42;
  addInkOutline(glassBulb, 1.04, INK_COLOR);
  glassGroup.add(glassBulb);

  const halo = createGlowHalo('#fde047', 3.6);
  halo.position.set(0, 1.45, 0);
  glassGroup.add(halo);
  group.add(glassGroup);

  function setGlow(glowFactor) {
    const f = Math.max(0, Math.min(1, glowFactor));
    filamentMat.color.setHex(f > 0.02 ? 0xfef08a : 0x78716c);
    glassMat.emissiveIntensity = f > 0.02 ? f * 1.15 : 0;
    glassMat.opacity = 0.42 + f * 0.34;
    halo.material.opacity = f > 0.02 ? Math.min(0.95, 0.24 + f * 0.7) : 0;
    const sc = 2.5 + f * 2.1;
    halo.scale.set(sc, sc, 1);
  }

  return { group, glassGroup, setGlow };
}

function buildSwitchUnit() {
  const group = new THREE.Group();
  group.add(createContactShadow(2.9, 1.6, 0.2));
  group.add(makeWoodBase(2.25, 0.34, 1.15, 0xb87f47));

  const swPostL = makePost(0.36); swPostL.position.set(-0.78, 0.34, 0); group.add(swPostL);
  const swPostR = makePost(0.36); swPostR.position.set(0.78, 0.34, 0); group.add(swPostR);

  const bladePivot = new THREE.Group();
  bladePivot.position.set(-0.78, 0.62, 0);
  const blade = new THREE.Mesh(
    new THREE.BoxGeometry(1.56, 0.09, 0.14),
    createToonMat(0xfacc15)
  );
  blade.position.x = 0.78;
  addCreaseLines(blade, 25, INK_COLOR, 0.9);
  const handle = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.2, 0.24),
    createToonMat(0xf43f5e)
  );
  handle.position.set(1.55, 0.06, 0);
  addCreaseLines(handle, 25, INK_COLOR, 0.9);
  bladePivot.add(blade, handle);
  group.add(bladePivot);

  const hitbox = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 1.35, 1.5),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hitbox.position.set(0, 0.68, 0);
  group.add(hitbox);

  return { group, bladePivot };
}

function buildResistorUnit(defaultBands = true) {
  const group = new THREE.Group();
  group.add(createContactShadow(2.2, 3.6, 0.2));
  group.add(makeWoodBase(1.5, 0.34, 2.9, 0xc28a52));

  const resPostA = makePost(0.78); resPostA.position.set(0, 0.34, -1.05); group.add(resPostA);
  const resPostB = makePost(0.78); resPostB.position.set(0, 0.34, 1.05); group.add(resPostB);

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 1.95, 22),
    createToonMat(0xe6cb9e)
  );
  body.rotation.x = Math.PI / 2;
  body.position.y = 1.02;
  addInkOutline(body, 1.06, INK_COLOR);
  group.add(body);

  const bands = [];
  for (let i = 0; i < 4; i++) {
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.372, 0.372, 0.145, 22),
      createToonMat(defaultBands ? IEC_COLORS[i + 1] : (i === 0 ? 0xef4444 : i === 1 ? 0xef4444 : i === 2 ? 0x78350f : 0xd97706))
    );
    band.rotation.x = Math.PI / 2;
    band.position.set(0, 1.02, -0.58 + i * 0.38);
    group.add(band);
    bands.push(band);
  }

  function syncBands(ohmVal) {
    const val = Math.max(1, Math.min(99, Math.round(ohmVal)));
    const tens = Math.floor(val / 10);
    const ones = val % 10;
    if (val < 10) {
      // Chuẩn IEC 60062: R < 10Ω dùng vạch nhân Gold (×0.1, #d97706) thay vì Yellow (×10⁴)
      bands[0].material.color.setHex(IEC_COLORS[ones]);
      bands[1].material.color.setHex(IEC_COLORS[0]);
      bands[2].material.color.setHex(0xd97706);
    } else {
      bands[0].material.color.setHex(IEC_COLORS[tens]);
      bands[1].material.color.setHex(IEC_COLORS[ones]);
      bands[2].material.color.setHex(0x78350f);
    }
    bands[3].material.color.setHex(0xd97706);
  }

  return { group, syncBands };
}

function disposeGroupDeep(group) {
  while (group.children.length > 0) {
    const child = group.children.pop();
    child.traverse((node) => {
      node.geometry?.dispose?.();
      if (Array.isArray(node.material)) {
        node.material.forEach(m => { m?.map?.dispose?.(); m?.dispose?.(); });
      } else if (node.material) {
        node.material.map?.dispose?.();
        node.material.dispose?.();
      }
    });
  }
}

export function createCircuitSim(container, initialParams = {}, onTelemetry = null) {
  const params = {
    mode: 'ohm',            // 'ohm' | 'conductor' | 'dual-bulb' | 'cells' | 'ac-dc'
    voltage: 12,
    resistance: 8,
    bulbResistance: 6,
    internalR: 0,
    topology: 'series',
    switchClosed: true,
    showConventional: false,
    material: 'rubber',
    bulb1Removed: false,
    cellConfig: 'parallel',
    sourceType: 'ac',
    acFreq: 1.0,
    ...initialParams
  };

  // 1. Scene, Camera, Renderer
  const scene = new THREE.Scene();
  const w = container.clientWidth || 720;
  const h = container.clientHeight || 500;
  const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 160);
  const DEFAULT_CAM = new THREE.Vector3(9.4, 11.4, 12.6);
  const TOP_CAM = new THREE.Vector3(0.01, 18.8, 0.01);
  camera.position.copy(DEFAULT_CAM);

  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(0, 0.45, 0);
  controls.minDistance = 6;
  controls.maxDistance = 30;
  controls.maxPolarAngle = Math.PI / 2 - 0.06;
  controls.update();

  const canvasWrap = container.closest('.sim-canvas-wrap');
  let isDarkBench = document.documentElement.getAttribute('data-theme') === 'dark';
  const bench = createDraftingBench(scene, { size: 32, divisions: 32, isDark: isDarkBench });

  const modeRoot = new THREE.Group();
  scene.add(modeRoot);

  // Vòng nhấn hover teal dùng chung cho tất cả chế độ
  const hoverRing = new THREE.Mesh(
    new THREE.RingGeometry(1.45, 1.62, 48),
    new THREE.MeshBasicMaterial({ color: 0x0d9488, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
  );
  hoverRing.rotation.x = -Math.PI / 2;
  hoverRing.position.y = 0.03;
  hoverRing.visible = false;
  scene.add(hoverRing);

  const bulbPointLight = new THREE.PointLight(0xfef08a, 0, 14, 1.6);
  bulbPointLight.position.set(0, 2.2, -2.5);
  scene.add(bulbPointLight);

  // Runtime state cho từng mode
  let builtMode = null;
  let rt = {};
  let circuitState = {};
  let isPlaying = true;
  let timeScale = 1;
  let simTime = 0;
  let lastScopeDraw = 0;
  let lastSourceType = null;
  let lastAcFreq = null;
  const scopeSamples = [];
  let targetBladeAngle = 0;

  /* ==========================================================================
     Dựng hình 3D theo từng chế độ
     ========================================================================== */
  function buildModeScene(mode) {
    disposeGroupDeep(modeRoot);
    rt = { mode };
    builtMode = mode;

    const flowList = [];
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

    if (mode === 'ohm') {
      addFlowWire(modeRoot, new THREE.CatmullRomCurve3([
        new THREE.Vector3(-3.9, 0.64, -1.28), new THREE.Vector3(-3.9, 0.36, -2.9),
        new THREE.Vector3(-2.4, 0.36, -2.9), new THREE.Vector3(-0.92, 0.46, -2.9)
      ], false, 'catmullrom', 0.08), 0xef4444, { flowList, branch: 'main', dashMat });
      addFlowWire(modeRoot, new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.92, 0.46, -2.9), new THREE.Vector3(2.5, 0.36, -2.9),
        new THREE.Vector3(3.9, 0.36, -2.9), new THREE.Vector3(3.9, 0.46, -1.05)
      ], false, 'catmullrom', 0.08), 0xf59e0b, { flowList, branch: 'main', dashMat });
      addFlowWire(modeRoot, new THREE.CatmullRomCurve3([
        new THREE.Vector3(3.9, 0.46, 1.05), new THREE.Vector3(3.9, 0.36, 2.5),
        new THREE.Vector3(2.3, 0.36, 2.5), new THREE.Vector3(0.78, 0.48, 2.5)
      ], false, 'catmullrom', 0.08), 0x15803d, { flowList, branch: 'main', dashMat });
      addFlowWire(modeRoot, new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.78, 0.48, 2.5), new THREE.Vector3(-2.4, 0.36, 2.5),
        new THREE.Vector3(-3.9, 0.36, 2.5), new THREE.Vector3(-3.9, 0.52, 1.85),
        new THREE.Vector3(-3.9, 0.64, 1.18)
      ], false, 'catmullrom', 0.08), 0x15803d, { flowList, branch: 'main', dashMat });

      const parallelGroup = new THREE.Group();
      addFlowWire(parallelGroup, new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.5, 0.36, -2.9), new THREE.Vector3(-2.5, 0.36, -0.35),
        new THREE.Vector3(0, 0.36, -0.35), new THREE.Vector3(2.5, 0.36, -0.35),
        new THREE.Vector3(2.5, 0.36, -2.9)
      ], false, 'catmullrom', 0.08), 0x0284c7, { radius: 0.072, flowList, branch: 'par-shunt', dashMat });
      addJunctionDot(parallelGroup, -2.5, 0.36, -2.9, 0x334155);
      addJunctionDot(parallelGroup, 2.5, 0.36, -2.9, 0x334155);
      modeRoot.add(parallelGroup);

      const bat = buildBatteryUnit(`${params.voltage} V`);
      bat.group.position.set(-3.9, 0, 0);
      bat.group.add(createContactShadow(2.2, 3.6, 0.22));
      modeRoot.add(bat.group);

      const bulb = buildBulbUnit();
      bulb.group.position.set(0, 0, -2.9);
      modeRoot.add(bulb.group);

      const res = buildResistorUnit(true);
      res.group.position.set(3.9, 0, 0);
      const r1 = new THREE.Mesh(new THREE.RingGeometry(1.72, 1.8, 48), new THREE.MeshBasicMaterial({ color: 0x0d9488, transparent: true, opacity: 0.45, side: THREE.DoubleSide }));
      r1.rotation.x = -Math.PI / 2; r1.position.y = 0.024;
      res.group.add(r1);
      modeRoot.add(res.group);

      const sw = buildSwitchUnit();
      sw.group.position.set(0, 0, 2.5);
      modeRoot.add(sw.group);

      rt = {
        mode, parallelGroup, bat, bulb, res, sw,
        flowList, dashMat, lastBatVolt: params.voltage
      };
      targetBladeAngle = params.switchClosed ? 0 : 0.68;
      sw.bladePivot.rotation.z = targetBladeAngle;
    } else if (mode === 'conductor') {
      addFlowWire(modeRoot, new THREE.CatmullRomCurve3([
        new THREE.Vector3(-3.6, 0.64, -1.28), new THREE.Vector3(-3.6, 0.36, -2.4),
        new THREE.Vector3(-2.3, 0.36, -2.4), new THREE.Vector3(-0.92, 0.46, -2.4)
      ], false, 'catmullrom', 0.08), 0xef4444, { flowList, branch: 'main', dashMat });
      addFlowWire(modeRoot, new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.92, 0.46, -2.4), new THREE.Vector3(3.2, 0.36, -2.4),
        new THREE.Vector3(3.2, 0.36, 0), new THREE.Vector3(3.2, 0.36, 2.1),
        new THREE.Vector3(2.2, 0.36, 2.1), new THREE.Vector3(1.1, 0.48, 2.1)
      ], false, 'catmullrom', 0.08), 0x15803d, { flowList, branch: 'main', dashMat });
      addFlowWire(modeRoot, new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.1, 0.48, 2.1), new THREE.Vector3(-2.4, 0.36, 2.1),
        new THREE.Vector3(-3.6, 0.36, 2.1), new THREE.Vector3(-3.6, 0.52, 1.65),
        new THREE.Vector3(-3.6, 0.64, 1.18)
      ], false, 'catmullrom', 0.08), 0x15803d, { flowList, branch: 'main', dashMat });

      const bat = buildBatteryUnit('3 V');
      bat.group.position.set(-3.6, 0, 0);
      bat.group.add(createContactShadow(2.2, 3.6, 0.22));
      modeRoot.add(bat.group);

      const bulb = buildBulbUnit();
      bulb.group.position.set(0, 0, -2.4);
      modeRoot.add(bulb.group);

      // Bệ 2 cọc tiếp điểm + thanh vật liệu thử nghiệm (click đổi 5 chất liệu!)
      const gapGroup = new THREE.Group();
      gapGroup.position.set(0, 0, 2.1);
      gapGroup.add(createContactShadow(3.5, 1.9, 0.2));
      gapGroup.add(makeWoodBase(2.9, 0.34, 1.35, 0xc28a52));

      const pL = makePost(1.0); pL.position.set(-1.1, 0.34, 0); gapGroup.add(pL);
      const pR = makePost(1.0); pR.position.set(1.1, 0.34, 0); gapGroup.add(pR);

      // Đệm tiếp xúc thép phay nằm trên đỉnh 2 trụ đỡ kim loại
      [-1.1, 1.1].forEach((px) => {
        const pad = new THREE.Mesh(
          new THREE.BoxGeometry(0.32, 0.08, 0.62),
          createToonMat(0x94a3b8)
        );
        pad.position.set(px, 1.38, 0);
        addCreaseLines(pad, 25, INK_COLOR, 0.85);
        gapGroup.add(pad);
      });

      const sampleMat = createToonMat(0xf48fb1);
      const sampleMesh = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.46, 0.88), sampleMat);
      sampleMesh.position.set(0, 1.48, 0);
      addCreaseLines(sampleMesh, 24, INK_COLOR, 0.88);
      gapGroup.add(sampleMesh);

      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 2.0, 1.6),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hit.position.y = 1.0;
      gapGroup.add(hit);
      modeRoot.add(gapGroup);

      rt = { mode, bat, bulb, gapGroup, sampleMesh, sampleMat, flowList, dashMat };
    } else if (mode === 'dual-bulb') {
      const bat = buildBatteryUnit(`${params.voltage} V`);
      bat.group.position.set(-4.0, 0, 0);
      bat.group.add(createContactShadow(2.2, 3.6, 0.22));
      modeRoot.add(bat.group);

      const bulb1 = buildBulbUnit();
      const bulb2 = buildBulbUnit();
      const sw = buildSwitchUnit();
      sw.group.position.set(0, 0, 2.5);

      const seriesWires = new THREE.Group();
      addFlowWire(seriesWires, new THREE.CatmullRomCurve3([
        new THREE.Vector3(-4.0, 0.64, -1.28), new THREE.Vector3(-4.0, 0.36, -2.5),
        new THREE.Vector3(-2.72, 0.46, -2.5)
      ], false, 'catmullrom', 0.08), 0xef4444, { flowList, branch: 'series', dashMat });
      addFlowWire(seriesWires, new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.88, 0.46, -2.5), new THREE.Vector3(0, 0.36, -2.5),
        new THREE.Vector3(0.88, 0.46, -2.5)
      ], false, 'catmullrom', 0.08), 0xf59e0b, { flowList, branch: 'series', dashMat });
      addFlowWire(seriesWires, new THREE.CatmullRomCurve3([
        new THREE.Vector3(2.72, 0.46, -2.5), new THREE.Vector3(4.0, 0.36, -2.5),
        new THREE.Vector3(4.0, 0.36, 0), new THREE.Vector3(4.0, 0.36, 2.5),
        new THREE.Vector3(2.2, 0.36, 2.5), new THREE.Vector3(0.78, 0.48, 2.5)
      ], false, 'catmullrom', 0.08), 0x15803d, { flowList, branch: 'series', dashMat });

      const parallelWires = new THREE.Group();
      // Nút chia trái L = (-2.35, 0.36, -2.5) và nút gộp phải R = (3.65, 0.36, -1.35)
      addFlowWire(parallelWires, new THREE.CatmullRomCurve3([
        new THREE.Vector3(-4.0, 0.64, -1.28), new THREE.Vector3(-4.0, 0.36, -2.5),
        new THREE.Vector3(-2.35, 0.36, -2.5)
      ], false, 'catmullrom', 0.08), 0xef4444, { flowList, branch: 'par-trunk', dashMat });
      addFlowWire(parallelWires, new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.35, 0.36, -2.5), new THREE.Vector3(-1.6, 0.36, -2.5),
        new THREE.Vector3(-0.92, 0.46, -2.5)
      ], false, 'catmullrom', 0.08), 0xef4444, { flowList, branch: 'par-b1', dashMat });
      addFlowWire(parallelWires, new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.35, 0.36, -2.5), new THREE.Vector3(-2.35, 0.36, -1.35),
        new THREE.Vector3(-2.35, 0.36, -0.2), new THREE.Vector3(-1.6, 0.36, -0.2),
        new THREE.Vector3(-0.92, 0.46, -0.2)
      ], false, 'catmullrom', 0.08), 0xef4444, { flowList, branch: 'par-b2', dashMat });
      addFlowWire(parallelWires, new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.92, 0.46, -2.5), new THREE.Vector3(2.5, 0.36, -2.5),
        new THREE.Vector3(3.65, 0.36, -2.5), new THREE.Vector3(3.65, 0.36, -1.35)
      ], false, 'catmullrom', 0.08), 0x15803d, { flowList, branch: 'par-b1', dashMat });
      addFlowWire(parallelWires, new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.92, 0.46, -0.2), new THREE.Vector3(2.5, 0.36, -0.2),
        new THREE.Vector3(3.65, 0.36, -0.2), new THREE.Vector3(3.65, 0.36, -1.35)
      ], false, 'catmullrom', 0.08), 0x0284c7, { flowList, branch: 'par-b2', dashMat });
      addFlowWire(parallelWires, new THREE.CatmullRomCurve3([
        new THREE.Vector3(3.65, 0.36, -1.35), new THREE.Vector3(3.65, 0.36, 1.0),
        new THREE.Vector3(3.65, 0.36, 2.5), new THREE.Vector3(2.2, 0.36, 2.5),
        new THREE.Vector3(0.78, 0.48, 2.5)
      ], false, 'catmullrom', 0.08), 0x15803d, { flowList, branch: 'par-trunk', dashMat });
      addJunctionDot(parallelWires, -2.35, 0.36, -2.5, 0x334155);
      addJunctionDot(parallelWires, 3.65, 0.36, -1.35, 0x334155);

      // Dây về cực âm chung phía trái
      addFlowWire(modeRoot, new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.78, 0.48, 2.5), new THREE.Vector3(-2.5, 0.36, 2.5),
        new THREE.Vector3(-4.0, 0.36, 2.5), new THREE.Vector3(-4.0, 0.52, 1.85),
        new THREE.Vector3(-4.0, 0.64, 1.18)
      ], false, 'catmullrom', 0.08), 0x15803d, { flowList, branch: 'trunk', dashMat });

      modeRoot.add(bulb1.group, bulb2.group, sw.group, seriesWires, parallelWires);
      rt = {
        mode, bat, bulb1, bulb2, sw,
        seriesWires, parallelWires, flowList, dashMat, lastBatVolt: params.voltage
      };
      targetBladeAngle = params.switchClosed ? 0 : 0.68;
      sw.bladePivot.rotation.z = targetBladeAngle;
    } else if (mode === 'cells') {
      const cellsGroup = new THREE.Group();
      cellsGroup.position.set(-2.3, 0, 0.35);
      modeRoot.add(cellsGroup);

      // 3 cấu hình Pin AA 1.5V (single / series / parallel) nối tới 2 nút chung ngoài cùng:
      // Thế giới: (+) (-2.3, 0.44, -2.45)  /  (-) (-2.3, 0.44, +2.65)
      // Cục bộ cellsGroup: (+) (0, 0.44, -2.80)  /  (-) (0, 0.44, +2.30)
      const singleHolder = new THREE.Group();
      const sBat = buildBatteryUnit('1.5 V', { radius: 0.56, length: 2.35, isAA: true });
      addFlowWire(singleHolder, new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.62, -1.33), new THREE.Vector3(0, 0.52, -2.05), new THREE.Vector3(0, 0.44, -2.80)
      ], false, 'catmullrom', 0.08), 0xef4444, { flowList, branch: 'single', dashMat });
      addFlowWire(singleHolder, new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.44, 2.30), new THREE.Vector3(0, 0.52, 1.75), new THREE.Vector3(0, 0.62, 1.18)
      ], false, 'catmullrom', 0.08), 0x15803d, { flowList, branch: 'single', dashMat });
      singleHolder.add(createContactShadow(2.0, 3.3, 0.22), sBat.group);

      const seriesHolder = new THREE.Group();
      const ser1 = buildBatteryUnit('1.5 V', { radius: 0.52, length: 2.1, isAA: true });
      ser1.group.position.set(0, 0, -1.16);
      const ser2 = buildBatteryUnit('1.5 V', { radius: 0.52, length: 2.1, isAA: true });
      ser2.group.position.set(0, 0, 1.16);
      addFlowWire(seriesHolder, new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.58, -2.35), new THREE.Vector3(0, 0.50, -2.58), new THREE.Vector3(0, 0.44, -2.80)
      ], false, 'catmullrom', 0.08), 0xef4444, { flowList, branch: 'series', spacing: 0.45, dashMat });
      addFlowWire(seriesHolder, new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.44, 2.30), new THREE.Vector3(0, 0.56, 2.24), new THREE.Vector3(0, 0.58, 2.18)
      ], false, 'catmullrom', 0.08), 0x15803d, { flowList, branch: 'series', spacing: 0.45, dashMat });
      seriesHolder.add(createContactShadow(2.0, 5.2, 0.22), ser1.group, ser2.group);

      const parallelHolder = new THREE.Group();
      const par1 = buildBatteryUnit('1.5 V', { radius: 0.54, length: 2.35, isAA: true });
      par1.group.position.set(-0.78, 0, 0);
      const par2 = buildBatteryUnit('1.5 V', { radius: 0.54, length: 2.35, isAA: true });
      par2.group.position.set(0.78, 0, 0);
      // 2 nhánh dây tách rời đi từ mỗi pin tới nút (+) và nút (−) — dòng chia đôi qua từng pin!
      addFlowWire(parallelHolder, new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.78, 0.60, -1.32), new THREE.Vector3(-0.78, 0.50, -2.15), new THREE.Vector3(0, 0.44, -2.80)
      ], false, 'catmullrom', 0.08), 0xef4444, { radius: 0.08, flowList, branch: 'parallel', spacing: 0.62, dashMat });
      addFlowWire(parallelHolder, new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.78, 0.60, -1.32), new THREE.Vector3(0.78, 0.50, -2.15), new THREE.Vector3(0, 0.44, -2.80)
      ], false, 'catmullrom', 0.08), 0xef4444, { radius: 0.08, flowList, branch: 'parallel', spacing: 0.62, dashMat });
      addFlowWire(parallelHolder, new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.44, 2.30), new THREE.Vector3(-0.78, 0.50, 1.85), new THREE.Vector3(-0.78, 0.60, 1.18)
      ], false, 'catmullrom', 0.08), 0x15803d, { radius: 0.08, flowList, branch: 'parallel', spacing: 0.62, dashMat });
      addFlowWire(parallelHolder, new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.44, 2.30), new THREE.Vector3(0.78, 0.50, 1.85), new THREE.Vector3(0.78, 0.60, 1.18)
      ], false, 'catmullrom', 0.08), 0x15803d, { radius: 0.08, flowList, branch: 'parallel', spacing: 0.62, dashMat });
      addJunctionDot(parallelHolder, 0, 0.44, -2.80, 0x334155);
      addJunctionDot(parallelHolder, 0, 0.44, 2.30, 0x334155);
      parallelHolder.add(createContactShadow(3.6, 3.6, 0.22), par1.group, par2.group);

      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 1.6, 4.6),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hit.position.y = 0.7;
      cellsGroup.add(singleHolder, seriesHolder, parallelHolder, hit);

      const bulb = buildBulbUnit();
      bulb.group.position.set(2.4, 0, -1.25);
      bulb.group.rotation.y = Math.PI / 2;
      modeRoot.add(bulb.group);

      addFlowWire(modeRoot, new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.3, 0.44, -2.45), new THREE.Vector3(0, 0.36, -2.45),
        new THREE.Vector3(2.4, 0.36, -2.45), new THREE.Vector3(2.4, 0.48, -2.17)
      ], false, 'catmullrom', 0.08), 0xef4444, { flowList, branch: 'main', dashMat });
      addFlowWire(modeRoot, new THREE.CatmullRomCurve3([
        new THREE.Vector3(2.4, 0.48, -0.33), new THREE.Vector3(2.4, 0.36, 1.3),
        new THREE.Vector3(2.4, 0.36, 2.65), new THREE.Vector3(0, 0.36, 2.65),
        new THREE.Vector3(-2.3, 0.44, 2.65)
      ], false, 'catmullrom', 0.08), 0x15803d, { flowList, branch: 'main', dashMat });

      rt = { mode, cellsGroup, singleHolder, seriesHolder, parallelHolder, bulb, flowList, dashMat };
    } else if (mode === 'ac-dc') {
      // MÔ HÌNH AC & DC: Máy phát nam châm thanh xoay NGANG + tay quay chữ L phía trên (giống Electronics 101 VD 6)
      const sourceGroup = new THREE.Group();
      sourceGroup.position.set(-3.3, 0, 0.6);
      sourceGroup.add(createContactShadow(3.0, 2.8, 0.22));

      // Bộ máy phát xoay chiều AC
      const acGenGroup = new THREE.Group();
      const genBase = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.30, 1.75), createToonMat(0x334155));
      genBase.position.y = 0.15;
      addCreaseLines(genBase);
      acGenGroup.add(genBase);

      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.28, 16), createToonMat(0x475569));
      pedestal.position.set(0, 0.44, 0);
      addInkOutline(pedestal, 1.08);
      acGenGroup.add(pedestal);

      [-0.88, 0.88].forEach((ox) => {
        const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.44, 22), createToonMat(0xd97706));
        coil.rotation.z = Math.PI / 2;
        coil.position.set(ox, 0.88, 0);
        addInkOutline(coil, 1.07);
        acGenGroup.add(coil);

        [-0.22, 0.22].forEach((df) => {
          const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.06, 22), createToonMat(0x1e293b));
          flange.rotation.z = Math.PI / 2;
          flange.position.set(ox + df, 0.88, 0);
          addInkOutline(flange, 1.06);
          acGenGroup.add(flange);
        });

        const core = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.16, 16), createToonMat(0x64748b));
        core.rotation.z = Math.PI / 2;
        core.position.set(ox + (ox < 0 ? 0.30 : -0.30), 0.88, 0);
        addInkOutline(core, 1.07);
        acGenGroup.add(core);
      });

      const rotorGroup = new THREE.Group();
      rotorGroup.position.set(0, 0.88, 0);
      const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.15, 14), createToonMat(0x475569));
      spindle.position.set(0, 0.22, 0);
      addInkOutline(spindle, 1.08);
      // Thanh nam châm nằm ngang theo trục X (Bắc Đỏ +X, Nam Xanh -X) xoay quanh trục đứng Y
      const rNorth = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.38, 0.34), createToonMat(0xef4444));
      rNorth.position.set(0.215, 0, 0); addCreaseLines(rNorth);
      const rSouth = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.38, 0.34), createToonMat(0x2563eb));
      rSouth.position.set(-0.215, 0, 0); addCreaseLines(rSouth);
      // Tay quay chữ L gắn đỉnh trục
      const crankArm = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.09, 0.11), createToonMat(0x1e293b));
      crankArm.position.set(0.28, 0.78, 0); addCreaseLines(crankArm);
      const crankGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.42, 14), createToonMat(0xd97706));
      crankGrip.position.set(0.56, 1.00, 0); addInkOutline(crankGrip, 1.08);
      rotorGroup.add(spindle, rNorth, rSouth, crankArm, crankGrip);
      acGenGroup.add(rotorGroup);

      // Pin DC 3V (hiện khi chọn sourceType === 'dc')
      const dcBat = buildBatteryUnit('3 V DC', { radius: 0.56, length: 2.2, isAA: true });
      dcBat.group.position.set(0, 0, 0);

      const srcHit = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 2.2, 2.2),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      srcHit.position.y = 1.0;
      sourceGroup.add(acGenGroup, dcBat.group, srcHit);
      modeRoot.add(sourceGroup);

      // Điện trở hạn dòng 220 Ω
      const res = buildResistorUnit(false);
      res.group.position.set(-0.2, 0, -1.55);
      res.group.rotation.y = Math.PI / 2;
      res.group.scale.setScalar(0.85);
      modeRoot.add(res.group);

      // Cụm 2 LED Đỏ / Xanh lá mắc song song ngược chiều trên đế gỗ
      const ledBoard = new THREE.Group();
      ledBoard.position.set(2.9, 0, 0.2);
      ledBoard.add(createContactShadow(2.8, 2.8, 0.2));
      ledBoard.add(makeWoodBase(2.4, 0.32, 2.2, 0xb87f47));

      const makeLed = (colorHex, ox) => {
        const g = new THREE.Group();
        g.position.set(ox, 0.32, 0);
        const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.72, 10), createToonMat(0x94a3b8));
        leg1.position.set(-0.14, 0.36, 0);
        const leg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.72, 10), createToonMat(0x94a3b8));
        leg2.position.set(0.14, 0.36, 0);
        const mat = createToonMat(colorHex, { emissive: colorHex, emissiveIntensity: 0.1, transparent: true, opacity: 0.85 });
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.42, 0.95, 22), mat);
        body.position.y = 1.15;
        addInkOutline(body, 1.07);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.4, 22, 16), mat);
        dome.position.y = 1.62;
        addInkOutline(dome, 1.07);
        const halo = createGlowHalo(colorHex === 0xef4444 ? '#ff4d4d' : '#22c55e', 3.0);
        halo.position.set(0, 1.48, 0);
        g.add(leg1, leg2, body, dome, halo);
        return { group: g, mat, halo };
      };
      const redLed = makeLed(0xef4444, -0.58);
      const greenLed = makeLed(0x22c55e, 0.58);
      ledBoard.add(redLed.group, greenLed.group);
      modeRoot.add(ledBoard);

      // Màn hình Dao động ký 3D đứng phía sau vẽ sóng sin trực tiếp
      const scopeCanvas = document.createElement('canvas');
      scopeCanvas.width = 512;
      scopeCanvas.height = 256;
      const scopeCtx = scopeCanvas.getContext('2d');
      const scopeTex = new THREE.CanvasTexture(scopeCanvas);
      scopeTex.colorSpace = THREE.SRGBColorSpace;

      const scopeGroup = new THREE.Group();
      scopeGroup.position.set(0.15, 0, -3.55);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(5.05, 2.65, 0.24), createToonMat(0x1e293b));
      frame.position.y = 2.05;
      addCreaseLines(frame, 24, 0x38bdf8, 0.55);
      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(4.72, 2.34),
        new THREE.MeshBasicMaterial({ map: scopeTex })
      );
      screen.position.set(0, 2.05, 0.13);
      [-1.85, 1.85].forEach(lx => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.18), createToonMat(0x1e293b));
        leg.position.set(lx, 0.36, 0);
        scopeGroup.add(leg);
      });
      scopeGroup.add(frame, screen);
      modeRoot.add(scopeGroup);

      // Dây dẫn mạch AC/DC khớp chính xác tới chân điện trở 220Ω và bo LED
      addFlowWire(modeRoot, new THREE.CatmullRomCurve3([
        new THREE.Vector3(-3.3, 0.56, -0.45), new THREE.Vector3(-3.3, 0.36, -1.55),
        new THREE.Vector3(-1.9, 0.36, -1.55), new THREE.Vector3(-1.09, 0.62, -1.55)
      ], false, 'catmullrom', 0.08), 0xef4444, { flowList, branch: 'main', dashMat });
      addFlowWire(modeRoot, new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.69, 0.62, -1.55), new THREE.Vector3(1.8, 0.36, -1.55),
        new THREE.Vector3(2.9, 0.36, -1.55), new THREE.Vector3(2.9, 0.36, -0.82)
      ], false, 'catmullrom', 0.08), 0xf59e0b, { flowList, branch: 'main', dashMat });
      addFlowWire(modeRoot, new THREE.CatmullRomCurve3([
        new THREE.Vector3(2.9, 0.36, 1.25), new THREE.Vector3(2.9, 0.36, 1.95),
        new THREE.Vector3(0, 0.36, 1.95), new THREE.Vector3(-3.3, 0.36, 1.95),
        new THREE.Vector3(-3.3, 0.56, 1.45)
      ], false, 'catmullrom', 0.08), 0x1e293b, { flowList, branch: 'main', dashMat });

      scopeSamples.length = 0;
      lastSourceType = null;
      lastAcFreq = null;
      rt = {
        mode, sourceGroup, acGenGroup, dcBat, rotorGroup,
        redLed, greenLed, scopeGroup, scopeCtx, scopeCanvas, scopeTex,
        flowList, dashMat
      };
    }
  }

  function drawScopeTexture(uNow, isAC) {
    if (!rt.scopeCtx) return;
    const ctx = rt.scopeCtx;
    const W = rt.scopeCanvas.width;
    const H = rt.scopeCanvas.height;
    ctx.fillStyle = '#0f1f1c';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(94, 234, 212, 0.14)';
    ctx.lineWidth = 1;
    for (let x = 32; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 32; y < H; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // Trục 0V
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.42)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(46, H / 2); ctx.lineTo(W - 14, H / 2); ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('+3 V', 4, 34);
    ctx.fillText('0', 22, H / 2 + 6);
    ctx.fillText('−3 V', 4, H - 18);

    // Đường sóng điện áp thời gian thực
    const plotW = W - 66;
    ctx.strokeStyle = isAC ? '#4ade80' : '#facc15';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i < scopeSamples.length; i++) {
      const px = 48 + (i / Math.max(1, 119)) * plotW;
      const py = H / 2 - (scopeSamples[i] / 3.4) * (H / 2 - 26);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 17px monospace';
    ctx.fillText(isAC ? `AC · ${params.acFreq} Hz · u = ${uNow >= 0 ? '+' : ''}${uNow.toFixed(2)} V` : 'DC · Pin 3.0 V (một chiều)', 130, 26);
    rt.scopeTex.needsUpdate = true;
  }

  /* ==========================================================================
     Tính toán vật lý & cập nhật hình ảnh
     ========================================================================== */
  function updatePhysics() {
    if (builtMode !== params.mode) buildModeScene(params.mode);

    if (params.mode === 'ohm') {
      const R = Math.max(0.5, params.resistance);
      const Rb = Math.max(0.5, params.bulbResistance);
      const r = Math.max(0, Number(params.internalR) || 0);
      const isPar = params.topology === 'parallel';

      const Rext = isPar ? (R * Rb) / (R + Rb) : R + Rb;
      const Rtotal = Rext + r;
      const I = params.switchClosed ? params.voltage / Rtotal : 0;
      const Uinternal = I * r;
      const Uout = params.switchClosed ? params.voltage - Uinternal : params.voltage;
      const Ibulb = params.switchClosed ? (isPar ? Uout / Rb : I) : 0;
      const Ires = params.switchClosed ? (isPar ? Uout / R : I) : 0;
      const Ubulb = params.switchClosed ? (isPar ? Uout : I * Rb) : 0;
      const Ures = params.switchClosed ? (isPar ? Uout : I * R) : 0;
      const Pbulb = Ibulb * Ibulb * Rb;
      const glowFactor = Math.min(1, Pbulb / 24);

      rt.parallelGroup.visible = isPar;
      rt.res.syncBands(R);
      if (rt.lastBatVolt !== params.voltage) {
        rt.lastBatVolt = params.voltage;
        rt.bat.labelMat.map?.dispose();
        rt.bat.labelMat.map = createBatteryLabelTexture(`${params.voltage} V`);
        rt.bat.labelMat.needsUpdate = true;
      }
      targetBladeAngle = params.switchClosed ? 0 : 0.68;
      rt.bulb.setGlow(params.switchClosed ? glowFactor : 0);
      bulbPointLight.intensity = params.switchClosed ? glowFactor * 4.5 : 0;
      bulbPointLight.position.set(0, 2.2, -2.9);

      rt.dashMat.color.setHex(params.showConventional ? 0xfde047 : 0x38bdf8);

      circuitState = {
        mode: 'ohm',
        I: I.toFixed(2), Ibulb: Ibulb.toFixed(2), Ires: Ires.toFixed(2),
        Rtotal: Rtotal.toFixed(2), Rext: Rext.toFixed(2), Uout: Uout.toFixed(2), Uinternal: Uinternal.toFixed(2),
        Pbulb: Pbulb.toFixed(2), Ubulb: Ubulb.toFixed(2), Ures: Ures.toFixed(2),
        brightness: Math.round(glowFactor * 100), topology: params.topology,
        internalR: r.toFixed(1),
        status: params.switchClosed ? `${isPar ? 'Mạch song song' : 'Mạch nối tiếp'} (Đang dẫn điện)` : 'Mạch hở (Công tắc ngắt)'
      };
    } else if (params.mode === 'conductor') {
      const matInfo = MATERIAL_MAP[params.material] || MATERIAL_MAP.rubber;
      const V = 3.0;
      const Rb = 10.0;
      const isIns = !Number.isFinite(matInfo.R);
      const Iamp = isIns ? 0 : V / (Rb + matInfo.R);
      const ImA = Math.round(Iamp * 1000);
      const Pbulb = Iamp * Iamp * Rb;
      const glow = isIns ? 0 : Math.min(1, Pbulb / 0.9);

      rt.sampleMat.color.setHex(matInfo.color);
      const sy = isIns && params.material === 'rubber' ? 1.15 : 0.72;
      rt.sampleMesh.scale.set(1, sy, params.material === 'graphite' ? 0.35 : 0.95);
      rt.sampleMesh.position.y = 1.42 + (0.46 * sy) / 2;
      rt.bulb.setGlow(glow);
      bulbPointLight.intensity = glow * 3.5;
      bulbPointLight.position.set(0, 2.2, -2.4);

      circuitState = {
        mode: 'conductor',
        material: matInfo.key,
        materialLabel: matInfo.label,
        materialDesc: matInfo.desc,
        materialR: isIns ? '∞ Ω (Cách điện)' : `${matInfo.R} Ω`,
        isInsulator: isIns,
        I: Iamp.toFixed(2),
        ImA,
        Pbulb: Pbulb.toFixed(2),
        brightness: Math.round(glow * 100),
        Ubulb: (Iamp * Rb).toFixed(2),
        status: isIns ? `${matInfo.label} (Cách điện) • 0 mA` : `${matInfo.label} (Dẫn điện) • ${ImA} mA`
      };
    } else if (params.mode === 'dual-bulb') {
      const V = Number(params.voltage) || 12;
      const Rb = 6;
      const isPar = params.topology === 'parallel';
      const removed = Boolean(params.bulb1Removed);
      const closed = Boolean(params.switchClosed);

      rt.seriesWires.visible = !isPar;
      rt.parallelWires.visible = isPar;
      if (isPar) {
        rt.bulb1.group.position.set(0, 0, -2.5);
        rt.bulb2.group.position.set(0, 0, -0.2);
      } else {
        rt.bulb1.group.position.set(-1.8, 0, -2.5);
        rt.bulb2.group.position.set(1.8, 0, -2.5);
      }
      if (rt.lastBatVolt !== V) {
        rt.lastBatVolt = V;
        rt.bat.labelMat.map?.dispose();
        rt.bat.labelMat.map = createBatteryLabelTexture(`${V} V`);
        rt.bat.labelMat.needsUpdate = true;
      }
      rt.bulb1.glassGroup.position.y = removed ? 0.65 : 0;
      targetBladeAngle = closed ? 0 : 0.68;

      let I1 = 0, I2 = 0, Itot = 0;
      if (closed) {
        if (isPar) {
          I1 = removed ? 0 : V / Rb;
          I2 = V / Rb;
          Itot = I1 + I2;
        } else {
          if (!removed) {
            Itot = V / (Rb * 2);
            I1 = Itot; I2 = Itot;
          }
        }
      }
      const g1 = Math.min(1, (I1 * I1 * Rb) / 24);
      const g2 = Math.min(1, (I2 * I2 * Rb) / 24);
      rt.bulb1.setGlow(g1);
      rt.bulb2.setGlow(g2);
      bulbPointLight.intensity = Math.max(g1, g2) * 3.8;

      circuitState = {
        mode: 'dual-bulb',
        I: Itot.toFixed(2),
        Ibulb: I1.toFixed(2),
        Ibulb2: I2.toFixed(2),
        Rtotal: isPar ? (removed ? '6.00' : '3.00') : (removed ? '∞' : '12.00'),
        Pbulb: (I1 * I1 * Rb).toFixed(2),
        Pbulb2: (I2 * I2 * Rb).toFixed(2),
        brightness: Math.round(g1 * 100),
        brightness2: Math.round(g2 * 100),
        bulb1Removed: removed,
        topology: params.topology,
        status: !closed
          ? 'Mạch hở (Công tắc ngắt)'
          : removed
            ? (isPar ? 'Song song: Đèn 1 tháo, Đèn 2 VẪN SÁNG!' : 'Nối tiếp: Đèn 1 tháo, CẢ 2 TẮT!')
            : (isPar ? `Mạch 2 đèn song song • I = ${Itot.toFixed(2)} A` : `Mạch 2 đèn nối tiếp • I = ${Itot.toFixed(2)} A`)
      };
    } else if (params.mode === 'cells') {
      const cfg = params.cellConfig || 'parallel';
      rt.singleHolder.visible = cfg === 'single';
      rt.seriesHolder.visible = cfg === 'series';
      rt.parallelHolder.visible = cfg === 'parallel';

      const Rb = 10;
      const capMah = 2000;
      const U = params.switchClosed ? (cfg === 'series' ? 3.0 : 1.5) : 0;
      const Iamp = U / Rb;
      const ImA = Math.round(Iamp * 1000);
      const cellMa = cfg === 'parallel' ? ImA / 2 : ImA;
      const hours = cellMa > 0 ? capMah / cellMa : Infinity;
      const Pbulb = Iamp * Iamp * Rb;
      const glow = Math.min(1, Pbulb / 0.9);

      rt.bulb.setGlow(glow);
      bulbPointLight.intensity = glow * 3.8;
      bulbPointLight.position.set(2.4, 2.2, -1.25);

      circuitState = {
        mode: 'cells',
        cellConfig: cfg,
        voltageEff: U.toFixed(1),
        I: Iamp.toFixed(2),
        ImA,
        cellMa: Math.round(cellMa),
        hours: Number.isFinite(hours) ? hours.toFixed(1) : '∞',
        Pbulb: Pbulb.toFixed(2),
        brightness: Math.round(glow * 100),
        status: !params.switchClosed
          ? 'Đã tắt nguồn pin'
          : cfg === 'series'
            ? `2 Pin nối tiếp: 3.0 V · sáng mạnh (~${hours.toFixed(1)}h)`
            : cfg === 'parallel'
              ? `2 Pin song song: 1.5 V · lâu gấp đôi (~${hours.toFixed(1)}h)`
              : `1 Pin AA: 1.5 V · ${ImA} mA (~${hours.toFixed(1)}h)`
      };
    } else if (params.mode === 'ac-dc') {
      const isAC = params.sourceType !== 'dc';
      rt.acGenGroup.visible = isAC;
      rt.dcBat.group.visible = !isAC;
      const curType = isAC ? 'ac' : 'dc';
      if (lastSourceType !== curType || (isAC && lastAcFreq !== params.acFreq)) {
        lastSourceType = curType;
        lastAcFreq = params.acFreq;
        scopeSamples.length = 0;
        if (!isAC) {
          for (let i = 0; i < 120; i++) scopeSamples.push(3.0);
        }
        drawScopeTexture(isAC ? 0 : 3.0, isAC);
        lastScopeDraw = 0;
      }
      circuitState = {
        mode: 'ac-dc',
        sourceType: curType,
        acFreq: params.acFreq,
        uInst: isAC ? '0.00' : '3.00',
        activeLed: isAC ? 'Luân phiên Đỏ / Xanh' : 'LED Đỏ (DC)',
        I: '0.01',
        status: isAC ? `Dòng xoay chiều AC (${params.acFreq} Hz) — 2 LED nhấp nháy luân phiên` : 'Dòng một chiều DC (3.0 V) — chỉ LED Đỏ sáng cố định'
      };
    }

    if (onTelemetry) onTelemetry({ ...circuitState });
  }

  // Hover tooltip + click trực tiếp trong không gian 3D
  const inspector = attachPartInspector({
    container,
    domElement: renderer.domElement,
    camera,
    getParts: () => {
      if (params.mode === 'ohm' && rt.sw) {
        return [
          {
            object: rt.sw.group, ringPos: [0, 2.5], ringScale: 1.05,
            title: () => `CÔNG TẮC K · ${params.switchClosed ? 'ĐANG ĐÓNG' : 'ĐANG NGẮT'}`,
            desc: 'Tạo khe hở để đóng hoặc ngắt dòng điện trong toàn mạch.',
            actionHint: () => params.switchClosed ? '👆 Click trực tiếp để NGẮT công tắc' : '👆 Click trực tiếp để ĐÓNG công tắc',
            onClick: () => { params.switchClosed = !params.switchClosed; updatePhysics(); notifyParamsChanged(container, params); }
          },
          {
            object: rt.bat.group, ringPos: [-3.9, 0], ringScale: 1.18,
            title: () => `PIN NGUỒN · ${params.voltage} V`,
            desc: 'Cung cấp suất điện động đẩy hạt điện tích chuyển động.',
            actionHint: '👆 Click để đổi nhanh điện áp (6 → 12 → 18 → 24 V)',
            onClick: () => {
              const idx = VOLT_STEPS.findIndex(v => v >= params.voltage - 0.1);
              params.voltage = VOLT_STEPS[(idx + 1) % VOLT_STEPS.length];
              updatePhysics(); notifyParamsChanged(container, params);
            }
          },
          {
            object: rt.res.group, ringPos: [3.9, 0], ringScale: 1.12,
            title: () => `BIẾN TRỞ · ${params.resistance} Ω`,
            desc: 'Cản trở dòng điện — R càng lớn thì dòng I càng nhỏ.',
            actionHint: '👆 Click để đổi nhanh điện trở (4 → 8 → 16 → 32 Ω)',
            onClick: () => {
              const idx = RES_STEPS.findIndex(v => v >= params.resistance);
              params.resistance = RES_STEPS[(idx + 1) % RES_STEPS.length];
              updatePhysics(); notifyParamsChanged(container, params);
            }
          },
          {
            object: rt.bulb.group, ringPos: [0, -2.9], ringScale: 1.08,
            title: () => `BÓNG ĐÈN (${params.bulbResistance} Ω)`,
            desc: () => `Chuyển điện năng thành ánh sáng P = I²·R_đèn (${circuitState.Pbulb} W · ${circuitState.brightness}%).`
          }
        ];
      }
      if (params.mode === 'conductor' && rt.gapGroup) {
        const mInfo = MATERIAL_MAP[params.material] || MATERIAL_MAP.rubber;
        return [
          {
            object: rt.gapGroup, ringPos: [0, 2.1], ringScale: 1.25,
            title: () => `MẪU VẬT: ${mInfo.short}`,
            desc: () => mInfo.desc,
            actionHint: '👆 Click trực tiếp để đổi mẫu vật liệu thử nghiệm',
            onClick: () => {
              const i = MATERIAL_LIST.findIndex(x => x.key === params.material);
              params.material = MATERIAL_LIST[(i + 1) % MATERIAL_LIST.length].key;
              updatePhysics(); notifyParamsChanged(container, params);
            }
          },
          {
            object: rt.bulb.group, ringPos: [0, -2.4], ringScale: 1.08,
            title: 'BÓNG ĐÈN THỬ NGHIỆM',
            desc: 'Đèn sáng khi mẫu vật dẫn điện; đèn tắt khi mẫu vật cách điện.'
          }
        ];
      }
      if (params.mode === 'dual-bulb' && rt.bulb1) {
        return [
          {
            object: rt.bulb1.group,
            title: () => params.bulb1Removed ? 'ĐÈN 1 · ĐÃ THÁO' : 'ĐÈN 1 (BẤM ĐỂ THÁO/LẮP)',
            desc: 'So sánh mạch nối tiếp & song song khi 1 bóng bị hỏng.',
            actionHint: () => params.bulb1Removed ? '👆 Click để lắp lại Đèn 1' : '👆 Click để tháo Đèn 1',
            onClick: () => { params.bulb1Removed = !params.bulb1Removed; updatePhysics(); notifyParamsChanged(container, params); }
          },
          {
            object: rt.sw.group, ringPos: [0, 2.5], ringScale: 1.05,
            title: () => `CÔNG TẮC K · ${params.switchClosed ? 'ĐÓNG' : 'NGẮT'}`,
            desc: 'Đóng/ngắt nguồn cho cả 2 bóng đèn.',
            actionHint: '👆 Click để đóng/ngắt công tắc K',
            onClick: () => { params.switchClosed = !params.switchClosed; updatePhysics(); notifyParamsChanged(container, params); }
          }
        ];
      }
      if (params.mode === 'cells' && rt.cellsGroup) {
        return [
          {
            object: rt.cellsGroup, ringPos: [-2.3, 0.35], ringScale: 1.35,
            title: () => params.cellConfig === 'series' ? '2 PIN NỐI TIẾP (3.0 V)' : params.cellConfig === 'parallel' ? '2 PIN SONG SONG (1.5 V)' : '1 PIN AA (1.5 V)',
            desc: 'Nối tiếp cộng điện áp (đèn sáng hơn, nhanh hết pin); song song chia dòng (chạy lâu gấp đôi).',
            actionHint: '👆 Click cụm pin để xoay vòng: 1 Pin → Nối tiếp → Song song',
            onClick: () => {
              const i = CELL_ORDER.indexOf(params.cellConfig);
              params.cellConfig = CELL_ORDER[(i + 1) % CELL_ORDER.length];
              updatePhysics(); notifyParamsChanged(container, params);
            }
          }
        ];
      }
      if (params.mode === 'ac-dc' && rt.sourceGroup) {
        return [
          {
            object: rt.sourceGroup, ringPos: [-3.3, 0.6], ringScale: 1.25,
            title: () => params.sourceType === 'dc' ? 'PIN MỘT CHIỀU (DC 3 V)' : 'MÁY PHÁT XOAY CHIỀU (AC)',
            desc: 'AC đổi chiều liên tục theo sóng sin (2 LED nhấp nháy luân phiên); DC chỉ đi 1 chiều.',
            actionHint: '👆 Click trực tiếp để chuyển nhanh AC ↔ DC',
            onClick: () => {
              params.sourceType = params.sourceType === 'dc' ? 'ac' : 'dc';
              updatePhysics(); notifyParamsChanged(container, params);
            }
          },
          {
            object: rt.scopeGroup,
            title: 'DAO ĐỘNG KÝ 3D',
            desc: 'Hiển thị trực tiếp đồ thị điện áp u(t) theo thời gian thực (sóng sin AC hoặc đường thẳng DC).'
          }
        ];
      }
      return [];
    },
    onHoverChange: (part) => {
      if (!part || !part.ringPos) { hoverRing.visible = false; return; }
      hoverRing.visible = true;
      hoverRing.position.set(part.ringPos[0], 0.03, part.ringPos[1]);
      hoverRing.scale.setScalar(part.ringScale || 1);
    }
  });

  // Thanh góc nhìn nhanh & đồng bộ theme bàn kỹ thuật
  const callouts = createCalloutLayer(container);
  let labelsVisible = true;
  let isTopView = false;

  function orbitHorizontal(angleRad) {
    const off = camera.position.clone().sub(controls.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), angleRad);
    camera.position.copy(controls.target).add(off);
    controls.update();
  }
  function zoomFactor(mul) {
    const off = camera.position.clone().sub(controls.target);
    off.setLength(Math.max(6, Math.min(30, off.length() * mul)));
    camera.position.copy(controls.target).add(off);
    controls.update();
  }
  const viewbar = createViewbar(container, {
    onTurnLeft: () => { isTopView = false; viewbar.setTopActive(false); orbitHorizontal(Math.PI / 6); },
    onTurnRight: () => { isTopView = false; viewbar.setTopActive(false); orbitHorizontal(-Math.PI / 6); },
    onZoomIn: () => zoomFactor(0.84),
    onZoomOut: () => zoomFactor(1.18),
    onReset: () => { isTopView = false; viewbar.setTopActive(false); camera.position.copy(DEFAULT_CAM); controls.target.set(0, 0.45, 0); controls.update(); },
    onToggleTop: () => { isTopView = !isTopView; viewbar.setTopActive(isTopView); camera.position.copy(isTopView ? TOP_CAM : DEFAULT_CAM); controls.target.set(0, 0.45, 0); controls.update(); },
    onToggleLabels: () => { labelsVisible = !labelsVisible; callouts.setVisible(labelsVisible); viewbar.setLabelsActive(labelsVisible); },
    onToggleBench: () => syncBenchHud(!isDarkBench)
  });

  function syncBenchHud(dark) {
    isDarkBench = Boolean(dark);
    bench.setDark(isDarkBench);
    canvasWrap?.classList.toggle('is-light-bench', !isDarkBench);
    viewbar.setDark(isDarkBench);
  }
  syncBenchHud(isDarkBench);
  const onPageTheme = (e) => syncBenchHud(e?.detail === 'dark');
  window.addEventListener('physicssim:theme', onPageTheme);

  updatePhysics();

  function stepAnimation(dt) {
    simTime += dt;
    if (rt.mode === 'ohm' && rt.sw) {
      rt.sw.bladePivot.rotation.z += (targetBladeAngle - rt.sw.bladePivot.rotation.z) * Math.min(1, dt * 16);
      const I = Number(circuitState.I) || 0;
      const dir = params.showConventional ? 1 : -1;
      const spd = params.switchClosed && I > 0.001 ? Math.min(4.2, 0.7 + I * 1.1) : 0;
      const isPar = params.topology === 'parallel';
      stepFlow(rt.flowList, dt, (seg) => {
        if (seg.branch === 'par-shunt') return isPar ? dir * spd * 0.65 : 0;
        return dir * spd;
      });
    } else if (rt.mode === 'conductor') {
      const spd = circuitState.isInsulator ? 0 : Math.min(3.6, (circuitState.ImA || 0) * 0.011);
      stepFlow(rt.flowList, dt, () => spd);
    } else if (rt.mode === 'dual-bulb' && rt.sw) {
      rt.sw.bladePivot.rotation.z += (targetBladeAngle - rt.sw.bladePivot.rotation.z) * Math.min(1, dt * 16);
      const closed = Boolean(params.switchClosed);
      const removed = Boolean(params.bulb1Removed);
      const isPar = params.topology === 'parallel';
      const I = Number(circuitState.I) || 0;
      const vMain = closed && I > 0.01 ? Math.min(4.2, 0.7 + I * 0.85) : 0;
      stepFlow(rt.flowList, dt, (seg) => {
        if (!closed) return 0;
        if (isPar) {
          if (seg.branch === 'series') return 0;
          if (seg.branch === 'par-b1') return removed ? 0 : vMain * 0.55;
          if (seg.branch === 'par-b2') return removed ? vMain : vMain * 0.55;
          return vMain;
        } else {
          if (seg.branch.startsWith('par-')) return 0;
          return removed ? 0 : vMain;
        }
      });
    } else if (rt.mode === 'cells') {
      const cfg = params.cellConfig || 'parallel';
      const vMain = params.switchClosed ? Math.min(3.4, (circuitState.ImA || 0) * 0.011) : 0;
      stepFlow(rt.flowList, dt, (seg) => {
        if (!params.switchClosed) return 0;
        if (seg.branch === 'main') return vMain;
        if (seg.branch === 'single') return cfg === 'single' ? vMain : 0;
        if (seg.branch === 'series') return cfg === 'series' ? vMain : 0;
        if (seg.branch === 'parallel') return cfg === 'parallel' ? vMain * 0.5 : 0;
        return 0;
      });
    } else if (rt.mode === 'ac-dc') {
      const isAC = params.sourceType !== 'dc';
      const uNow = isAC ? 3.0 * Math.sin(2 * Math.PI * params.acFreq * simTime) : 3.0;
      // Quay thanh nam châm và tay quay nằm NGANG quanh trục đứng Y
      if (isAC) rt.rotorGroup.rotation.y = 2 * Math.PI * params.acFreq * simTime;

      const rOn = uNow > 0.3 ? Math.min(1, uNow / 3.0) : 0;
      const gOn = isAC && uNow < -0.3 ? Math.min(1, -uNow / 3.0) : 0;
      rt.redLed.mat.emissiveIntensity = 0.08 + rOn * 1.4;
      rt.redLed.halo.material.opacity = rOn * 0.85;
      rt.greenLed.mat.emissiveIntensity = 0.08 + gOn * 1.4;
      rt.greenLed.halo.material.opacity = gOn * 0.85;

      const vSpd = isAC ? 3.2 * Math.sin(2 * Math.PI * params.acFreq * simTime) : 2.6;
      rt.dashMat.color.setHex(isAC ? (uNow > 0.2 ? 0xf87171 : uNow < -0.2 ? 0x4ade80 : 0xfacc15) : 0xfacc15);
      stepFlow(rt.flowList, dt, () => vSpd);

      const nowMs = performance.now();
      if (nowMs - lastScopeDraw > 40) {
        lastScopeDraw = nowMs;
        scopeSamples.push(uNow);
        if (scopeSamples.length > 120) scopeSamples.shift();
        drawScopeTexture(uNow, isAC);
        circuitState.uInst = uNow.toFixed(2);
        circuitState.activeLed = rOn > 0.2 ? 'LED Đỏ (+)' : gOn > 0.2 ? 'LED Xanh (−)' : 'Chuyển pha 0 V';
        if (onTelemetry) onTelemetry({ ...circuitState });
      }
    }
  }

  function updateTags(cw, ch) {
    if (rt.mode === 'ohm') {
      callouts.update(camera, cw, ch, [
        { id: 'bat', label: `PIN ${params.voltage} V`, pos: new THREE.Vector3(-3.9, 1.85, 0) },
        { id: 'bulb', label: `BÓNG ĐÈN (${params.bulbResistance} Ω)`, pos: new THREE.Vector3(0, 2.55, -2.9) },
        { id: 'res', label: `BIẾN TRỞ ${params.resistance} Ω`, pos: new THREE.Vector3(3.9, 1.85, 0), variant: 'accent' },
        { id: 'sw', label: `CÔNG TẮC K · ${params.switchClosed ? 'ĐÓNG' : 'NGẮT'}`, pos: new THREE.Vector3(0, 1.25, 2.5) },
        { id: 'cur', label: params.switchClosed ? `${circuitState.I} A` : 'Mạch hở · 0 A', pos: new THREE.Vector3(2.2, 0.9, -2.9), variant: 'readout' }
      ]);
    } else if (rt.mode === 'conductor') {
      const mInfo = MATERIAL_MAP[params.material] || MATERIAL_MAP.rubber;
      callouts.update(camera, cw, ch, [
        { id: 'bat', label: 'PIN 3 V', pos: new THREE.Vector3(-3.6, 1.8, 0) },
        { id: 'bulb', label: 'BÓNG ĐÈN', pos: new THREE.Vector3(0, 2.55, -2.4) },
        { id: 'mat', label: mInfo.short, pos: new THREE.Vector3(0, 2.05, 2.1), variant: 'accent' },
        { id: 'cur', label: circuitState.isInsulator ? '0 mA (Cách điện)' : `${circuitState.ImA} mA`, pos: new THREE.Vector3(2.15, 1.75, 2.1), variant: 'readout' }
      ]);
    } else if (rt.mode === 'dual-bulb') {
      const isPar = params.topology === 'parallel';
      callouts.update(camera, cw, ch, [
        { id: 'bat', label: `PIN ${params.voltage} V`, pos: new THREE.Vector3(-4.0, 1.85, 0) },
        { id: 'b1', label: params.bulb1Removed ? 'ĐÈN 1 (ĐÃ THÁO)' : `ĐÈN 1 · ${circuitState.brightness}%`, pos: new THREE.Vector3(isPar ? 0 : -1.8, 2.55, -2.5), variant: params.bulb1Removed ? 'accent' : undefined },
        { id: 'b2', label: `ĐÈN 2 · ${circuitState.brightness2}%`, pos: new THREE.Vector3(isPar ? 0 : 1.8, 2.55, isPar ? -0.2 : -2.5) },
        { id: 'sw', label: `CÔNG TẮC K · ${params.switchClosed ? 'ĐÓNG' : 'NGẮT'}`, pos: new THREE.Vector3(0, 1.25, 2.5) },
        { id: 'cur', label: `${circuitState.I} A`, pos: new THREE.Vector3(3.1, 1.2, -1.5), variant: 'readout' }
      ]);
    } else if (rt.mode === 'cells') {
      const cfgLabel = params.cellConfig === 'series' ? '2 PIN NỐI TIẾP' : params.cellConfig === 'parallel' ? '2 PIN SONG SONG' : '1 PIN AA';
      callouts.update(camera, cw, ch, [
        { id: 'bat', label: cfgLabel, pos: new THREE.Vector3(-2.3, 1.8, 0.35), variant: 'accent' },
        { id: 'bulb', label: 'BÓNG ĐÈN (10 Ω)', pos: new THREE.Vector3(2.4, 2.55, -1.25) },
        { id: 'life', label: `${circuitState.voltageEff} V · ~${circuitState.hours} giờ`, pos: new THREE.Vector3(2.4, 3.15, -1.25), variant: 'readout' }
      ]);
    } else if (rt.mode === 'ac-dc') {
      callouts.update(camera, cw, ch, [
        { id: 'src', label: params.sourceType === 'dc' ? 'PIN DC 3 V' : `MÁY PHÁT AC (${params.acFreq} Hz)`, pos: new THREE.Vector3(-3.3, 1.85, 0.6), variant: 'accent' },
        { id: 'leds', label: 'LED ĐỎ (+) / XANH (−)', pos: new THREE.Vector3(2.9, 2.55, 0.2) },
        { id: 'scope', label: 'DAO ĐỘNG KÝ', pos: new THREE.Vector3(2.35, 3.35, -3.55) },
        { id: 'uinst', label: `${Number(circuitState.uInst) >= 0 ? '+' : ''}${circuitState.uInst} V`, pos: new THREE.Vector3(-3.3, 2.45, 0.6), variant: 'readout' }
      ]);
    }
  }

  const clock = new THREE.Clock();
  let animId = null;

  function animate() {
    animId = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    if (isPlaying) stepAnimation(dt * timeScale);
    controls.update();
    renderer.render(scene, camera);
    updateTags(container.clientWidth || w, container.clientHeight || h);
  }
  animate();

  const resizeObserver = new ResizeObserver(() => {
    const cw = container.clientWidth;
    const ch = container.clientHeight;
    if (!cw || !ch) return;
    camera.aspect = cw / ch;
    camera.updateProjectionMatrix();
    renderer.setSize(cw, ch);
  });
  resizeObserver.observe(container);

  return {
    setParams(next) {
      Object.assign(params, next);
      updatePhysics();
    },
    getParams: () => ({ ...params }),
    getTelemetry: () => ({ ...circuitState }),
    setTimeScale: (scale) => { timeScale = Math.max(0.1, Number(scale) || 1); },
    step: (dtSec = 0.05) => { isPlaying = false; stepAnimation(dtSec); },
    getCanvas: () => renderer.domElement,
    play: () => { isPlaying = true; },
    pause: () => { isPlaying = false; },
    togglePlay: () => { isPlaying = !isPlaying; return isPlaying; },
    reset: () => {
      simTime = 0;
      scopeSamples.length = 0;
      params.switchClosed = true;
      params.bulb1Removed = false;
      isPlaying = true;
      updatePhysics();
    },
    resetCamera: () => {
      isTopView = false;
      viewbar.setTopActive(false);
      camera.position.copy(DEFAULT_CAM);
      controls.target.set(0, 0.45, 0);
      controls.update();
    },
    dispose: () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      window.removeEventListener('physicssim:theme', onPageTheme);
      canvasWrap?.classList.remove('is-light-bench');
      disposeGroupDeep(modeRoot);
      inspector.dispose();
      callouts.dispose();
      viewbar.dispose();
      bench.dispose();
      controls.dispose();
      disposeSceneResources(scene, renderer);
    }
  };
}
