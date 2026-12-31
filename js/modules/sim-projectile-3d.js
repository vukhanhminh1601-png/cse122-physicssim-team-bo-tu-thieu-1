/**
 * js/modules/sim-projectile-3d.js
 * Thí nghiệm 3D Ném xiên (Projectile Motion)
 * - Dựng bệ phóng, nòng pháo, quả cầu, lưới đo mét, đường quỹ đạo 3D (TubeGeometry) và 3 vector vận tốc (ArrowHelper).
 * - Công thức vật lý:
 *     Không cản không khí: x(t) = v0*cos(θ)*t ; y(t) = h0 + v0*sin(θ)*t - 0.5*g*t^2
 *     Có lực cản không khí k: a_x = -k*v*v_x ; a_y = -g - k*v*v_y (tích phân số bước nhỏ)
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  createToonMat,
  addInkOutline,
  addCreaseLines,
  createContactShadow,
  disposeSceneResources,
  attachStudioRig,
  attachPartInspector
} from './sim-style-3d.js';

export function createProjectileSim(container, initialParams = {}, onTelemetry = null) {
  const params = {
    v0: 22,       // Vận tốc ban đầu (m/s)
    angle: 45,    // Góc ném (độ)
    h0: 2,        // Độ cao bệ phóng (m)
    g: 9.81,      // Gia tốc trọng trường (m/s^2)
    drag: 0,      // Hệ số lực cản không khí (0 - 0.08)
    ...initialParams
  };

  // Tỷ lệ hiển thị 3D (1 đơn vị Three.js = 2 mét thực tế để quỹ đạo 50-80m gọn trong khung)
  const SCALE = 0.35;

  // 1. Khởi tạo Scene, Camera, Renderer
  const scene = new THREE.Scene();

  const w = container.clientWidth || 720;
  const h = container.clientHeight || 500;
  const camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 300);
  const DEFAULT_CAM_POS = new THREE.Vector3(11.5, 11.5, 29.5);
  const TOP_CAM_POS = new THREE.Vector3(9.5, 38, 0.01);
  const DEFAULT_TARGET = new THREE.Vector3(9.5, 3.0, 0);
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

  // 2. Bàn kỹ thuật cel-shaded, nhãn nổi 3D & thanh điều khiển góc nhìn nhanh
  let trajectoryMesh = null;
  let markerMat = null;
  let arrowV = null;
  let arrowVx = null;
  let arrowVy = null;
  let arrowG = null;

  function applyThemeColors(dark) {
    const trajColor = dark ? 0x38bdf8 : 0x0284c7;
    if (trajectoryMesh?.material) {
      trajectoryMesh.material.color.setHex(trajColor);
      trajectoryMesh.material.emissive?.setHex(trajColor);
    }
    if (markerMat) {
      markerMat.color.setHex(trajColor);
      markerMat.emissive?.setHex(trajColor);
    }
    arrowV?.setColor?.(dark ? 0xfacc15 : 0xd97706);
  }

  const rig = attachStudioRig({
    container,
    scene,
    camera,
    controls,
    defaultPos: DEFAULT_CAM_POS,
    topPos: TOP_CAM_POS,
    target: DEFAULT_TARGET,
    benchOptions: { size: 120, divisions: 60, centerX: 18, floorY: 0 },
    onThemeChange: applyThemeColors
  });

  // 3. Cọc mốc khoảng cách mỗi 10m dọc theo trục Ox
  markerMat = createToonMat(rig.isDark() ? 0x38bdf8 : 0x0284c7, { emissive: 0x0284c7, emissiveIntensity: 0.25 });
  for (let m = 10; m <= 90; m += 10) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.48, 10), markerMat);
    post.position.set(m * SCALE, 0.24, -1.8);
    addInkOutline(post, 1.15);
    scene.add(post);
  }

  // 4. Bệ phóng & Nòng pháo (cel-shaded + viền nét mực kỹ thuật)
  const towerMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 1, 1.4),
    createToonMat(0x64748b)
  );
  addCreaseLines(towerMesh);
  scene.add(towerMesh);
  const towerShadow = createContactShadow(2.4, 2.4, 0.16);
  towerShadow.position.set(0, 0.015, 0);
  scene.add(towerShadow);

  const cannonPivot = new THREE.Group();
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.26, 1.9, 20),
    createToonMat(0x3b82f6)
  );
  barrel.rotation.z = -Math.PI / 2;
  barrel.position.x = 0.8;
  addInkOutline(barrel, 1.08);
  cannonPivot.add(barrel);

  const wheel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.38, 0.9, 20),
    createToonMat(0x334155)
  );
  wheel.rotation.x = Math.PI / 2;
  addInkOutline(wheel, 1.07);
  cannonPivot.add(wheel);
  scene.add(cannonPivot);

  // 5. Quả cầu đạn & điểm rơi mục tiêu
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 24, 24),
    createToonMat(0xf97316, { emissive: 0xc2410c, emissiveIntensity: 0.22 })
  );
  addInkOutline(ball, 1.1);
  scene.add(ball);

  const targetRing = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.72, 32),
    new THREE.MeshBasicMaterial({ color: 0x059669, side: THREE.DoubleSide })
  );
  targetRing.rotation.x = -Math.PI / 2;
  targetRing.position.y = 0.04;
  scene.add(targetRing);

  // 6. Các vector: v tổng (vàng/cam), vx (xanh dương), vy (xanh lá) và gia tốc trọng trường g (đỏ, LUÔN hướng xuống)
  arrowV = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 2, rig.isDark() ? 0xfacc15 : 0xd97706, 0.45, 0.28);
  arrowVx = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1.5, 0x0284c7, 0.35, 0.22);
  arrowVy = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(), 1.5, 0x16a34a, 0.35, 0.22);
  arrowG = new THREE.ArrowHelper(new THREE.Vector3(0, -1, 0), new THREE.Vector3(), 1.8, 0xdc2626, 0.42, 0.26);
  scene.add(arrowV, arrowVx, arrowVy, arrowG);

  // Đường quỹ đạo 3D (TubeGeometry), quỹ đạo bóng mờ chân không (khi drag > 0) & quỹ đạo ghim so sánh
  let vacuumGhostMesh = null;
  let pinnedGhostMesh = null;
  let trajectorySamples = [];
  let maxH = 0;
  let peakX = 0;
  let totalRange = 0;
  let totalFlightTime = 0;

  // Trạng thái chuyển động
  let simTime = 0;
  let timeScale = 1;
  let isPlaying = true;
  let currentTelemetry = {};

  function integrateTrajectory(cfg) {
    const rad = (cfg.angle * Math.PI) / 180;
    let x = 0;
    let y = Math.max(0, cfg.h0);
    let vx = cfg.v0 * Math.cos(rad);
    let vy = cfg.v0 * Math.sin(rad);
    const dt = 0.01;
    let t = 0;
    const samples = [{ t, x, y, vx, vy }];
    let peak = y;
    let xAtPeak = x;

    const deriv = (cvx, cvy) => {
      const spd = Math.hypot(cvx, cvy);
      return {
        dx: cvx,
        dy: cvy,
        dvx: -cfg.drag * spd * cvx,
        dvy: -cfg.g - cfg.drag * spd * cvy
      };
    };

    // Tích phân số Runge-Kutta bậc 4 (RK4) — mở rộng tới 120s để không cắt cụt quỹ đạo trên Mặt Trăng
    while (t < 120) {
      const k1 = deriv(vx, vy);
      const k2 = deriv(vx + 0.5 * dt * k1.dvx, vy + 0.5 * dt * k1.dvy);
      const k3 = deriv(vx + 0.5 * dt * k2.dvx, vy + 0.5 * dt * k2.dvy);
      const k4 = deriv(vx + dt * k3.dvx, vy + dt * k3.dvy);

      const nx = x + (dt / 6) * (k1.dx + 2 * k2.dx + 2 * k3.dx + k4.dx);
      const ny = y + (dt / 6) * (k1.dy + 2 * k2.dy + 2 * k3.dy + k4.dy);
      const nvx = vx + (dt / 6) * (k1.dvx + 2 * k2.dvx + 2 * k3.dvx + k4.dvx);
      const nvy = vy + (dt / 6) * (k1.dvy + 2 * k2.dvy + 2 * k3.dvy + k4.dvy);
      const nt = t + dt;

      if (ny > peak) {
        peak = ny;
        xAtPeak = nx;
      }
      if (ny <= 0 && (t > 0 || vy <= 0)) {
        const frac = Math.max(0, Math.min(1, y / Math.max(1e-6, y - ny)));
        samples.push({
          t: t + dt * frac,
          x: x + (nx - x) * frac,
          y: 0,
          vx: vx + (nvx - vx) * frac,
          vy: vy + (nvy - vy) * frac
        });
        break;
      }
      x = nx; y = ny; vx = nvx; vy = nvy; t = nt;
      samples.push({ t, x, y, vx, vy });
    }
    return { samples, peak, peakX: xAtPeak };
  }

  function buildTubeFromSamples(samples, colorHex, radius, opacity) {
    if (samples.length < 2) return null;
    const last = samples[samples.length - 1];
    const pts = [];
    const stride = Math.max(1, Math.floor(samples.length / 80));
    for (let i = 0; i < samples.length; i += stride) {
      const s = samples[i];
      pts.push(new THREE.Vector3(s.x * SCALE, s.y * SCALE + 0.25, 0));
    }
    pts.push(new THREE.Vector3(last.x * SCALE, last.y * SCALE + 0.25, 0));
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, 96, radius, 8, false);
    const mat = new THREE.MeshStandardMaterial({
      color: colorHex, emissive: colorHex, emissiveIntensity: opacity * 0.65, transparent: true, opacity
    });
    return new THREE.Mesh(geo, mat);
  }

  /**
   * Tính toán toàn bộ quỹ đạo bằng RK4 bậc 4 chính xác.
   */
  function computeTrajectory() {
    const rad = (params.angle * Math.PI) / 180;
    const res = integrateTrajectory(params);
    trajectorySamples = res.samples;
    maxH = res.peak;
    peakX = res.peakX;

    const last = trajectorySamples[trajectorySamples.length - 1];
    totalRange = last.x;
    totalFlightTime = last.t;

    // Cập nhật hình học bệ phóng theo h0 và góc ném
    const hScaled = Math.max(0.25, params.h0 * SCALE);
    towerMesh.scale.y = hScaled;
    towerMesh.position.set(0, hScaled / 2, 0);
    cannonPivot.position.set(0, params.h0 * SCALE + 0.25, 0);
    cannonPivot.rotation.z = rad;

    // Đặt vòng mục tiêu tại điểm rơi
    targetRing.position.x = totalRange * SCALE;

    // Dựng lại ống đường quỹ đạo 3D chính
    if (trajectoryMesh) {
      scene.remove(trajectoryMesh);
      trajectoryMesh.geometry.dispose();
      trajectoryMesh.material.dispose();
    }
    trajectoryMesh = buildTubeFromSamples(trajectorySamples, rig.isDark() ? 0x38bdf8 : 0x0284c7, 0.068, 0.92);
    if (trajectoryMesh) scene.add(trajectoryMesh);

    // Tự động hiển thị quỹ đạo bóng mờ lý tưởng (không cản không khí) khi drag > 0 để so sánh
    if (vacuumGhostMesh) {
      scene.remove(vacuumGhostMesh);
      vacuumGhostMesh.geometry.dispose();
      vacuumGhostMesh.material.dispose();
      vacuumGhostMesh = null;
    }
    if (params.drag > 0) {
      const vac = integrateTrajectory({ ...params, drag: 0 });
      vacuumGhostMesh = buildTubeFromSamples(vac.samples, 0x64748b, 0.04, 0.48);
      if (vacuumGhostMesh) scene.add(vacuumGhostMesh);
    }
  }

  /**
   * Cập nhật vị trí quả cầu & các vector vận tốc tại thời điểm simTime.
   */
  function updateBallAtTime(tNow) {
    if (!trajectorySamples.length) return;
    const clampedT = Math.max(0, Math.min(tNow, totalFlightTime));
    const i0 = Math.max(0, Math.min(trajectorySamples.length - 2, Math.floor(clampedT / 0.01)));
    const i1 = Math.min(trajectorySamples.length - 1, i0 + 1);
    const a = trajectorySamples[i0];
    const b = trajectorySamples[i1];
    const alpha = Math.max(0, Math.min(1, (clampedT - a.t) / Math.max(1e-6, b.t - a.t)));
    const s = {
      t: a.t + (b.t - a.t) * alpha,
      x: a.x + (b.x - a.x) * alpha,
      y: a.y + (b.y - a.y) * alpha,
      vx: a.vx + (b.vx - a.vx) * alpha,
      vy: a.vy + (b.vy - a.vy) * alpha
    };
    const pos = new THREE.Vector3(s.x * SCALE, s.y * SCALE + 0.25, 0);
    ball.position.copy(pos);

    const speed = Math.hypot(s.vx, s.vy);
    const vecScale = 0.12;

    // Cập nhật ArrowHelper vector tổng v
    if (speed > 0.1) {
      arrowV.visible = true;
      arrowV.position.copy(pos);
      arrowV.setDirection(new THREE.Vector3(s.vx, s.vy, 0).normalize());
      arrowV.setLength(Math.min(5, speed * vecScale), 0.4, 0.24);
    } else {
      arrowV.visible = false;
    }

    // Vector thành phần vx
    arrowVx.visible = Math.abs(s.vx) > 0.1;
    arrowVx.position.copy(pos);
    arrowVx.setDirection(new THREE.Vector3(Math.sign(s.vx) || 1, 0, 0));
    arrowVx.setLength(Math.min(4.5, Math.abs(s.vx) * vecScale), 0.3, 0.18);

    // Vector thành phần vy (xanh lá)
    arrowVy.visible = Math.abs(s.vy) > 0.1;
    arrowVy.position.copy(pos);
    arrowVy.setDirection(new THREE.Vector3(0, Math.sign(s.vy) || 1, 0));
    arrowVy.setLength(Math.min(4.5, Math.abs(s.vy) * vecScale), 0.3, 0.18);

    // Vector môi trường trọng lực g (đỏ): luôn hướng thẳng đứng xuống dưới (0, -1, 0)
    arrowG.visible = params.g > 0;
    arrowG.position.copy(pos);
    arrowG.setDirection(new THREE.Vector3(0, -1, 0));
    arrowG.setLength(Math.max(0.7, Math.min(4.2, params.g * 0.18)), 0.42, 0.26);

    // Năng lượng quy ước cho khối lượng đơn vị m = 1 kg
    const Ek = 0.5 * speed * speed;
    const Ep = params.g * Math.max(0, s.y);
    const Etot = Ek + Ep;

    currentTelemetry = {
      t: s.t.toFixed(2),
      tNum: s.t,
      x: s.x.toFixed(2),
      y: s.y.toFixed(2),
      v: speed.toFixed(2),
      vx: s.vx.toFixed(2),
      vy: s.vy.toFixed(2),
      vyNum: s.vy,
      g: params.g.toFixed(2),
      range: totalRange.toFixed(2),
      maxHeight: maxH.toFixed(2),
      flightTime: totalFlightTime.toFixed(2),
      Ek: Ek.toFixed(1),
      Ep: Ep.toFixed(1),
      Etot: Etot.toFixed(1),
      E0: (0.5 * params.v0 * params.v0 + params.g * Math.max(0, params.h0)).toFixed(1)
    };
    if (onTelemetry) onTelemetry(currentTelemetry);
  }

  computeTrajectory();
  updateBallAtTime(0);

  const inspector = attachPartInspector({
    container,
    domElement: renderer.domElement,
    camera,
    getParts: () => [
      {
        objects: [cannonPivot, towerMesh],
        title: () => `BỆ PHÓNG · θ = ${params.angle}° · h₀ = ${params.h0} m`,
        desc: 'Đặt vận tốc ban đầu v₀, góc ném θ và độ cao ban đầu h₀ quyết định hình dạng quỹ đạo parabol.',
        actionHint: '👆 Click trực tiếp để bắn lại từ đầu',
        onClick: () => { simTime = 0; isPlaying = true; updateBallAtTime(0); }
      },
      {
        object: ball,
        title: () => `VẬT NÉM · v = ${currentTelemetry.v || '0.0'} m/s`,
        desc: 'Chịu trọng lực g luôn hướng xuống dưới (mũi tên đỏ). Vận tốc ngang vₓ giữ nguyên khi không có lực cản k.',
        actionHint: () => isPlaying ? '👆 Click để tạm dừng' : '👆 Click để tiếp tục bay',
        onClick: () => { isPlaying = !isPlaying; }
      },
      {
        object: targetRing,
        title: () => `ĐIỂM RƠI · R = ${totalRange.toFixed(1)} m`,
        desc: 'Tầm bay xa theo phương ngang — đạt cực đại gần góc θ = 45° khi h₀ = 0 và không có cản không khí.'
      }
    ]
  });

  // Vòng lặp render thời gian thực
  const clock = new THREE.Clock();
  let animId = null;

  function animate() {
    animId = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);

    if (isPlaying && totalFlightTime > 0) {
      simTime += dt * timeScale;
      // Tự động phát lặp lại sau khi chạm đất 0.9 giây để sinh viên quan sát liên tục
      if (simTime > totalFlightTime + 0.9) {
        simTime = 0;
      }
      updateBallAtTime(simTime);
    }

    controls.update();
    rig.updateCallouts([
      {
        id: 'launcher',
        label: `BỆ PHÓNG (h₀ = ${params.h0} m)`,
        pos: new THREE.Vector3(-0.6, params.h0 * SCALE + 1.5, 0)
      },
      {
        id: 'peak',
        label: `ĐỈNH H_max = ${maxH.toFixed(1)} m`,
        pos: new THREE.Vector3(peakX * SCALE, maxH * SCALE + 2.25, 0)
      },
      {
        id: 'target',
        label: `R = ${totalRange.toFixed(1)} m`,
        pos: new THREE.Vector3(totalRange * SCALE, 0.95, 0),
        variant: 'readout'
      },
      {
        id: 'ball',
        label: `v = ${currentTelemetry.v || '0.0'} m/s`,
        pos: new THREE.Vector3(ball.position.x, Math.max(0.95, ball.position.y - 0.55), 0),
        variant: 'accent'
      }
    ]);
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
      Object.assign(params, next);
      computeTrajectory();
      simTime = 0;
      updateBallAtTime(0);
    },
    getParams: () => ({ ...params }),
    getTelemetry: () => ({ ...currentTelemetry }),
    getSamples: () => trajectorySamples.filter((_, idx) => idx % Math.max(1, Math.floor(trajectorySamples.length / 60)) === 0),
    pinGhost: () => {
      if (pinnedGhostMesh) {
        scene.remove(pinnedGhostMesh);
        pinnedGhostMesh.geometry.dispose();
        pinnedGhostMesh.material.dispose();
      }
      pinnedGhostMesh = buildTubeFromSamples(trajectorySamples, 0x9333ea, 0.056, 0.62);
      if (pinnedGhostMesh) scene.add(pinnedGhostMesh);
      return { angle: params.angle, v0: params.v0, range: totalRange.toFixed(2), maxHeight: maxH.toFixed(2) };
    },
    clearGhost: () => {
      if (pinnedGhostMesh) {
        scene.remove(pinnedGhostMesh);
        pinnedGhostMesh.geometry.dispose();
        pinnedGhostMesh.material.dispose();
        pinnedGhostMesh = null;
      }
    },
    setTimeScale: (scale) => { timeScale = Math.max(0.1, Number(scale) || 1); },
    step: (dtSec = 0.05) => {
      isPlaying = false;
      if (totalFlightTime > 0) {
        simTime = Math.min(totalFlightTime, simTime + dtSec);
        updateBallAtTime(simTime);
      }
    },
    getCanvas: () => renderer.domElement,
    play: () => { isPlaying = true; },
    pause: () => { isPlaying = false; },
    togglePlay: () => { isPlaying = !isPlaying; return isPlaying; },
    reset: () => {
      simTime = 0;
      isPlaying = true;
      updateBallAtTime(0);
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
