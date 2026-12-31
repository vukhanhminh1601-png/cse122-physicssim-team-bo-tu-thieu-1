/**
 * js/modules/sim-fbd-3d.js
 * Biểu đồ lực tự do 3D (Free Body Diagram) trên mặt phẳng nghiêng.
 * - Dựng mặt phẳng nghiêng thay đổi góc α trực tiếp, khối vật m trượt theo định luật II Newton.
 * - Hiển thị 5 vector lực bằng ArrowHelper:
 *     P   (Đỏ): Trọng lực thẳng đứng P = m*g
 *     Px  (Cam): Thành phần kéo song song mặt nghiêng Px = m*g*sin(α)
 *     Py  (Vàng): Thành phần nén vuông góc mặt nghiêng Py = m*g*cos(α)
 *     N   (Xanh lá): Phản lực pháp tuyến N = Py
 *     Fms (Tím): Lực ma sát ngược chiều chuyển động / xu hướng trượt
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  createToonMat,
  addCreaseLines,
  createContactShadow,
  disposeSceneResources,
  attachStudioRig,
  attachPartInspector,
  notifyParamsChanged
} from './sim-style-3d.js';

export function createFbdSim(container, initialParams = {}, onTelemetry = null) {
  const baseMu = initialParams.muStatic ?? initialParams.mu ?? 0.25;
  const params = {
    angle: 30,            // Góc nghiêng mặt phẳng α (độ)
    mass: 5,              // Khối lượng vật m (kg)
    mu: baseMu,           // Alias giữ tương thích ngược với db.json cũ
    muStatic: baseMu,     // Hệ số ma sát nghỉ μ_s
    muKinetic: initialParams.muKinetic ?? Number((baseMu * 0.75).toFixed(2)), // Hệ số ma sát trượt μ_k < μ_s
    g: 9.81,              // Gia tốc trọng trường (m/s^2)
    showComponents: true, // Bật/tắt 2 thành phần phân tích Px, Py
    ...initialParams
  };
  if (params.muKinetic > params.muStatic) params.muKinetic = params.muStatic;

  // 1. Khởi tạo Scene, Camera, Renderer
  const scene = new THREE.Scene();

  const w = container.clientWidth || 720;
  const h = container.clientHeight || 500;
  const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 150);
  const DEFAULT_CAM_POS = new THREE.Vector3(3.5, 6.5, 13.5);
  const TOP_CAM_POS = new THREE.Vector3(0, 17, 0.01);
  const DEFAULT_TARGET = new THREE.Vector3(0, 1.8, 0);
  camera.position.copy(DEFAULT_CAM_POS);

  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.copy(DEFAULT_TARGET);
  controls.update();

  let arrowPy = null;

  // 2. Bàn kỹ thuật cel-shaded, nhãn nổi 3D & thanh điều khiển góc nhìn nhanh
  const rig = attachStudioRig({
    container,
    scene,
    camera,
    controls,
    defaultPos: DEFAULT_CAM_POS,
    topPos: TOP_CAM_POS,
    target: DEFAULT_TARGET,
    benchOptions: { size: 36, divisions: 36, floorY: 0 },
    onThemeChange: (dark) => {
      arrowPy?.setColor?.(dark ? 0xfacc15 : 0xd97706);
    }
  });

  // 3. Nhóm mặt phẳng nghiêng xoay quanh cạnh đáy bên phải
  const RAMP_LEN = 11;
  const RAMP_WIDTH = 3.8;
  const rampPivot = new THREE.Group();
  rampPivot.position.set(4.5, 0.12, 0);
  scene.add(rampPivot);

  const rampDeck = new THREE.Mesh(
    new THREE.BoxGeometry(RAMP_LEN, 0.24, RAMP_WIDTH),
    createToonMat(0xc89563)
  );
  rampDeck.position.set(-RAMP_LEN / 2, 0, 0);
  addCreaseLines(rampDeck);
  rampPivot.add(rampDeck);

  // Nêm tam giác đỡ mặt phẳng nghiêng (dựng lại theo góc α)
  let wedgeMesh = null;
  const wedgeMat = createToonMat(0xe6c79c, { transparent: true, opacity: 0.92 });
  const wedgeShadow = createContactShadow(1, RAMP_WIDTH + 0.8, 0.16);
  wedgeShadow.position.set(0, 0.015, 0);
  scene.add(wedgeShadow);

  // 4. Khối hộp vật nặng đặt trên mặt phẳng nghiêng
  const blockMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 1.1, 1.4),
    createToonMat(0x2563eb)
  );
  addCreaseLines(blockMesh);
  rampPivot.add(blockMesh);

  // 5. 5 Vector lực ArrowHelper đặt trong hệ tọa độ thế giới tại tâm khối vật
  const arrowP = new THREE.ArrowHelper(new THREE.Vector3(0, -1, 0), new THREE.Vector3(), 2, 0xdc2626, 0.42, 0.26);
  const arrowPx = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1.5, 0xea580c, 0.36, 0.22);
  arrowPy = new THREE.ArrowHelper(new THREE.Vector3(0, -1, 0), new THREE.Vector3(), 1.5, rig.isDark() ? 0xfacc15 : 0xd97706, 0.36, 0.22);
  const arrowN = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(), 1.5, 0x059669, 0.4, 0.24);
  const arrowFms = new THREE.ArrowHelper(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(), 1.2, 0x9333ea, 0.38, 0.24);
  scene.add(arrowP, arrowPx, arrowPy, arrowN, arrowFms);

  // Lưu vị trí đầu mũi tên để neo nhãn 3D
  const tipPos = {
    center: new THREE.Vector3(),
    P: new THREE.Vector3(),
    N: new THREE.Vector3(),
    Fms: new THREE.Vector3(),
    showFms: false
  };

  // Biến động lực học
  let slideDist = 0;      // Quãng đường đã trượt dọc mặt nghiêng (m)
  let velocity = 0;       // Vận tốc tức thời dọc dốc (m/s)
  let timeScale = 1;
  let isPlaying = true;
  let physicsState = {};

  /**
   * Tính các đại lượng lực theo định luật Newton trên mặt phẳng nghiêng.
   * Phân biệt rõ ma sát nghỉ cực đại (μ_s·N) và ma sát trượt (μ_k·N).
   */
  function computePhysics() {
    const rad = (params.angle * Math.PI) / 180;
    const P = params.mass * params.g;
    const Px = P * Math.sin(rad);
    const Py = P * Math.cos(rad);
    const N = Py;
    const muS = Math.max(0, Number(params.muStatic));
    const muK = Math.max(0, Math.min(muS, Number(params.muKinetic)));
    const FmsMax = muS * N;

    let Fms = 0;
    let a = 0;
    let status = 'Cân bằng tĩnh (Đứng yên)';

    // Điều kiện thắng ma sát nghỉ: Px > μ_s * N; khi trượt ma sát giảm xuống μ_k * N
    if (Px > FmsMax + 1e-4) {
      Fms = muK * N;
      a = Math.max(0, (Px - Fms) / params.mass);
      status = `Đang trượt (μ_k=${muK.toFixed(2)} < μ_s=${muS.toFixed(2)})`;
    } else {
      Fms = Px; // Ma sát nghỉ tự điều chỉnh cân bằng đúng với Px
      a = 0;
      status = `Cân bằng tĩnh (Px ≤ μ_s·N = ${FmsMax.toFixed(1)} N)`;
    }

    physicsState = { rad, P, Px, Py, N, Fms, FmsMax, muS, muK, a, status };

    // Cập nhật góc xoay mặt phẳng nghiêng (nghiêng xuống về bên phải)
    rampPivot.rotation.z = -rad;

    // Dựng nêm tam giác dưới mặt phẳng nghiêng bằng ExtrudeGeometry
    if (wedgeMesh) {
      scene.remove(wedgeMesh);
      wedgeMesh.traverse((child) => {
        child.geometry?.dispose?.();
        if (child !== wedgeMesh && child.material) child.material.dispose?.();
      });
    }
    const baseRun = RAMP_LEN * Math.cos(rad);
    const rise = RAMP_LEN * Math.sin(rad);
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(-baseRun, 0);
    shape.lineTo(-baseRun, rise);
    shape.closePath();

    const wedgeGeo = new THREE.ExtrudeGeometry(shape, { depth: RAMP_WIDTH - 0.1, bevelEnabled: false });
    wedgeMesh = new THREE.Mesh(wedgeGeo, wedgeMat);
    wedgeMesh.position.set(4.5, 0, -(RAMP_WIDTH - 0.1) / 2);
    addCreaseLines(wedgeMesh);
    scene.add(wedgeMesh);

    // Cập nhật bóng tiếp xúc mềm theo chiều dài đáy nêm
    wedgeShadow.position.set(4.5 - baseRun / 2, 0.015, 0);
    wedgeShadow.scale.set(Math.max(1.2, baseRun + 1.0), 1, 1);

    // Co giãn kích thước khối vật nhẹ theo khối lượng m
    const mScale = 0.8 + Math.min(params.mass, 20) * 0.03;
    blockMesh.scale.set(mScale, mScale, mScale);
  }

  /**
   * Đồng bộ vị trí vật trên dốc và cập nhật chiều dài/hướng 5 vector lực 3D.
   */
  function syncBlockAndVectors() {
    const { rad, P, Px, Py, N, Fms, a, status } = physicsState;
    const mScale = blockMesh.scale.y;
    const startX = -RAMP_LEN + 1.6;
    const maxSlide = RAMP_LEN - 3.0;
    const localX = startX + Math.min(slideDist, maxSlide);

    blockMesh.position.set(localX, 0.12 + (1.1 * mScale) / 2, 0);
    rampPivot.updateMatrixWorld(true);

    // Lấy tọa độ tâm khối vật trong không gian thế giới để gắn gốc các ArrowHelper
    const centerWorld = new THREE.Vector3();
    blockMesh.getWorldPosition(centerWorld);

    // Tỷ lệ hiển thị vector lực (tự chuẩn hóa để vector luôn rõ nét dù khối lượng lớn hay nhỏ)
    const forceScale = 3.2 / Math.max(25, P);

    // Vector đơn vị dọc dốc xuống (t_down) và vuông góc hướng lên (n_up)
    const dirDownSlope = new THREE.Vector3(Math.cos(rad), -Math.sin(rad), 0).normalize();
    const dirUpSlope = dirDownSlope.clone().negate();
    const dirNormal = new THREE.Vector3(Math.sin(rad), Math.cos(rad), 0).normalize();
    const dirIntoRamp = dirNormal.clone().negate();

    // 1. Trọng lực P (thẳng đứng xuống dưới)
    const lenP = Math.max(0.6, P * forceScale);
    arrowP.position.copy(centerWorld);
    arrowP.setDirection(new THREE.Vector3(0, -1, 0));
    arrowP.setLength(lenP, 0.4, 0.24);

    // 2. Phản lực pháp tuyến N
    const lenN = Math.max(0.5, N * forceScale);
    arrowN.position.copy(centerWorld);
    arrowN.setDirection(dirNormal);
    arrowN.setLength(lenN, 0.38, 0.22);

    // 3. Lực ma sát Fms (ngược chiều xu hướng trượt = hướng lên dốc)
    const lenFms = Math.max(0.4, Fms * forceScale);
    arrowFms.visible = Fms > 0.05;
    arrowFms.position.copy(centerWorld);
    arrowFms.setDirection(dirUpSlope);
    arrowFms.setLength(lenFms, 0.35, 0.2);

    tipPos.center.copy(centerWorld);
    tipPos.P.copy(centerWorld).add(new THREE.Vector3(0, -lenP - 0.35, 0));
    tipPos.N.copy(centerWorld).addScaledVector(dirNormal, lenN + 0.35);
    tipPos.Fms.copy(centerWorld).addScaledVector(dirUpSlope, lenFms + 0.4);
    tipPos.showFms = Fms > 0.05;

    // 4 & 5. Thành phần phân tích Px và Py (bật/tắt theo tùy chọn)
    arrowPx.visible = Boolean(params.showComponents) && Px > 0.05;
    arrowPx.position.copy(centerWorld);
    arrowPx.setDirection(dirDownSlope);
    arrowPx.setLength(Math.max(0.4, Px * forceScale), 0.34, 0.2);

    arrowPy.visible = Boolean(params.showComponents) && Py > 0.05;
    arrowPy.position.copy(centerWorld);
    arrowPy.setDirection(dirIntoRamp);
    arrowPy.setLength(Math.max(0.4, Py * forceScale), 0.34, 0.2);

    if (onTelemetry) {
      onTelemetry({
        P: P.toFixed(2),
        Px: Px.toFixed(2),
        Py: Py.toFixed(2),
        N: N.toFixed(2),
        Fms: Fms.toFixed(2),
        FmsMax: physicsState.FmsMax.toFixed(2),
        muStatic: physicsState.muS.toFixed(2),
        muKinetic: physicsState.muK.toFixed(2),
        a: a.toFixed(2),
        v: velocity.toFixed(2),
        status
      });
    }
  }

  computePhysics();
  syncBlockAndVectors();

  const inspector = attachPartInspector({
    container,
    domElement: renderer.domElement,
    camera,
    getParts: () => [
      {
        object: blockMesh,
        title: () => `KHỐI VẬT · m = ${params.mass} kg`,
        desc: () => `Chịu trọng lực P = ${physicsState.P.toFixed(1)} N, phản lực N = ${physicsState.N.toFixed(1)} N và ma sát F_ms = ${physicsState.Fms.toFixed(1)} N. Trạng thái: ${physicsState.status}.`,
        actionHint: () => params.showComponents ? '👆 Click để ẩn thành phần Pₓ, Pᵧ' : '👆 Click để hiện thành phần Pₓ, Pᵧ',
        onClick: () => {
          params.showComponents = !params.showComponents;
          computePhysics();
          syncBlockAndVectors();
          notifyParamsChanged(container, params);
        }
      },
      {
        objects: [rampDeck, wedgeMesh].filter(Boolean),
        title: () => `MẶT PHẲNG NGHIÊNG · α = ${params.angle}°`,
        desc: `Tăng góc nghiêng α làm lực kéo dọc dốc Pₓ = mg·sin(α) tăng. Vật trượt khi Pₓ vượt lực ma sát nghỉ cực đại μₛ·N.`
      }
    ]
  });

  const clock = new THREE.Clock();
  let animId = null;

  function animate() {
    animId = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);

    if (isPlaying && physicsState.a > 0) {
      const stepDt = dt * timeScale;
      // Phương trình động học trượt đều có gia tốc: v = v + a*dt ; s = s + v*dt
      velocity += physicsState.a * stepDt;
      slideDist += velocity * stepDt * 0.45;
      const maxSlide = RAMP_LEN - 3.0;
      if (slideDist >= maxSlide) {
        slideDist = 0;
        velocity = 0;
      }
      syncBlockAndVectors();
    }

    controls.update();
    const tags = [
      {
        id: 'block',
        label: `VẬT m = ${params.mass} kg`,
        pos: new THREE.Vector3(tipPos.center.x - 1.15, tipPos.center.y + 1.1, 0)
      },
      {
        id: 'accel',
        label: `a = ${physicsState.a.toFixed(2)} m/s²`,
        pos: new THREE.Vector3(tipPos.center.x + 1.65, tipPos.center.y + 1.25, 0),
        variant: 'readout'
      },
      {
        id: 'angle',
        label: `GÓC α = ${params.angle}°`,
        pos: new THREE.Vector3(3.4, 0.55, 1.9)
      },
      {
        id: 'vecP',
        label: 'P',
        pos: tipPos.P,
        variant: 'accent'
      },
      {
        id: 'vecN',
        label: 'N',
        pos: tipPos.N,
        variant: 'accent'
      }
    ];
    if (tipPos.showFms) {
      tags.push({
        id: 'vecFms',
        label: 'F_ms',
        pos: new THREE.Vector3(tipPos.Fms.x - 0.35, tipPos.Fms.y + 0.15, tipPos.Fms.z),
        variant: 'accent'
      });
    }
    rig.updateCallouts(tags);
    renderer.render(scene, camera);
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
      if ('mu' in next && !('muStatic' in next)) {
        next.muStatic = next.mu;
        if (!('muKinetic' in next)) next.muKinetic = Number((next.mu * 0.75).toFixed(2));
      }
      Object.assign(params, next);
      if ('muStatic' in next) {
        params.mu = params.muStatic;
      }
      // Luôn giữ μ_k ≤ μ_s dù kéo thanh trượt nào
      if (params.muKinetic > params.muStatic) {
        params.muKinetic = params.muStatic;
      }
      slideDist = 0;
      velocity = 0;
      computePhysics();
      syncBlockAndVectors();
    },
    getParams: () => ({ ...params }),
    getTelemetry: () => ({
      P: physicsState.P.toFixed(2),
      Px: physicsState.Px.toFixed(2),
      Py: physicsState.Py.toFixed(2),
      N: physicsState.N.toFixed(2),
      Fms: physicsState.Fms.toFixed(2),
      FmsMax: physicsState.FmsMax.toFixed(2),
      muStatic: physicsState.muS.toFixed(2),
      muKinetic: physicsState.muK.toFixed(2),
      a: physicsState.a.toFixed(2),
      v: velocity.toFixed(2),
      status: physicsState.status
    }),
    setTimeScale: (scale) => { timeScale = Math.max(0.1, Number(scale) || 1); },
    step: (dtSec = 0.05) => {
      isPlaying = false;
      if (physicsState.a > 0) {
        velocity += physicsState.a * dtSec;
        slideDist += velocity * dtSec * 0.45;
        if (slideDist >= RAMP_LEN - 3.0) { slideDist = 0; velocity = 0; }
        syncBlockAndVectors();
      }
    },
    getCanvas: () => renderer.domElement,
    play: () => { isPlaying = true; },
    pause: () => { isPlaying = false; },
    togglePlay: () => { isPlaying = !isPlaying; return isPlaying; },
    reset: () => {
      slideDist = 0;
      velocity = 0;
      isPlaying = true;
      syncBlockAndVectors();
    },
    resetCamera: () => rig.resetCamera(),
    dispose: () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      inspector.dispose();
      rig.dispose();
      controls.dispose();
      disposeSceneResources(scene, renderer);
    }
  };
}
