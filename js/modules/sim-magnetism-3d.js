/**
 * js/modules/sim-magnetism-3d.js
 * Mô phỏng Từ học 3D (Electromagnetism & Lorentz Force) với 3 chế độ tương tác:
 * 1) 'bar'      — Nam châm thẳng, đường sức từ 3D khép kín & 12 kim la bàn định hướng theo vector lưỡng cực B.
 * 2) 'solenoid' — Ống dây Solenoid đồng, dòng điện hạt chảy dọc vòng dây & Quy tắc nắm tay phải (đảo chiều I -> kim la bàn quay 180°).
 * 3) 'lorentz'  — Hạt mang điện (Electron q < 0 / Proton q > 0) chuyển động tròn hoặc xoắn ốc trong từ trường đều B với vector v và lực Lorentz F_L = q(v × B).
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function createMagnetismSim(container, initialParams = {}, onTelemetry = null) {
  const params = {
    mode: 'bar',      // 'bar' | 'solenoid' | 'lorentz'
    fieldB: 1.2,      // Cảm ứng từ B (Tesla)
    currentI: 8,      // Cường độ dòng điện qua ống dây I (Ampe, có thể âm để đảo chiều)
    turnsN: 12,       // Số vòng dây Solenoid
    chargeQ: -1,      // Điện tích hạt: -1 (Electron) hoặc +1 (Proton)
    speedV: 6,        // Tốc độ hạt mang điện v (đơn vị mô phỏng)
    pitchAngle: 0,    // Góc hợp bởi v và mặt phẳng vuông góc B (độ) -> tạo quỹ đạo xoắn ốc
    ...initialParams
  };

  // 1. Khởi tạo Scene, Camera, Renderer
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x081021);

  const w = container.clientWidth || 720;
  const h = container.clientHeight || 500;
  const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 150);
  camera.position.set(0, 7.6, 11.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(0, 0.6, 0);
  controls.update();

  // 2. Ánh sáng & mặt bàn thí nghiệm
  scene.add(new THREE.AmbientLight(0xdbeafe, 0.72));
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.25);
  dirLight.position.set(8, 16, 10);
  scene.add(dirLight);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 26),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.2;
  scene.add(floor);

  const grid = new THREE.GridHelper(32, 32, 0x334155, 0x1e293b);
  grid.position.y = -1.18;
  scene.add(grid);

  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  // Biến hoạt họa cho từng chế độ
  let isPlaying = true;
  let timeScale = 1;
  let simTime = 0;
  let lastTelemetry = {};

  // Dữ liệu runtime dùng trong animate()
  let solenoidCurve = null;
  let solenoidBeads = [];
  let lorentzState = null;

  /**
   * Dọn dẹp toàn bộ hình học trong worldGroup trước khi dựng lại chế độ mới.
   */
  function clearWorld() {
    while (worldGroup.children.length > 0) {
      const obj = worldGroup.children.pop();
      obj.traverse((child) => {
        child.geometry?.dispose?.();
        if (Array.isArray(child.material)) child.material.forEach(m => m.dispose?.());
        else child.material?.dispose?.();
      });
    }
    solenoidCurve = null;
    solenoidBeads = [];
    lorentzState = null;
  }

  /**
   * Tạo 1 kim la bàn 3D đặt tại (x, y, z) chỉ theo hướng vector (dx, dz) trên mặt phẳng ngang.
   */
  function addCompass(x, y, z, dirX, dirZ) {
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.36, 0.08, 16),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
    );
    group.add(base);

    const needle = new THREE.Group();
    needle.position.y = 0.14;

    // Đầu Bắc (Đỏ) hướng +X cục bộ, đầu Nam (Trắng) hướng -X cục bộ
    const northCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.09, 0.34, 12),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.35 })
    );
    northCone.rotation.z = -Math.PI / 2;
    northCone.position.x = 0.17;
    needle.add(northCone);

    const southCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.09, 0.34, 12),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 })
    );
    southCone.rotation.z = Math.PI / 2;
    southCone.position.x = -0.17;
    needle.add(southCone);

    needle.rotation.y = Math.atan2(-dirZ, dirX);
    group.add(needle);
    worldGroup.add(group);
  }

  /**
   * Vẽ các vòng đường sức từ khép kín quanh trục X (cho Nam châm thẳng hoặc Solenoid).
   * polarity = +1 nghĩa là cực Bắc (N) nằm bên phải (+X), -1 nghĩa là cực Bắc nằm bên trái (-X).
   */
  function addDipoleFieldLoops(halfLength, polarity = 1, strength = 1.2) {
    const loopMat = new THREE.MeshStandardMaterial({
      color: 0x2dd4bf,
      emissive: 0x0d9488,
      emissiveIntensity: 0.5 + Math.min(0.8, strength * 0.25),
      transparent: true,
      opacity: 0.78
    });
    const tubeRadius = 0.025 + Math.min(0.025, strength * 0.01);

    const planes = [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4];
    const radii = [1.85, 2.95];

    planes.forEach((phi) => {
      radii.forEach((ry) => {
        const pts = [
          new THREE.Vector3(-halfLength * 0.85, 0, 0),
          new THREE.Vector3(0, 0.45, 0),
          new THREE.Vector3(halfLength * 0.85, 0, 0),
          new THREE.Vector3(halfLength + ry * 0.45, ry * 0.55, 0),
          new THREE.Vector3(0, ry, 0),
          new THREE.Vector3(-halfLength - ry * 0.45, ry * 0.55, 0)
        ];
        const curve = new THREE.CatmullRomCurve3(pts, true);
        const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, tubeRadius, 8, true), loopMat);
        tube.position.y = 0.4;
        tube.rotation.x = phi;
        worldGroup.add(tube);

        // Thêm mũi tên chỉ chiều đường sức từ (Ra Bắc -> Vào Nam ở ngoài thanh nam châm)
        const arrow = new THREE.ArrowHelper(
          new THREE.Vector3(-polarity, 0, 0),
          new THREE.Vector3(0, 0.4 + ry * Math.cos(phi), ry * Math.sin(phi)),
          0.55,
          0x5eead4,
          0.28,
          0.16
        );
        worldGroup.add(arrow);
      });
    });

    // Đặt 12 kim la bàn quanh trục X tính theo từ trường lưỡng cực B = m * (3(r·u)r - u) / r^3
    const compassCoords = [
      [-3.8, -2.0], [-1.3, -2.4], [1.3, -2.4], [3.8, -2.0],
      [-3.8, 2.0],  [-1.3, 2.4],  [1.3, 2.4],  [3.8, 2.0],
      [-5.2, 0],    [5.2, 0],     [0, -3.4],   [0, 3.4]
    ];
    compassCoords.forEach(([cx, cz]) => {
      // Cộng từ trường hai cực (+halfLength và -halfLength)
      const dxN = cx - polarity * halfLength;
      const dxS = cx + polarity * halfLength;
      const rN3 = Math.pow(dxN * dxN + cz * cz + 0.3, 1.5);
      const rS3 = Math.pow(dxS * dxS + cz * cz + 0.3, 1.5);
      const bx = dxN / rN3 - dxS / rS3;
      const bz = cz / rN3 - cz / rS3;
      addCompass(cx, -1.12, cz, bx, bz);
    });
  }

  /**
   * Dựng mô hình theo chế độ hiện tại.
   */
  function rebuildScene() {
    clearWorld();

    if (params.mode === 'bar') {
      // MÔ HÌNH 1: NAM CHÂM THẲNG & LA BÀN 3D
      const northHalf = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.75, 0.95),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 })
      );
      northHalf.position.set(1.1, 0.4, 0);

      const southHalf = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.75, 0.95),
        new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 })
      );
      southHalf.position.set(-1.1, 0.4, 0);

      worldGroup.add(northHalf, southHalf);
      addDipoleFieldLoops(2.2, 1, params.fieldB);

      lastTelemetry = {
        B: `${params.fieldB.toFixed(2)} T`,
        forceOrFlux: `${(params.fieldB * 0.75 * 1000).toFixed(0)} mWb`,
        radius: 'Lưỡng cực N–S',
        direction: 'Ra Bắc (Đỏ) → Vào Nam (Xanh)',
        status: 'Nam châm thẳng & 12 Kim la bàn định hướng 3D'
      };
    } else if (params.mode === 'solenoid') {
      // MÔ HÌNH 2: ỐNG DÂY SOLENOID & QUY TẮC NẮM TAY PHẢI
      const turns = Math.max(6, Math.round(params.turnsN));
      const coilLen = 5.2;
      const coilR = 1.05;
      const helixPts = [];
      const steps = turns * 20;

      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = -coilLen / 2 + u * coilLen;
        const ang = u * turns * Math.PI * 2;
        helixPts.push(new THREE.Vector3(x, 0.4 + Math.cos(ang) * coilR, Math.sin(ang) * coilR));
      }

      solenoidCurve = new THREE.CatmullRomCurve3(helixPts);
      const coilMesh = new THREE.Mesh(
        new THREE.TubeGeometry(solenoidCurve, steps, 0.075, 10, false),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.75, roughness: 0.25 })
      );
      worldGroup.add(coilMesh);

      // Lõi ống thủy tinh trong suốt bên trong
      const coreMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(coilR - 0.12, coilR - 0.12, coilLen, 24, 1, true),
        new THREE.MeshPhysicalMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.14, side: THREE.DoubleSide })
      );
      coreMesh.rotation.z = Math.PI / 2;
      coreMesh.position.y = 0.4;
      worldGroup.add(coreMesh);

      // Các hạt dòng điện chạy dọc cuộn dây
      const beadGeo = new THREE.SphereGeometry(0.11, 10, 10);
      const beadMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 1.4
      });
      for (let i = 0; i < 22; i++) {
        const b = new THREE.Mesh(beadGeo, beadMat);
        worldGroup.add(b);
        solenoidBeads.push({ mesh: b, u: i / 22 });
      }

      // Quy tắc nắm tay phải: I > 0 -> cực Bắc ở +X (polarity = +1); I < 0 -> đảo chiều cực Bắc sang -X
      const polarity = params.currentI >= 0 ? 1 : -1;
      // Công thức cảm ứng từ trong lòng ống dây: B = μ0 * (N / L) * |I| (giả định L_thực = 0.2 m)
      const mu0 = 4 * Math.PI * 1e-7;
      const bInsideMt = (mu0 * (turns / 0.2) * Math.abs(params.currentI)) * 1000;

      if (Math.abs(params.currentI) > 0.1) {
        addDipoleFieldLoops(coilLen / 2, polarity, Math.max(0.5, bInsideMt * 1.4));
      }

      lastTelemetry = {
        B: `${bInsideMt.toFixed(2)} mT`,
        forceOrFlux: `${(Math.abs(params.currentI) * turns).toFixed(0)} A·vòng`,
        radius: `${turns} vòng dây`,
        direction: polarity > 0 ? 'Cực Bắc bên Phải (+X)' : 'Cực Bắc bên Trái (−X)',
        status: `Ống dây Solenoid • I = ${params.currentI} A (Nắm tay phải)`
      };
    } else {
      // MÔ HÌNH 3: HẠT MANG ĐIỆN & LỰC LORENTZ F_L = q(v × B)
      const B = Math.max(0.4, params.fieldB);
      // Vùng từ trường đều B hướng thẳng đứng lên (+Y) biểu diễn bằng lưới mũi tên xanh dương
      for (let x = -3.6; x <= 3.6; x += 2.4) {
        for (let z = -3.6; z <= 3.6; z += 2.4) {
          const bArrow = new THREE.ArrowHelper(
            new THREE.Vector3(0, 1, 0),
            new THREE.Vector3(x, -1.0, z),
            2.6,
            0x3b82f6,
            0.36,
            0.2
          );
          worldGroup.add(bArrow);
        }
      }

      // Tính bán kính quỹ đạo Cyclotron: R = m * v_perp / (|q| * B)
      const pitchRad = (params.pitchAngle * Math.PI) / 180;
      const vPerp = params.speedV * Math.cos(pitchRad);
      const vPara = params.speedV * Math.sin(pitchRad);
      const qSign = params.chargeQ >= 0 ? 1 : -1;
      const R = Math.max(0.75, Math.min(3.5, (0.55 * vPerp) / B));
      // Hệ tọa độ tay phải Three.js với B = +B·ŷ:
      // v × B = (-v_z·B, 0, +v_x·B) => F_L = -q·ω·B·r_⊥. Để F_L hướng VÀO tâm thì q·ω > 0!
      const omega = (qSign * vPerp) / Math.max(0.4, R);

      // Dựng sẵn đường quỹ đạo tròn hoặc xoắn ốc 3D bằng TubeGeometry (dùng chung tham số u với animate)
      const pathPts = [];
      const totalPts = 160;
      const loops = Math.abs(vPara) > 0.15 ? 2.4 : 1;
      const totalAngle = loops * 2 * Math.PI;
      const omegaSign = omega >= 0 ? 1 : -1;
      for (let i = 0; i <= totalPts; i++) {
        const u = i / totalPts;
        const theta = omegaSign * u * totalAngle;
        const y = Math.abs(vPara) > 0.15 ? -0.7 + u * 3.8 : 0.7;
        pathPts.push(new THREE.Vector3(Math.cos(theta) * R, y, Math.sin(theta) * R));
      }
      const isClosedLoop = Math.abs(vPara) <= 0.15;
      const pathCurve = new THREE.CatmullRomCurve3(pathPts, isClosedLoop);
      const pathTube = new THREE.Mesh(
        new THREE.TubeGeometry(pathCurve, 140, 0.04, 8, isClosedLoop),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 })
      );
      worldGroup.add(pathTube);

      // Hạt mang điện (Proton đỏ cam q > 0 | Electron xanh ngọc q < 0)
      const particleColor = qSign > 0 ? 0xf97316 : 0x22d3ee;
      const particle = new THREE.Mesh(
        new THREE.SphereGeometry(0.26, 24, 24),
        new THREE.MeshStandardMaterial({
          color: particleColor, emissive: particleColor, emissiveIntensity: 1.2, roughness: 0.2
        })
      );
      worldGroup.add(particle);

      // Vector vận tốc v (Vàng) & Vector lực Lorentz F_L (Xanh lá) gắn trên hạt
      const arrowV = new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(), 1.6, 0xfacc15, 0.36, 0.22);
      const arrowF = new THREE.ArrowHelper(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(), 1.5, 0x22c55e, 0.36, 0.22);
      worldGroup.add(arrowV, arrowF);

      lorentzState = { particle, arrowV, arrowF, R, omega, vPerp, vPara, B, qSign, loops, totalAngle, omegaSign };
      simTime = 0;

      // Lực Lorentz quy đổi cấp nguyên tử: e = 1.602e-19 C, v_thực = speedV * 1e6 m/s => kết quả tính theo pN (10^-12 N)
      const E_CHARGE = 1.602e-19;
      const vReal = vPerp * 1e6;
      const fLorentzPn = (Math.abs(params.chargeQ) * E_CHARGE * vReal * B) * 1e12;
      lastTelemetry = {
        B: `${B.toFixed(2)} T (+Y)`,
        forceOrFlux: `${fLorentzPn.toFixed(2)} pN`,
        radius: `${R.toFixed(2)} m`,
        direction: qSign > 0 ? 'Proton (+): Cùng KĐH (từ +Y)' : 'Electron (−): Ngược KĐH (từ +Y)',
        status: Math.abs(vPara) > 0.15
          ? `Quỹ đạo xoắn ốc 3D (góc nâng ${params.pitchAngle}°)`
          : 'Quỹ đạo tròn đều dưới tác dụng Lực Lorentz'
      };
    }

    if (onTelemetry) onTelemetry(lastTelemetry);
  }

  rebuildScene();

  const clock = new THREE.Clock();
  let animId = null;

  function advanceFrame(stepDt) {
    simTime += stepDt;

    // Hoạt họa hạt dòng điện trong Solenoid
    if (params.mode === 'solenoid' && solenoidCurve && Math.abs(params.currentI) > 0.05) {
      const dir = params.currentI >= 0 ? 1 : -1;
      const speed = Math.min(0.65, Math.abs(params.currentI) * 0.032);
      solenoidBeads.forEach((b) => {
        b.u = (b.u + dir * speed * stepDt + 1) % 1;
        b.mesh.position.copy(solenoidCurve.getPointAt(b.u));
      });
    }

    // Hoạt họa hạt mang điện trong từ trường Lorentz (khớp 100% đường ống pathTube)
    if (params.mode === 'lorentz' && lorentzState) {
      const { particle, arrowV, arrowF, R, omega, vPerp, vPara, B, qSign, totalAngle, omegaSign } = lorentzState;
      const u = ((simTime * Math.abs(omega)) / totalAngle) % 1;
      const theta = omegaSign * u * totalAngle;
      const y = Math.abs(vPara) > 0.15 ? -0.7 + u * 3.8 : 0.7;

      const pos = new THREE.Vector3(Math.cos(theta) * R, y, Math.sin(theta) * R);
      particle.position.copy(pos);

      // Vector vận tốc tiếp tuyến quỹ đạo: dx/dt = -R*omega*sin(theta), dz/dt = R*omega*cos(theta)
      const vx = -R * omega * Math.sin(theta);
      const vz = R * omega * Math.cos(theta);
      const vVec = new THREE.Vector3(vx, vPara * 0.7, vz);
      if (vVec.lengthSq() > 1e-5) {
        arrowV.position.copy(pos);
        arrowV.setDirection(vVec.clone().normalize());
        arrowV.setLength(Math.max(0.9, Math.min(2.4, params.speedV * 0.22)), 0.34, 0.2);
      }

      // Tính trực tiếp F_L = q * (v × B) với B = (0, B, 0) -> luôn hướng vào tâm
      const bVec = new THREE.Vector3(0, B, 0);
      const fCross = new THREE.Vector3().crossVectors(new THREE.Vector3(vx, 0, vz), bVec).multiplyScalar(qSign);
      if (fCross.lengthSq() > 1e-5) {
        arrowF.position.copy(pos);
        arrowF.setDirection(fCross.normalize());
        arrowF.setLength(Math.max(0.85, Math.min(2.2, (vPerp * B) * 0.18)), 0.34, 0.2);
      }
    }
  }

  // Đặt vị trí hạt ban đầu đúng trên quỹ đạo ngay frame 0
  advanceFrame(0);

  function animate() {
    animId = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);

    if (isPlaying) {
      advanceFrame(dt * timeScale);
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
      rebuildScene();
      advanceFrame(0);
    },
    getParams: () => ({ ...params }),
    getTelemetry: () => ({ ...lastTelemetry }),
    setTimeScale: (scale) => { timeScale = Math.max(0.1, Number(scale) || 1); },
    step: (dtSec = 0.05) => {
      isPlaying = false;
      advanceFrame(dtSec);
    },
    getCanvas: () => renderer.domElement,
    play: () => { isPlaying = true; },
    pause: () => { isPlaying = false; },
    togglePlay: () => { isPlaying = !isPlaying; return isPlaying; },
    reset: () => {
      simTime = 0;
      isPlaying = true;
      rebuildScene();
      advanceFrame(0);
    },
    resetCamera: () => {
      camera.position.set(0, 7.6, 11.2);
      controls.target.set(0, 0.6, 0);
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
