/**
 * js/modules/sim-circuit-3d.js
 * Mô phỏng Mạch điện 3D (Định luật Ohm & Công suất tiêu thụ bóng đèn)
 * - Procedural Geometry: bảng mạch, pin trụ, công tắc gạt, điện trở vạch màu,
 *   bóng đèn sợi đốt trong suốt phát sáng theo công suất P, dây dẫn TubeGeometry,
 *   và 36 hạt electron phát sáng chuyển động dọc mạch kín.
 * - Công thức vật lý:
 *     R_tđ = R + R_đèn  (khi công tắc K đóng)
 *     I = U / R_tđ
 *     P_đèn = I^2 * R_đèn  (cường độ sáng và ánh sáng PointLight tỷ lệ thuận với P_đèn)
 *     U_R = I * R ; U_đèn = I * R_đèn
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function createCircuitSim(container, initialParams = {}, onTelemetry = null) {
  const params = {
    voltage: 12,            // Suất điện động nguồn E / U (V)
    resistance: 8,          // Biến trở R (Ω)
    bulbResistance: 6,      // Điện trở dây tóc bóng đèn R_đèn (Ω)
    internalR: 0,           // Điện trở trong của nguồn pin r (Ω)
    topology: 'series',     // 'series' (nối tiếp) | 'parallel' (song song)
    switchClosed: true,     // Trạng thái công tắc K (true = Đóng, false = Ngắt)
    showConventional: false,// false: chiều electron (- sang +), true: chiều dòng quy ước (+ sang -)
    ...initialParams
  };

  // 1. Khởi tạo Scene, Camera, Renderer
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x090f1e);

  const w = container.clientWidth || 720;
  const h = container.clientHeight || 500;
  const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 150);
  camera.position.set(0, 8.8, 10.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(0, 0.5, 0);
  controls.update();

  // 2. Ánh sáng tổng thể & ánh sáng động từ bóng đèn
  scene.add(new THREE.AmbientLight(0xcbd5e1, 0.65));
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
  dirLight.position.set(6, 14, 8);
  scene.add(dirLight);

  const bulbPointLight = new THREE.PointLight(0xfef08a, 0, 16, 1.5);
  bulbPointLight.position.set(0, 2.2, -3.2);
  scene.add(bulbPointLight);

  // 3. Bảng mạch thí nghiệm (Breadboard / Lab Bench)
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(12.6, 0.4, 8.4),
    new THREE.MeshStandardMaterial({ color: 0x132038, roughness: 0.75, metalness: 0.15 })
  );
  board.position.y = -0.2;
  scene.add(board);

  const grid = new THREE.GridHelper(12, 24, 0x334155, 0x1e293b);
  grid.position.y = 0.01;
  scene.add(grid);

  // 4. Đường dây dẫn khép kín 3D (TubeGeometry theo đường chữ nhật bo góc)
  const wirePoints = [
    new THREE.Vector3(-4.2, 0.35, 2.6),
    new THREE.Vector3(-4.2, 0.35, -3.2),
    new THREE.Vector3(4.2, 0.35, -3.2),
    new THREE.Vector3(4.2, 0.35, 2.6)
  ];
  // Tạo đường cong kín mượt cho dây dẫn và đường chạy electron
  const loopCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.2, 0.35, 2.6),
    new THREE.Vector3(-4.2, 0.35, 0),
    new THREE.Vector3(-4.2, 0.35, -3.2),
    new THREE.Vector3(0, 0.35, -3.2),
    new THREE.Vector3(4.2, 0.35, -3.2),
    new THREE.Vector3(4.2, 0.35, 0),
    new THREE.Vector3(4.2, 0.35, 2.6),
    new THREE.Vector3(0, 0.35, 2.6)
  ], true, 'catmullrom', 0.15);

  const wireMesh = new THREE.Mesh(
    new THREE.TubeGeometry(loopCurve, 128, 0.085, 12, true),
    new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.75, roughness: 0.3 })
  );
  scene.add(wireMesh);

  // 5. Nguồn Pin trụ (đặt ở cạnh trái x = -4.2) — Cực Dương (+) hướng lên -Z, Cực Âm (-) hướng +Z
  const batteryGroup = new THREE.Group();
  batteryGroup.position.set(-4.2, 0.75, 0);

  const batBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.55, 2.4, 24),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 })
  );
  batBody.rotation.x = Math.PI / 2;
  batteryGroup.add(batBody);

  // Đầu cực dương màu đỏ (+), đầu cực âm màu xanh (-)
  const posCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.56, 0.65, 24),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 })
  );
  posCap.rotation.x = Math.PI / 2;
  posCap.position.z = -0.95;
  batteryGroup.add(posCap);

  const posTip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.25, 16),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.2 })
  );
  posTip.rotation.x = Math.PI / 2;
  posTip.position.z = -1.35;
  batteryGroup.add(posTip);

  const negCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.56, 0.5, 24),
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.35 })
  );
  negCap.rotation.x = Math.PI / 2;
  negCap.position.z = 0.95;
  batteryGroup.add(negCap);
  scene.add(batteryGroup);

  // 6. Bóng đèn sợi đốt 3D (đặt ở cạnh trên z = -3.2)
  const bulbGroup = new THREE.Group();
  bulbGroup.position.set(0, 0.35, -3.2);

  const socketBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.75, 0.55, 24),
    new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.3 })
  );
  socketBase.position.y = 0.25;
  bulbGroup.add(socketBase);

  // Dây tóc phát sáng bên trong
  const filamentMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.2,
    roughness: 0.2
  });
  const filament = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 12, 24, Math.PI), filamentMat);
  filament.position.y = 1.15;
  bulbGroup.add(filament);

  // Bóng thủy tinh bán trong suốt + quầng sáng
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    emissive: 0xfde047,
    emissiveIntensity: 0,
    transparent: true,
    opacity: 0.42,
    roughness: 0.1,
    transmission: 0.2
  });
  const glassBulb = new THREE.Mesh(new THREE.SphereGeometry(0.85, 32, 32), glassMat);
  glassBulb.position.y = 1.25;
  bulbGroup.add(glassBulb);
  scene.add(bulbGroup);

  // 7. Điện trở vạch màu (đặt ở cạnh phải x = 4.2)
  const resistorGroup = new THREE.Group();
  resistorGroup.position.set(4.2, 0.55, 0);

  const resBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.38, 2.0, 20),
    new THREE.MeshStandardMaterial({ color: 0xd6b482, roughness: 0.55 })
  );
  resBody.rotation.x = Math.PI / 2;
  resistorGroup.add(resBody);

  // Bảng màu chuẩn IEC 60062 cho 4 vạch màu điện trở (0..9)
  const IEC_COLORS = [
    0x111827, // 0 Đen
    0x78350f, // 1 Nâu
    0xef4444, // 2 Đỏ
    0xf97316, // 3 Cam
    0xeab308, // 4 Vàng
    0x22c55e, // 5 Lục
    0x3b82f6, // 6 Lam
    0xa855f7, // 7 Tím
    0x64748b, // 8 Xám
    0xf8fafc  // 9 Trắng
  ];
  const resistorBands = [];
  for (let i = 0; i < 4; i++) {
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.395, 0.395, 0.14, 20),
      new THREE.MeshStandardMaterial({ color: IEC_COLORS[i + 1], roughness: 0.3 })
    );
    band.rotation.x = Math.PI / 2;
    band.position.z = -0.6 + i * 0.4;
    resistorGroup.add(band);
    resistorBands.push(band);
  }
  scene.add(resistorGroup);

  // Nhánh dây song song (chỉ hiện khi topology === 'parallel')
  const parallelGroup = new THREE.Group();
  const parCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.2, 0.35, -0.3),
    new THREE.Vector3(0, 0.35, -0.3),
    new THREE.Vector3(4.2, 0.35, -0.3)
  ]);
  const parWire = new THREE.Mesh(
    new THREE.TubeGeometry(parCurve, 32, 0.065, 10, false),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.7, roughness: 0.3 })
  );
  parallelGroup.add(parWire);
  const parLoopCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.2, 0.35, 2.6),
    new THREE.Vector3(-4.2, 0.35, -0.3),
    new THREE.Vector3(0, 0.35, -0.3),
    new THREE.Vector3(4.2, 0.35, -0.3),
    new THREE.Vector3(4.2, 0.35, 2.6),
    new THREE.Vector3(0, 0.35, 2.6)
  ], true, 'catmullrom', 0.15);
  scene.add(parallelGroup);
  parallelGroup.visible = false;

  // Cập nhật 4 vạch màu theo giá trị điện trở R (Ω) thực tế
  function syncResistorColorBands(ohmVal) {
    const val = Math.max(1, Math.min(99, Math.round(ohmVal)));
    const tens = Math.floor(val / 10);
    const ones = val % 10;
    // Nếu R < 10Ω thì dùng vạch vàng (nhân 0.1), còn ≥ 10Ω dùng vạch đen (nhân 1)
    if (val < 10) {
      resistorBands[0].material.color.setHex(IEC_COLORS[ones]);
      resistorBands[1].material.color.setHex(IEC_COLORS[0]);
      resistorBands[2].material.color.setHex(0xfacc15); // x0.1 (vàng kim)
    } else {
      resistorBands[0].material.color.setHex(IEC_COLORS[tens]);
      resistorBands[1].material.color.setHex(IEC_COLORS[ones]);
      resistorBands[2].material.color.setHex(IEC_COLORS[0]); // x1 (đen)
    }
    resistorBands[3].material.color.setHex(0xd97706); // ±5% (nhũ vàng)
  }

  // 8. Công tắc gạt K (đặt ở cạnh dưới z = 2.6)
  const switchGroup = new THREE.Group();
  switchGroup.position.set(0, 0.35, 2.6);

  const swBase = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.22, 0.9),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 })
  );
  switchGroup.add(swBase);

  const bladePivot = new THREE.Group();
  bladePivot.position.set(-0.7, 0.2, 0);
  const blade = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.1, 0.16),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.2 })
  );
  blade.position.x = 0.72;
  bladePivot.add(blade);
  switchGroup.add(bladePivot);
  scene.add(switchGroup);

  // 9. Hệ hạt tải điện (Electron màu cyan / Dòng quy ước màu vàng cam)
  const PARTICLE_COUNT = 34;
  const electronMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 1.5,
    roughness: 0.15
  });
  const electronGeo = new THREE.SphereGeometry(0.13, 14, 14);
  const particles = [];
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const p = new THREE.Mesh(electronGeo, electronMat);
    scene.add(p);
    particles.push({ mesh: p, u: i / PARTICLE_COUNT });
  }

  // Trạng thái mạch điện
  let isPlaying = true;
  let timeScale = 1;
  let circuitState = { I: 0, Ibulb: 0, Ires: 0, Rtotal: 14, Uout: 12, Uinternal: 0, Pbulb: 0, Ubulb: 0, Ures: 0 };

  /**
   * Tính toán mạch điện theo Định luật Ohm cho toàn mạch (có xét r & nối tiếp / song song).
   */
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
        Ubulb = Uout;
        Ures = Uout;
        Ibulb = Ubulb / Rb;
        Ires = Ures / R;
      } else {
        Ibulb = I;
        Ires = I;
        Ubulb = I * Rb;
        Ures = I * R;
      }
    }

    const Pbulb = Ibulb * Ibulb * Rb;
    const Ptotal = params.voltage * I;

    circuitState = { I, Ibulb, Ires, Rext, Rtotal, Uout, Uinternal, Pbulb, Ubulb, Ures, Ptotal };

    // Bật/tắt nhánh dây song song và đồng bộ vạch màu điện trở
    parallelGroup.visible = isPar;
    syncResistorColorBands(R);

    // Góc đóng/mở của cần công tắc K
    bladePivot.rotation.z = params.switchClosed ? 0 : 0.68;

    // Cập nhật độ sáng bóng đèn theo công suất P_đèn (chuẩn hóa khoảng 0..35W)
    const glowFactor = Math.min(1, Pbulb / 24);
    filamentMat.emissiveIntensity = params.switchClosed && Pbulb > 0.05 ? 0.4 + glowFactor * 4.2 : 0.05;
    glassMat.emissiveIntensity = params.switchClosed && Pbulb > 0.05 ? glowFactor * 1.4 : 0;
    glassMat.opacity = 0.38 + glowFactor * 0.32;
    bulbPointLight.intensity = params.switchClosed ? glowFactor * 7.5 : 0;

    // Đổi màu hạt tải điện phân biệt Electron (Cyan) vs Dòng quy ước (Amber)
    if (params.showConventional) {
      electronMat.color.setHex(0xfbbf24);
      electronMat.emissive.setHex(0xd97706);
    } else {
      electronMat.color.setHex(0x22d3ee);
      electronMat.emissive.setHex(0x06b6d4);
    }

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

    if (isPlaying) {
      stepCharges(dt * timeScale);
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
      internalR: (Number(params.internalR) || 0).toFixed(1)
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
      params.switchClosed = true;
      isPlaying = true;
      updateCircuitPhysics();
    },
    resetCamera: () => {
      camera.position.set(0, 8.8, 10.2);
      controls.target.set(0, 0.5, 0);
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
