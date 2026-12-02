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
    voltage: 12,            // Hiệu điện thế nguồn U (V)
    resistance: 8,          // Biến trở R (Ω)
    bulbResistance: 6,      // Điện trở dây tóc bóng đèn R_đèn (Ω)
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

  const renderer = new THREE.WebGLRenderer({ antialias: true });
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

  const bandColors = [0xef4444, 0xa855f7, 0xf97316, 0xfacc15];
  bandColors.forEach((col, i) => {
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.395, 0.395, 0.14, 20),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.3 })
    );
    band.rotation.x = Math.PI / 2;
    band.position.z = -0.6 + i * 0.4;
    resistorGroup.add(band);
  });
  scene.add(resistorGroup);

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
  let circuitState = { I: 0, Rtotal: 14, Pbulb: 0, Ubulb: 0, Ures: 0 };

  /**
   * Tính toán mạch điện theo Định luật Ohm & cập nhật trực quan đèn + công tắc.
   */
  function updateCircuitPhysics() {
    const Rtotal = Math.max(0.5, params.resistance + params.bulbResistance);
    const I = params.switchClosed ? params.voltage / Rtotal : 0;
    const Pbulb = I * I * params.bulbResistance;
    const Ubulb = I * params.bulbResistance;
    const Ures = I * params.resistance;
    const Ptotal = params.voltage * I;

    circuitState = { I, Rtotal, Pbulb, Ubulb, Ures, Ptotal };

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
        Rtotal: Rtotal.toFixed(1),
        Pbulb: Pbulb.toFixed(2),
        Ubulb: Ubulb.toFixed(2),
        Ures: Ures.toFixed(2),
        brightness: Math.round(glowFactor * 100),
        status: params.switchClosed ? 'Mạch kín (Đang dẫn điện)' : 'Mạch hở (Công tắc ngắt)'
      });
    }
  }

  updateCircuitPhysics();

  const clock = new THREE.Clock();
  let animId = null;

  function animate() {
    animId = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);

    // Tốc độ trôi hạt tỉ lệ thuận với cường độ dòng điện I
    // Chiều curve: đi qua cực dương (-Z) -> đèn -> điện trở -> công tắc -> cực âm (+Z) là chiều quy ước (+1)
    // Chiều electron thực tế đi ngược lại (-1) từ cực âm sang cực dương ở mạch ngoài
    const direction = params.showConventional ? 1 : -1;
    const driftSpeed = isPlaying && params.switchClosed ? Math.min(0.85, circuitState.I * 0.14) : 0;

    for (let i = 0; i < particles.length; i++) {
      const item = particles[i];
      item.u = (item.u + direction * driftSpeed * dt + 1) % 1;
      const pt = loopCurve.getPointAt(item.u);
      item.mesh.position.copy(pt);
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
      Rtotal: circuitState.Rtotal.toFixed(1),
      Pbulb: circuitState.Pbulb.toFixed(2),
      Ubulb: circuitState.Ubulb.toFixed(2)
    }),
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
