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
  scene.background = new THREE.Color(0x0b1224);

  const w = container.clientWidth || 720;
  const h = container.clientHeight || 500;
  const camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 300);
  camera.position.set(14, 11, 24);

  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(8, 3, 0);
  controls.update();

  // 2. Ánh sáng
  scene.add(new THREE.AmbientLight(0xdbeafe, 0.65));
  const sun = new THREE.DirectionalLight(0xffffff, 1.35);
  sun.position.set(18, 28, 16);
  sun.castShadow = true;
  scene.add(sun);

  // 3. Mặt đất thí nghiệm & lưới chia khoảng cách
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 60),
    new THREE.MeshStandardMaterial({ color: 0x111c33, roughness: 0.88 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(18, 0, 0);
  ground.receiveShadow = true;
  scene.add(ground);

  const grid = new THREE.GridHelper(120, 60, 0x3b82f6, 0x1e293b);
  grid.position.set(18, 0.02, 0);
  scene.add(grid);

  // Cọc mốc khoảng cách mỗi 10m dọc theo trục Ox
  const markerMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.4 });
  for (let m = 10; m <= 90; m += 10) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.45, 10), markerMat);
    post.position.set(m * SCALE, 0.22, -1.8);
    scene.add(post);
  }

  // 4. Bệ phóng & Nòng pháo (Procedural Geometry)
  const towerMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 1, 1.4),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.4 })
  );
  scene.add(towerMesh);

  const cannonPivot = new THREE.Group();
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.26, 1.9, 20),
    new THREE.MeshStandardMaterial({ color: 0x60a5fa, metalness: 0.75, roughness: 0.25 })
  );
  barrel.rotation.z = -Math.PI / 2;
  barrel.position.x = 0.8;
  cannonPivot.add(barrel);

  const wheel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.38, 0.9, 20),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6 })
  );
  wheel.rotation.x = Math.PI / 2;
  cannonPivot.add(wheel);
  scene.add(cannonPivot);

  // 5. Quả cầu đạn & điểm rơi mục tiêu
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 24, 24),
    new THREE.MeshStandardMaterial({
      color: 0xf97316, emissive: 0xc2410c, emissiveIntensity: 0.55, roughness: 0.25
    })
  );
  ball.castShadow = true;
  scene.add(ball);

  const targetRing = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.7, 32),
    new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide })
  );
  targetRing.rotation.x = -Math.PI / 2;
  targetRing.position.y = 0.04;
  scene.add(targetRing);

  // 6. Các vector: v tổng (vàng), vx (xanh dương), vy (xanh lá) và gia tốc trọng trường g (đỏ, LUÔN hướng xuống)
  const arrowV = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 2, 0xfacc15, 0.45, 0.28);
  const arrowVx = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1.5, 0x38bdf8, 0.35, 0.22);
  const arrowVy = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(), 1.5, 0x22c55e, 0.35, 0.22);
  const arrowG = new THREE.ArrowHelper(new THREE.Vector3(0, -1, 0), new THREE.Vector3(), 1.8, 0xef4444, 0.42, 0.26);
  scene.add(arrowV, arrowVx, arrowVy, arrowG);

  // Đường quỹ đạo 3D (TubeGeometry), quỹ đạo bóng mờ chân không (khi drag > 0) & quỹ đạo ghim so sánh
  let trajectoryMesh = null;
  let vacuumGhostMesh = null;
  let pinnedGhostMesh = null;
  let trajectorySamples = [];
  let maxH = 0;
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

    const deriv = (cvx, cvy) => {
      const spd = Math.hypot(cvx, cvy);
      return {
        dx: cvx,
        dy: cvy,
        dvx: -cfg.drag * spd * cvx,
        dvy: -cfg.g - cfg.drag * spd * cvy
      };
    };

    // Tích phân số Runge-Kutta bậc 4 (RK4) — bảo toàn cơ năng chính xác khi drag = 0
    while (t < 25) {
      const k1 = deriv(vx, vy);
      const k2 = deriv(vx + 0.5 * dt * k1.dvx, vy + 0.5 * dt * k1.dvy);
      const k3 = deriv(vx + 0.5 * dt * k2.dvx, vy + 0.5 * dt * k2.dvy);
      const k4 = deriv(vx + dt * k3.dvx, vy + dt * k3.dvy);

      const nx = x + (dt / 6) * (k1.dx + 2 * k2.dx + 2 * k3.dx + k4.dx);
      const ny = y + (dt / 6) * (k1.dy + 2 * k2.dy + 2 * k3.dy + k4.dy);
      const nvx = vx + (dt / 6) * (k1.dvx + 2 * k2.dvx + 2 * k3.dvx + k4.dvx);
      const nvy = vy + (dt / 6) * (k1.dvy + 2 * k2.dvy + 2 * k3.dvy + k4.dvy);
      const nt = t + dt;

      if (ny > peak) peak = ny;
      if (ny <= 0 && nt > 0.02) {
        const frac = y / Math.max(1e-6, y - ny);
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
    return { samples, peak };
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
    pts.push(new THREE.Vector3(last.x * SCALE, 0.25, 0));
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
    trajectoryMesh = buildTubeFromSamples(trajectorySamples, 0x38bdf8, 0.065, 0.88);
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
      vacuumGhostMesh = buildTubeFromSamples(vac.samples, 0xe2e8f0, 0.036, 0.34);
      if (vacuumGhostMesh) scene.add(vacuumGhostMesh);
    }
  }

  /**
   * Cập nhật vị trí quả cầu & các vector vận tốc tại thời điểm simTime.
   */
  function updateBallAtTime(tNow) {
    if (!trajectorySamples.length) return;
    const clampedT = Math.min(tNow, totalFlightTime);
    const idx = Math.min(
      trajectorySamples.length - 1,
      Math.floor((clampedT / Math.max(0.001, totalFlightTime)) * (trajectorySamples.length - 1))
    );
    const s = trajectorySamples[idx];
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
      pinnedGhostMesh = buildTubeFromSamples(trajectorySamples, 0xa855f7, 0.052, 0.55);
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
    resetCamera: () => {
      camera.position.set(14, 11, 24);
      controls.target.set(8, 3, 0);
      controls.update();
    },
    dispose: () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
    }
  };
}
