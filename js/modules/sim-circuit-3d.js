/**
 * js/modules/sim-circuit-3d.js
 * Mô phỏng Mạch điện 3D (Định luật Ohm & Công suất tiêu thụ bóng đèn)
 * - Bản thử nghiệm phong cách đồ họa bàn kỹ thuật cel-shaded + viền nét mực
 *   lấy cảm hứng từ Electronics 101 (nền sáng ấm #f5efe2, đế gỗ linh kiện,
 *   dây đỏ/xanh lá, nhãn chú thích 3D nổi và thanh góc nhìn nhanh).
 * - Công thức vật lý:
 *     R_tđ = R + R_đèn  (nối tiếp) hoặc (R·R_đèn)/(R + R_đèn) (song song) + r
 *     I = E / R_tđ ; P_đèn = I_đèn^2 · R_đèn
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
  attachPartInspector,
  notifyParamsChanged
} from './sim-style-3d.js';

function createBatteryLabelTexture(voltage) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Thân pin xanh lá tươi + sọc vàng + tia sét đỏ kiểu Electronics 101
  ctx.fillStyle = '#84cc16';
  ctx.fillRect(0, 0, 512, 256);

  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 34, 512, 28);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 512, 16);
  ctx.fillRect(0, 240, 512, 16);

  // Chữ điện áp rõ nét (xoay ngang để đọc dễ trên trụ nằm ngang)
  ctx.save();
  ctx.translate(256, 146);
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 76px "Space Grotesk", "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${voltage} V`, 0, 0);
  ctx.restore();

  // Dấu + màu đỏ
  ctx.fillStyle = '#dc2626';
  ctx.font = 'bold 42px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('+', 90, 96);

  // Tia sét nhỏ
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(418, 92);
  ctx.lineTo(398, 134);
  ctx.lineTo(416, 134);
  ctx.lineTo(404, 174);
  ctx.lineTo(436, 124);
  ctx.lineTo(416, 124);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addInsulatedWire(scene, curve, colorHex, radius = 0.088) {
  const geo = new THREE.TubeGeometry(curve, 64, radius, 12, false);
  const mesh = new THREE.Mesh(geo, createToonMat(colorHex));
  addInkOutline(mesh, 1.18, INK_COLOR);
  scene.add(mesh);
  return mesh;
}

function makeWoodBase(w, h, d, color = 0xc28a52) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), createToonMat(color));
  m.position.y = h / 2;
  addCreaseLines(m, 25, INK_COLOR, 0.85);
  return m;
}

function makePost(height = 0.55) {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.1, height, 14),
    createToonMat(0xd4a047)
  );
  stem.position.y = height / 2;
  addInkOutline(stem, 1.12, INK_COLOR);
  const nut = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.145, 0.1, 14),
    createToonMat(0x94a3b8)
  );
  nut.position.y = height;
  addInkOutline(nut, 1.12, INK_COLOR);
  g.add(stem, nut);
  return g;
}

export function createCircuitSim(container, initialParams = {}, onTelemetry = null) {
  const params = {
    voltage: 12,
    resistance: 8,
    bulbResistance: 6,
    internalR: 0,
    topology: 'series',
    switchClosed: true,
    showConventional: false,
    ...initialParams
  };

  // 1. Scene, Camera góc 3/4 gọn gàng kiểu drafting bench, Renderer
  const scene = new THREE.Scene();
  const w = container.clientWidth || 720;
  const h = container.clientHeight || 500;
  const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 160);
  const DEFAULT_CAM = new THREE.Vector3(8.6, 10.6, 11.4);
  const TOP_CAM = new THREE.Vector3(0.01, 17.5, 0.01);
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
  controls.maxDistance = 28;
  controls.maxPolarAngle = Math.PI / 2 - 0.06;
  controls.update();

  // 2. Bàn kỹ thuật sáng ấm (mặc định theo theme trang, có nút bật/tắt riêng)
  const canvasWrap = container.closest('.sim-canvas-wrap');
  let isDarkBench = document.documentElement.getAttribute('data-theme') === 'dark';
  const bench = createDraftingBench(scene, { size: 32, divisions: 32, isDark: isDarkBench });

  function syncBenchHud(dark) {
    isDarkBench = Boolean(dark);
    bench.setDark(isDarkBench);
    canvasWrap?.classList.toggle('is-light-bench', !isDarkBench);
    viewbar.setDark(isDarkBench);
  }

  // 3. Dây dẫn cách điện phân màu (+ đỏ, giữa cam, − xanh lá)
  const loopCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.9, 0.36, 2.5),
    new THREE.Vector3(-3.9, 0.36, 0),
    new THREE.Vector3(-3.9, 0.36, -2.9),
    new THREE.Vector3(0, 0.36, -2.9),
    new THREE.Vector3(3.9, 0.36, -2.9),
    new THREE.Vector3(3.9, 0.36, 0),
    new THREE.Vector3(3.9, 0.36, 2.5),
    new THREE.Vector3(0, 0.36, 2.5)
  ], true, 'catmullrom', 0.14);

  const redWireCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.9, 0.42, -1.25),
    new THREE.Vector3(-3.9, 0.36, -2.9),
    new THREE.Vector3(-0.95, 0.36, -2.9)
  ], false, 'catmullrom', 0.14);
  addInsulatedWire(scene, redWireCurve, 0xef4444);

  const midWireCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.95, 0.36, -2.9),
    new THREE.Vector3(3.9, 0.36, -2.9),
    new THREE.Vector3(3.9, 0.46, -1.0)
  ], false, 'catmullrom', 0.14);
  addInsulatedWire(scene, midWireCurve, 0xf59e0b);

  const greenWireRight = new THREE.CatmullRomCurve3([
    new THREE.Vector3(3.9, 0.46, 1.0),
    new THREE.Vector3(3.9, 0.36, 2.5),
    new THREE.Vector3(0.95, 0.36, 2.5)
  ], false, 'catmullrom', 0.14);
  addInsulatedWire(scene, greenWireRight, 0x15803d);

  const greenWireLeft = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.95, 0.36, 2.5),
    new THREE.Vector3(-3.9, 0.36, 2.5),
    new THREE.Vector3(-3.9, 0.42, 1.25)
  ], false, 'catmullrom', 0.14);
  addInsulatedWire(scene, greenWireLeft, 0x15803d);

  // Nhánh dây song song (màu xanh ngọc)
  const parallelGroup = new THREE.Group();
  const parCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.9, 0.36, -0.35),
    new THREE.Vector3(0, 0.36, -0.35),
    new THREE.Vector3(3.9, 0.36, -0.35)
  ]);
  addInsulatedWire(parallelGroup, parCurve, 0x0284c7, 0.072);
  const parLoopCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.9, 0.36, 2.5),
    new THREE.Vector3(-3.9, 0.36, -0.35),
    new THREE.Vector3(0, 0.36, -0.35),
    new THREE.Vector3(3.9, 0.36, -0.35),
    new THREE.Vector3(3.9, 0.36, 2.5),
    new THREE.Vector3(0, 0.36, 2.5)
  ], true, 'catmullrom', 0.14);
  scene.add(parallelGroup);
  parallelGroup.visible = false;

  // 4. Pin nguồn (x = -3.9, z = 0) — xanh lá tươi + nhãn V động
  const batteryGroup = new THREE.Group();
  batteryGroup.position.set(-3.9, 0, 0);
  const batShadow = createContactShadow(2.2, 3.6, 0.22);
  batteryGroup.add(batShadow);

  const batLabelMat = createToonMat(0xffffff);
  let lastBatVolt = null;
  function syncBatteryTexture(v) {
    if (lastBatVolt === v) return;
    lastBatVolt = v;
    if (batLabelMat.map) batLabelMat.map.dispose();
    batLabelMat.map = createBatteryLabelTexture(v);
    batLabelMat.needsUpdate = true;
  }
  syncBatteryTexture(params.voltage);

  const batBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.62, 2.3, 28),
    [batLabelMat, createToonMat(0x1e293b), createToonMat(0x1e293b)]
  );
  batBody.rotation.x = Math.PI / 2;
  batBody.rotation.z = -Math.PI / 2;
  batBody.position.y = 0.68;
  addInkOutline(batBody, 1.04, INK_COLOR);
  batteryGroup.add(batBody);

  const posCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.635, 0.635, 0.24, 24),
    createToonMat(0x1e293b)
  );
  posCap.rotation.x = Math.PI / 2;
  posCap.position.set(0, 0.68, -1.12);
  addInkOutline(posCap, 1.04, INK_COLOR);
  batteryGroup.add(posCap);

  const posTip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.24, 18),
    createToonMat(0xfacc15)
  );
  posTip.rotation.x = Math.PI / 2;
  posTip.position.set(0, 0.68, -1.32);
  addInkOutline(posTip, 1.08, INK_COLOR);
  batteryGroup.add(posTip);

  const negCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.635, 0.635, 0.24, 24),
    createToonMat(0x334155)
  );
  negCap.rotation.x = Math.PI / 2;
  negCap.position.set(0, 0.68, 1.12);
  addInkOutline(negCap, 1.04, INK_COLOR);
  batteryGroup.add(negCap);
  scene.add(batteryGroup);

  // 5. Bóng đèn sợi đốt trên đế gỗ (x = 0, z = -2.9)
  const bulbGroup = new THREE.Group();
  bulbGroup.position.set(0, 0, -2.9);
  bulbGroup.add(createContactShadow(3.1, 2.0, 0.2));
  bulbGroup.add(makeWoodBase(2.4, 0.34, 1.45, 0xb87f47));

  const bpL = makePost(0.35); bpL.position.set(-0.92, 0.34, 0); bulbGroup.add(bpL);
  const bpR = makePost(0.35); bpR.position.set(0.92, 0.34, 0); bulbGroup.add(bpR);

  const socketBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.56, 0.52, 24),
    createToonMat(0x94a3b8)
  );
  socketBase.position.y = 0.6;
  addInkOutline(socketBase, 1.05, INK_COLOR);
  bulbGroup.add(socketBase);

  const filamentMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  const filament = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.048, 12, 24, Math.PI), filamentMat);
  filament.position.y = 1.24;
  bulbGroup.add(filament);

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
  bulbGroup.add(glassBulb);

  const bulbHalo = createGlowHalo('#fde047', 3.9);
  bulbHalo.position.set(0, 1.45, 0);
  bulbGroup.add(bulbHalo);
  scene.add(bulbGroup);

  const bulbPointLight = new THREE.PointLight(0xfef08a, 0, 14, 1.6);
  bulbPointLight.position.set(0, 2.2, -2.9);
  scene.add(bulbPointLight);

  // 6. Biến trở vạch màu IEC 60062 trên đế gỗ + vòng nhấn màu teal (x = 3.9, z = 0)
  const resistorGroup = new THREE.Group();
  resistorGroup.position.set(3.9, 0, 0);
  resistorGroup.add(createContactShadow(2.2, 3.6, 0.2));
  resistorGroup.add(makeWoodBase(1.5, 0.34, 2.9, 0xc28a52));

  const resPostA = makePost(0.78); resPostA.position.set(0, 0.34, -1.05); resistorGroup.add(resPostA);
  const resPostB = makePost(0.78); resPostB.position.set(0, 0.34, 1.05); resistorGroup.add(resPostB);

  const resBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 1.95, 22),
    createToonMat(0xe6cb9e)
  );
  resBody.rotation.x = Math.PI / 2;
  resBody.position.y = 1.02;
  addInkOutline(resBody, 1.06, INK_COLOR);
  resistorGroup.add(resBody);

  const IEC_COLORS = [
    0x111827, 0x78350f, 0xef4444, 0xf97316, 0xeab308,
    0x22c55e, 0x3b82f6, 0xa855f7, 0x64748b, 0xf8fafc
  ];
  const resistorBands = [];
  for (let i = 0; i < 4; i++) {
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.372, 0.372, 0.145, 22),
      createToonMat(IEC_COLORS[i + 1])
    );
    band.rotation.x = Math.PI / 2;
    band.position.set(0, 1.02, -0.58 + i * 0.38);
    resistorGroup.add(band);
    resistorBands.push(band);
  }

  // Vòng đồng tâm teal đánh dấu linh kiện biến thiên trên mặt bàn
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x0d9488, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  const ring1 = new THREE.Mesh(new THREE.RingGeometry(1.75, 1.83, 48), ringMat);
  ring1.rotation.x = -Math.PI / 2;
  ring1.position.y = 0.025;
  const ring2 = new THREE.Mesh(new THREE.RingGeometry(2.02, 2.07, 48), ringMat.clone());
  ring2.material.opacity = 0.28;
  ring2.rotation.x = -Math.PI / 2;
  ring2.position.y = 0.022;
  resistorGroup.add(ring1, ring2);
  scene.add(resistorGroup);

  function syncResistorColorBands(ohmVal) {
    const val = Math.max(1, Math.min(99, Math.round(ohmVal)));
    const tens = Math.floor(val / 10);
    const ones = val % 10;
    if (val < 10) {
      resistorBands[0].material.color.setHex(IEC_COLORS[ones]);
      resistorBands[1].material.color.setHex(IEC_COLORS[0]);
      resistorBands[2].material.color.setHex(0xfacc15);
    } else {
      resistorBands[0].material.color.setHex(IEC_COLORS[tens]);
      resistorBands[1].material.color.setHex(IEC_COLORS[ones]);
      resistorBands[2].material.color.setHex(IEC_COLORS[0]);
    }
    resistorBands[3].material.color.setHex(0xd97706);
  }

  // 7. Công tắc gạt K trên đế gỗ (x = 0, z = 2.5)
  const switchGroup = new THREE.Group();
  switchGroup.position.set(0, 0, 2.5);
  switchGroup.add(createContactShadow(2.9, 1.6, 0.2));
  switchGroup.add(makeWoodBase(2.25, 0.34, 1.15, 0xb87f47));

  const swPostL = makePost(0.36); swPostL.position.set(-0.78, 0.34, 0); switchGroup.add(swPostL);
  const swPostR = makePost(0.36); swPostR.position.set(0.78, 0.34, 0); switchGroup.add(swPostR);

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
  switchGroup.add(bladePivot);

  // Hitbox vô hình bao gọn quanh công tắc K để click đóng/ngắt cực nhạy ở mọi góc xoay
  const swHitbox = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 1.35, 1.5),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  swHitbox.position.set(0, 0.68, 0);
  switchGroup.add(swHitbox);
  scene.add(switchGroup);

  // Vòng nhấn hover màu teal di chuyển mượt dưới chân linh kiện đang trỏ chuột
  const hoverRing = new THREE.Mesh(
    new THREE.RingGeometry(1.5, 1.66, 48),
    new THREE.MeshBasicMaterial({ color: 0x0d9488, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
  );
  hoverRing.rotation.x = -Math.PI / 2;
  hoverRing.position.y = 0.03;
  hoverRing.visible = false;
  scene.add(hoverRing);

  // 8. Hạt dòng điện vàng (quy ước) / cyan (electron) nổi rõ viền mực
  const PARTICLE_COUNT = 34;
  const chargeMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });
  const chargeGeo = new THREE.SphereGeometry(0.145, 14, 14);
  const particles = [];
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const p = new THREE.Mesh(chargeGeo, chargeMat);
    addInkOutline(p, 1.18, INK_COLOR);
    scene.add(p);
    particles.push({ mesh: p, u: i / PARTICLE_COUNT });
  }

  // 9. Lớp nhãn chú thích 3D nổi & thanh góc nhìn nhanh
  const callouts = createCalloutLayer(container);
  let labelsVisible = true;
  let isTopView = false;

  function orbitHorizontal(angleRad) {
    const offset = camera.position.clone().sub(controls.target);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), angleRad);
    camera.position.copy(controls.target).add(offset);
    controls.update();
  }

  function zoomFactor(mul) {
    const offset = camera.position.clone().sub(controls.target);
    const len = Math.max(6, Math.min(28, offset.length() * mul));
    offset.setLength(len);
    camera.position.copy(controls.target).add(offset);
    controls.update();
  }

  const viewbar = createViewbar(container, {
    onTurnLeft: () => { isTopView = false; viewbar.setTopActive(false); orbitHorizontal(Math.PI / 6); },
    onTurnRight: () => { isTopView = false; viewbar.setTopActive(false); orbitHorizontal(-Math.PI / 6); },
    onZoomIn: () => zoomFactor(0.84),
    onZoomOut: () => zoomFactor(1.18),
    onReset: () => {
      isTopView = false;
      viewbar.setTopActive(false);
      camera.position.copy(DEFAULT_CAM);
      controls.target.set(0, 0.45, 0);
      controls.update();
    },
    onToggleTop: () => {
      isTopView = !isTopView;
      viewbar.setTopActive(isTopView);
      camera.position.copy(isTopView ? TOP_CAM : DEFAULT_CAM);
      controls.target.set(0, 0.45, 0);
      controls.update();
    },
    onToggleLabels: () => {
      labelsVisible = !labelsVisible;
      callouts.setVisible(labelsVisible);
      viewbar.setLabelsActive(labelsVisible);
    },
    onToggleBench: () => {
      syncBenchHud(!isDarkBench);
    }
  });

  syncBenchHud(isDarkBench);

  const onPageTheme = (e) => {
    syncBenchHud(e?.detail === 'dark');
  };
  window.addEventListener('physicssim:theme', onPageTheme);

  // 10. Tính toán vật lý mạch điện (giữ nguyên chuẩn Ohm nối tiếp / song song + r)
  let isPlaying = true;
  let timeScale = 1;
  let targetBladeAngle = params.switchClosed ? 0 : 0.68;
  let circuitState = { I: 0, Ibulb: 0, Ires: 0, Rtotal: 14, Uout: 12, Uinternal: 0, Pbulb: 0, Ubulb: 0, Ures: 0 };

  function updateCircuitPhysics() {
    const R = Math.max(0.5, params.resistance);
    const Rb = Math.max(0.5, params.bulbResistance);
    const r = Math.max(0, Number(params.internalR) || 0);
    const isPar = params.topology === 'parallel';

    const Rext = isPar ? (R * Rb) / (R + Rb) : R + Rb;
    const Rtotal = Rext + r;
    const I = params.switchClosed ? params.voltage / Rtotal : 0;
    const Uinternal = I * r;
    const Uout = params.switchClosed ? params.voltage - Uinternal : params.voltage;

    let Ibulb = 0, Ires = 0, Ubulb = 0, Ures = 0;
    if (params.switchClosed) {
      if (isPar) {
        Ubulb = Uout; Ures = Uout;
        Ibulb = Ubulb / Rb; Ires = Ures / R;
      } else {
        Ibulb = I; Ires = I;
        Ubulb = I * Rb; Ures = I * R;
      }
    }

    const Pbulb = Ibulb * Ibulb * Rb;
    const Ptotal = params.voltage * I;
    circuitState = { I, Ibulb, Ires, Rext, Rtotal, Uout, Uinternal, Pbulb, Ubulb, Ures, Ptotal };

    parallelGroup.visible = isPar;
    syncResistorColorBands(R);
    syncBatteryTexture(params.voltage);

    // Đích góc quay lưỡi dao công tắc K (animate sẽ nội suy mượt)
    targetBladeAngle = params.switchClosed ? 0 : 0.68;

    const glowFactor = Math.min(1, Pbulb / 24);
    filamentMat.color.setHex(params.switchClosed && Pbulb > 0.05 ? 0xfef08a : 0x78716c);
    glassMat.emissiveIntensity = params.switchClosed && Pbulb > 0.05 ? glowFactor * 1.15 : 0;
    glassMat.opacity = 0.42 + glowFactor * 0.34;
    bulbHalo.material.opacity = params.switchClosed && Pbulb > 0.05 ? Math.min(0.95, 0.25 + glowFactor * 0.7) : 0;
    const haloScale = 2.6 + glowFactor * 2.1;
    bulbHalo.scale.set(haloScale, haloScale, 1);
    bulbPointLight.intensity = params.switchClosed ? glowFactor * 4.5 : 0;

    if (params.showConventional) {
      chargeMat.color.setHex(0xfde047);
    } else {
      chargeMat.color.setHex(0x06b6d4);
    }

    const showDots = params.switchClosed && I > 0.001;
    particles.forEach(p => { p.mesh.visible = showDots; });

    if (onTelemetry) {
      onTelemetry({
        I: I.toFixed(2),
        Ibulb: Ibulb.toFixed(2),
        Ires: Ires.toFixed(2),
        Rtotal: Rtotal.toFixed(2),
        Rext: Rext.toFixed(2),
        Uout: Uout.toFixed(2),
        Uinternal: Uinternal.toFixed(2),
        Pbulb: Pbulb.toFixed(2),
        Ubulb: Ubulb.toFixed(2),
        Ures: Ures.toFixed(2),
        brightness: Math.round(glowFactor * 100),
        topology: isPar ? 'parallel' : 'series',
        internalR: r.toFixed(1),
        status: params.switchClosed
          ? `${isPar ? 'Mạch song song' : 'Mạch nối tiếp'} (Đang dẫn điện)`
          : 'Mạch hở (Công tắc ngắt)'
      });
    }
  }

  updateCircuitPhysics();
  bladePivot.rotation.z = targetBladeAngle;

  // Hover hiện thẻ công dụng & Click tương tác trực tiếp ngay trong khung 3D
  const VOLT_STEPS = [6, 12, 18, 24];
  const RES_STEPS = [4, 8, 16, 32];
  const inspector = attachPartInspector({
    container,
    domElement: renderer.domElement,
    camera,
    getParts: () => [
      {
        object: switchGroup,
        ringPos: [0, 2.5],
        ringScale: 1.05,
        title: () => `CÔNG TẮC K · ${params.switchClosed ? 'ĐANG ĐÓNG' : 'ĐANG NGẮT'}`,
        desc: 'Tạo khe hở để đóng hoặc ngắt dòng điện trong toàn mạch — giúp bật/tắt đèn và bảo vệ an toàn.',
        actionHint: () => params.switchClosed ? '👆 Click trực tiếp để NGẮT công tắc' : '👆 Click trực tiếp để ĐÓNG công tắc',
        onClick: () => {
          params.switchClosed = !params.switchClosed;
          updateCircuitPhysics();
          notifyParamsChanged(container, params);
        }
      },
      {
        object: batteryGroup,
        ringPos: [-3.9, 0],
        ringScale: 1.18,
        title: () => `PIN NGUỒN · ${params.voltage} V`,
        desc: 'Cung cấp suất điện động (hiệu điện thế E) tạo lực đẩy các hạt điện tích chuyển động liên tục trong mạch kín.',
        actionHint: '👆 Click trực tiếp để đổi nhanh điện áp (6 → 12 → 18 → 24 V)',
        onClick: () => {
          const idx = VOLT_STEPS.findIndex(v => v >= params.voltage - 0.1);
          params.voltage = VOLT_STEPS[(idx + 1) % VOLT_STEPS.length];
          updateCircuitPhysics();
          notifyParamsChanged(container, params);
        }
      },
      {
        object: resistorGroup,
        ringPos: [3.9, 0],
        ringScale: 1.12,
        title: () => `BIẾN TRỞ · ${params.resistance} Ω`,
        desc: 'Cản trở dòng điện đi qua mạch (vạch màu IEC tự đổi theo Ω). R càng lớn thì dòng I càng nhỏ.',
        actionHint: '👆 Click trực tiếp để đổi nhanh điện trở (4 → 8 → 16 → 32 Ω)',
        onClick: () => {
          const idx = RES_STEPS.findIndex(v => v >= params.resistance);
          params.resistance = RES_STEPS[(idx + 1) % RES_STEPS.length];
          updateCircuitPhysics();
          notifyParamsChanged(container, params);
        }
      },
      {
        object: bulbGroup,
        ringPos: [0, -2.9],
        ringScale: 1.08,
        title: () => `BÓNG ĐÈN (${params.bulbResistance} Ω)`,
        desc: () => `Chuyển điện năng thành ánh sáng theo công suất Joule P = I²·R_đèn. Hiện tại: ${circuitState.Pbulb.toFixed(2)} W (${Math.round(Math.min(1, circuitState.Pbulb / 24) * 100)}% độ sáng).`
      }
    ],
    onHoverChange: (part) => {
      if (!part || !part.ringPos) {
        hoverRing.visible = false;
        return;
      }
      hoverRing.visible = true;
      hoverRing.position.set(part.ringPos[0], 0.03, part.ringPos[1]);
      hoverRing.scale.setScalar(part.ringScale || 1);
    }
  });

  const tagPos = {
    battery: new THREE.Vector3(-3.9, 1.85, 0),
    bulb: new THREE.Vector3(0, 2.55, -2.9),
    resistor: new THREE.Vector3(3.9, 1.85, 0),
    sw: new THREE.Vector3(0, 1.25, 2.5),
    readout: new THREE.Vector3(2.2, 0.9, -2.9)
  };

  const clock = new THREE.Clock();
  let animId = null;

  function stepCharges(stepDt) {
    const direction = params.showConventional ? 1 : -1;
    const driftSpeed = params.switchClosed ? Math.min(0.85, circuitState.I * 0.14) : 0;
    const isPar = params.topology === 'parallel';

    for (let i = 0; i < particles.length; i++) {
      const item = particles[i];
      const useParLoop = isPar && (i % 2 === 1);
      const curveRef = useParLoop ? parLoopCurve : loopCurve;
      const speedMul = useParLoop
        ? Math.max(0.25, circuitState.Ires / Math.max(0.1, circuitState.I))
        : (isPar ? Math.max(0.25, circuitState.Ibulb / Math.max(0.1, circuitState.I)) : 1);
      item.u = (item.u + direction * driftSpeed * speedMul * stepDt + 1) % 1;
      item.mesh.position.copy(curveRef.getPointAt(item.u));
    }
  }

  function animate() {
    animId = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    bladePivot.rotation.z += (targetBladeAngle - bladePivot.rotation.z) * Math.min(1, dt * 16);
    if (isPlaying) stepCharges(dt * timeScale);

    controls.update();
    renderer.render(scene, camera);

    const cw = container.clientWidth || w;
    const ch = container.clientHeight || h;
    const flowLabel = params.switchClosed && circuitState.I > 0.001
      ? `${circuitState.I.toFixed(2)} A`
      : 'Mạch hở · 0 A';
    callouts.update(camera, cw, ch, [
      { id: 'bat', label: `PIN ${params.voltage} V`, pos: tagPos.battery },
      { id: 'bulb', label: `BÓNG ĐÈN (${params.bulbResistance} Ω)`, pos: tagPos.bulb },
      { id: 'res', label: `BIẾN TRỞ ${params.resistance} Ω`, pos: tagPos.resistor, variant: 'accent' },
      { id: 'sw', label: `CÔNG TẮC K · ${params.switchClosed ? 'ĐÓNG' : 'NGẮT'}`, pos: tagPos.sw },
      { id: 'cur', label: flowLabel, pos: tagPos.readout, variant: 'readout' }
    ]);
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
      updateCircuitPhysics();
    },
    getParams: () => ({ ...params }),
    getTelemetry: () => ({
      I: circuitState.I.toFixed(2),
      Ibulb: circuitState.Ibulb.toFixed(2),
      Ires: circuitState.Ires.toFixed(2),
      Rtotal: circuitState.Rtotal.toFixed(2),
      Uout: circuitState.Uout.toFixed(2),
      Uinternal: circuitState.Uinternal.toFixed(2),
      Pbulb: circuitState.Pbulb.toFixed(2),
      Ubulb: circuitState.Ubulb.toFixed(2),
      Ures: circuitState.Ures.toFixed(2),
      brightness: Math.round(Math.min(1, circuitState.Pbulb / 24) * 100),
      topology: params.topology,
      internalR: (Number(params.internalR) || 0).toFixed(1),
      status: params.switchClosed
        ? `${params.topology === 'parallel' ? 'Mạch song song' : 'Mạch nối tiếp'} (Đang dẫn điện)`
        : 'Mạch hở (Công tắc ngắt)'
    }),
    setTimeScale: (scale) => { timeScale = Math.max(0.1, Number(scale) || 1); },
    step: (dtSec = 0.05) => {
      isPlaying = false;
      stepCharges(dtSec);
    },
    getCanvas: () => renderer.domElement,
    play: () => { isPlaying = true; },
    pause: () => { isPlaying = false; },
    togglePlay: () => { isPlaying = !isPlaying; return isPlaying; },
    reset: () => {
      params.voltage = 12;
      params.resistance = 8;
      params.bulbResistance = 6;
      params.internalR = 0;
      params.switchClosed = true;
      isPlaying = true;
      updateCircuitPhysics();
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
      inspector.dispose();
      callouts.dispose();
      viewbar.dispose();
      bench.dispose();
      controls.dispose();
      renderer.dispose();
    }
  };
}
