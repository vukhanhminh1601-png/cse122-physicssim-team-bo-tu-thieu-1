/**
 * js/modules/sim-hero-3d.js
 * Mô phỏng 3D tương tác trên Trang chủ (index.html) với 2 chế độ:
 * 1) Mô hình Nguyên tử Bohr 3D (hạt nhân proton/neutron + quỹ đạo electron phát sáng)
 * 2) Con lắc Newton 3D (bảo toàn động lượng và động năng trong va chạm đàn hồi)
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

import { disposeSceneResources } from './sim-style-3d.js';

export function createHeroSim(container, initialMode = 'atom') {
  // 1. Khởi tạo Scene, Camera và WebGLRenderer
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070d1b);

  const width = container.clientWidth || 520;
  const height = container.clientHeight || 420;

  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.set(0, 2.2, 8.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  // Điều khiển xoay/phóng to camera bằng chuột
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 4;
  controls.maxDistance = 16;

  // 2. Hệ thống ánh sáng phòng thí nghiệm
  const ambient = new THREE.AmbientLight(0xcbd5e1, 0.65);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.3);
  keyLight.position.set(6, 10, 8);
  keyLight.castShadow = true;
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0x38bdf8, 2.2, 25);
  rimLight.position.set(-5, 3, -4);
  scene.add(rimLight);

  // Nền sao hạt lượng tử nhẹ phía sau
  const starsGeo = new THREE.BufferGeometry();
  const starCount = 260;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 32;
    starPos[i * 3 + 1] = (Math.random() - 0.5) * 24;
    starPos[i * 3 + 2] = (Math.random() - 0.5) * 24 - 4;
  }
  starsGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(
    starsGeo,
    new THREE.PointsMaterial({ color: 0x60a5fa, size: 0.07, transparent: true, opacity: 0.65 })
  );
  scene.add(stars);

  // =========================================================================
  // MÔ HÌNH 1: NGUYÊN TỬ BOHR 3D (Carbon-12: 6 Proton + 6 Neutron + Electron)
  // =========================================================================
  const atomGroup = new THREE.Group();
  const nucleusGroup = new THREE.Group();
  atomGroup.add(nucleusGroup);

  const protonMat = new THREE.MeshStandardMaterial({
    color: 0xef4444, roughness: 0.25, metalness: 0.2, emissive: 0x7f1d1d, emissiveIntensity: 0.45
  });
  const neutronMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6, roughness: 0.3, metalness: 0.25, emissive: 0x1e3a8a, emissiveIntensity: 0.35
  });
  const nucleonGeo = new THREE.SphereGeometry(0.32, 24, 24);

  // Sắp xếp 12 nucleon thành cụm hạt nhân gần cầu
  const nucleonOffsets = [
    [0.24, 0.2, 0.12], [-0.26, 0.16, 0.18], [0.02, -0.26, 0.22],
    [0.22, -0.18, -0.2], [-0.24, -0.2, -0.15], [0, 0.28, -0.22],
    [0.42, -0.02, 0.02], [-0.42, 0.02, -0.02], [0.02, 0.04, 0.42],
    [-0.04, -0.04, -0.42], [0.16, 0.36, -0.02], [-0.18, -0.34, 0.04]
  ];
  nucleonOffsets.forEach((pos, idx) => {
    const mesh = new THREE.Mesh(nucleonGeo, idx % 2 === 0 ? protonMat : neutronMat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    nucleusGroup.add(mesh);
  });

  // 6 electron Carbon-12 theo cấu hình lớp Bohr: K = 2 electron (trong), L = 4 electron (ngoài)
  const electronDefs = [
    { radius: 1.75, tiltX: 0.35, tiltZ: 0.15, speed: 2.3, phase: 0, color: 0x22d3ee },
    { radius: 1.75, tiltX: 0.35, tiltZ: 0.15, speed: 2.3, phase: Math.PI, color: 0x22d3ee },
    { radius: 2.85, tiltX: -0.45, tiltZ: 0.75, speed: 1.35, phase: 0, color: 0x38bdf8 },
    { radius: 2.85, tiltX: -0.45, tiltZ: 0.75, speed: 1.35, phase: Math.PI, color: 0x38bdf8 },
    { radius: 2.85, tiltX: 0.55, tiltZ: -0.85, speed: 1.35, phase: Math.PI * 0.5, color: 0xa855f7 },
    { radius: 2.85, tiltX: 0.55, tiltZ: -0.85, speed: 1.35, phase: Math.PI * 1.5, color: 0xa855f7 }
  ];
  const orbitElectrons = [];

  electronDefs.forEach((def) => {
    const orbitPivot = new THREE.Group();
    orbitPivot.rotation.set(def.tiltX, 0, def.tiltZ);

    // Vòng quỹ đạo bằng TorusGeometry mảnh
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(def.radius, 0.022, 16, 120),
      new THREE.MeshBasicMaterial({ color: def.color, transparent: true, opacity: 0.42 })
    );
    ring.rotation.x = Math.PI / 2;
    orbitPivot.add(ring);

    // Hạt electron phát sáng
    const electron = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 20, 20),
      new THREE.MeshStandardMaterial({
        color: def.color,
        emissive: def.color,
        emissiveIntensity: 1.4,
        roughness: 0.1
      })
    );
    orbitPivot.add(electron);
    atomGroup.add(orbitPivot);
    orbitElectrons.push({ electron, radius: def.radius, speed: def.speed, phase: def.phase });
  });
  scene.add(atomGroup);

  // =========================================================================
  // MÔ HÌNH 2: CON LẮC NEWTON 3D (5 quả cầu thép va chạm đàn hồi)
  // =========================================================================
  const cradleGroup = new THREE.Group();

  // Khung kim loại dựng bằng CylinderGeometry & BoxGeometry
  const baseMesh = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.35, 2.6),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.6 })
  );
  baseMesh.position.y = -2.1;
  cradleGroup.add(baseMesh);

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.2 });
  const pillarGeo = new THREE.CylinderGeometry(0.08, 0.08, 4.0, 16);
  [[-2.4, -0.95], [2.4, -0.95], [-2.4, 0.95], [2.4, 0.95]].forEach(([px, pz]) => {
    const pillar = new THREE.Mesh(pillarGeo, frameMat);
    pillar.position.set(px, -0.1, pz);
    cradleGroup.add(pillar);
  });

  const barGeo = new THREE.CylinderGeometry(0.08, 0.08, 5.0, 16);
  [-0.95, 0.95].forEach((bz) => {
    const bar = new THREE.Mesh(barGeo, frameMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 1.85, bz);
    cradleGroup.add(bar);
  });

  // 5 con lắc treo từ thanh ngang (chiều dài dây L = 2.95)
  const ballRadius = 0.42;
  const ropeLen = 2.95;
  const ballMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0, metalness: 0.95, roughness: 0.12
  });
  const stringMat = new THREE.LineBasicMaterial({ color: 0x94a3b8 });

  const pendulums = [];
  for (let i = 0; i < 5; i++) {
    const xPos = (i - 2) * (ballRadius * 2.02);
    const pivot = new THREE.Group();
    pivot.position.set(xPos, 1.85, 0);

    // Quả cầu thép
    const ball = new THREE.Mesh(new THREE.SphereGeometry(ballRadius, 32, 32), ballMat);
    ball.position.set(0, -ropeLen, 0);
    pivot.add(ball);

    // Hai dây treo chữ V giữ quả cầu dao động trong mặt phẳng Oxy
    const sGeo1 = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, -0.95),
      new THREE.Vector3(0, -ropeLen, 0)
    ]);
    const sGeo2 = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0.95),
      new THREE.Vector3(0, -ropeLen, 0)
    ]);
    pivot.add(new THREE.Line(sGeo1, stringMat));
    pivot.add(new THREE.Line(sGeo2, stringMat));

    cradleGroup.add(pivot);
    pendulums.push(pivot);
  }
  scene.add(cradleGroup);

  // Quản lý chế độ hiển thị ('atom' | 'cradle')
  let mode = initialMode;
  function setMode(nextMode) {
    mode = nextMode === 'cradle' ? 'cradle' : 'atom';
    atomGroup.visible = mode === 'atom';
    cradleGroup.visible = mode === 'cradle';
  }
  setMode(mode);

  // Vòng lặp hoạt họa vật lý
  const clock = new THREE.Clock();
  let animId = null;

  function animate() {
    animId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    stars.rotation.y = t * 0.03;

    if (mode === 'atom') {
      // Hạt nhân tự xoay nhẹ
      nucleusGroup.rotation.y = t * 0.55;
      nucleusGroup.rotation.x = t * 0.35;

      // Chuyển động tròn đều của electron: x = R·cos(ωt + φ), z = R·sin(ωt + φ)
      orbitElectrons.forEach((item) => {
        const angle = t * item.speed + item.phase;
        item.electron.position.set(
          Math.cos(angle) * item.radius,
          0,
          Math.sin(angle) * item.radius
        );
      });
    } else {
      // Dao động điều hòa con lắc Newton với tần số góc ω = sqrt(g / L)
      const omega = Math.sqrt(9.81 / ropeLen);
      const maxAngle = 0.62; // ~35.5 độ
      const wave = Math.sin(t * omega);

      pendulums[0].rotation.z = wave < 0 ? wave * maxAngle : 0;
      pendulums[4].rotation.z = wave > 0 ? wave * maxAngle : 0;
      // Rung vi mô truyền xung lực cho 3 quả cầu giữa tại thời điểm va chạm
      const impulse = Math.exp(-Math.abs(wave) * 18) * 0.018 * Math.sign(Math.cos(t * omega));
      pendulums[1].rotation.z = impulse;
      pendulums[2].rotation.z = impulse * 0.7;
      pendulums[3].rotation.z = impulse;
    }

    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  // Tự động co giãn theo khung hình
  const resizeObserver = new ResizeObserver(() => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
  resizeObserver.observe(container);

  return {
    setMode,
    getMode: () => mode,
    resetCamera: () => {
      camera.position.set(0, 2.2, 8.2);
      controls.target.set(0, 0, 0);
      controls.update();
    },
    dispose: () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      controls.dispose();
      disposeSceneResources(scene, renderer);
    }
  };
}
