/**
 * js/modules/sim-magnetism-3d.js
 * Mô phỏng Từ học 3D (Electromagnetism & Lorentz Force) với 3 chế độ tương tác:
 * 1) 'bar'      — Nam châm thẳng, đường sức từ 3D khép kín & 12 kim la bàn định hướng theo vector lưỡng cực B.
 * 2) 'solenoid' — Ống dây Solenoid đồng, dòng điện hạt chảy dọc vòng dây & Quy tắc nắm tay phải (đảo chiều I -> kim la bàn quay 180°).
 * 3) 'lorentz'  — Hạt mang điện (Electron q < 0 / Proton q > 0) chuyển động tròn hoặc xoắn ốc trong từ trường đều B với vector v và lực Lorentz F_L = q(v × B).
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
  attachPartInspector,
  notifyParamsChanged
} from './sim-style-3d.js';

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

  const w = container.clientWidth || 720;
  const h = container.clientHeight || 500;
  const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 150);
  const DEFAULT_CAM_POS = new THREE.Vector3(0, 7.6, 11.2);
  const TOP_CAM_POS = new THREE.Vector3(0, 16, 0.01);
  const DEFAULT_TARGET = new THREE.Vector3(0, 0.6, 0);
  camera.position.copy(DEFAULT_CAM_POS);

  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.copy(DEFAULT_TARGET);
  controls.update();

  let onBenchThemeSync = null;

  // 2. Bàn kỹ thuật cel-shaded, nhãn nổi 3D & thanh điều khiển góc nhìn nhanh
  const rig = attachStudioRig({
    container,
    scene,
    camera,
    controls,
    defaultPos: DEFAULT_CAM_POS,
    topPos: TOP_CAM_POS,
    target: DEFAULT_TARGET,
    benchOptions: { size: 32, divisions: 32, floorY: -1.2 },
    onThemeChange: () => onBenchThemeSync?.()
  });

  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  // Biến hoạt họa cho từng chế độ
  let isPlaying = true;
  let timeScale = 1;
  let simTime = 0;
  let lastTelemetry = {};

  // Dữ liệu runtime dùng trong animate() & hover/click inspector
  let solenoidCurve = null;
  let solenoidBeads = [];
  let lorentzState = null;
  let hoverRefs = {};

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
    hoverRefs = {};
  }

  /**
   * Tạo 1 kim la bàn 3D đặt tại (x, y, z) chỉ theo hướng vector (dx, dz) trên mặt phẳng ngang.
   */
  function addCompass(x, y, z, dirX, dirZ) {
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.36, 0.08, 16),
      createToonMat(0x475569)
    );
    group.add(base);

    const needle = new THREE.Group();
    needle.position.y = 0.14;

    // Đầu Bắc (Đỏ) hướng +X cục bộ, đầu Nam (Trắng/Xám tương phản) hướng -X cục bộ
    const northCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.09, 0.34, 12),
      createToonMat(0xef4444)
    );
    northCone.rotation.z = -Math.PI / 2;
    northCone.position.x = 0.17;
    needle.add(northCone);

    const southCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.09, 0.34, 12),
      createToonMat(rig.isDark() ? 0xe2e8f0 : 0x94a3b8)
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
    const dark = rig.isDark();
    const loopColor = dark ? 0x2dd4bf : 0x0d9488;
    const loopMat = createToonMat(loopColor, {
      emissive: 0x0d9488,
      emissiveIntensity: dark ? (0.4 + Math.min(0.6, strength * 0.2)) : 0.15,
      transparent: true,
      opacity: dark ? 0.78 : 0.85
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
          dark ? 0x5eead4 : 0x0f766e,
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
        createToonMat(0xef4444)
      );
      northHalf.position.set(1.1, 0.4, 0);
      addCreaseLines(northHalf);

      const southHalf = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.75, 0.95),
        createToonMat(0x2563eb)
      );
      southHalf.position.set(-1.1, 0.4, 0);
      addCreaseLines(southHalf);

      const magnetShadow = createContactShadow(5.4, 2.2, 0.16);
      magnetShadow.position.set(0, -1.18, 0);

      worldGroup.add(northHalf, southHalf, magnetShadow);
      hoverRefs = { northHalf, southHalf };
      addDipoleFieldLoops(2.2, 1, params.fieldB);

      lastTelemetry = {
        B: `${params.fieldB.toFixed(2)} T`,
        forceOrFlux: `${(params.fieldB * 0.75 * 1000).toFixed(0)} mWb (S=0.75 m²)`,
        radius: 'Lưỡng cực N–S',
        direction: 'Ra Bắc (Đỏ) → Vào Nam (Xanh)',
        status: 'Nam châm thẳng & 12 Kim la bàn định hướng 3D (S = 0.75 m²)'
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
        createToonMat(0xd97706)
      );
      worldGroup.add(coilMesh);
      hoverRefs = { coilMesh };

      const coilShadow = createContactShadow(6.0, 2.8, 0.15);
      coilShadow.position.set(0, -1.18, 0);
      worldGroup.add(coilShadow);

      // Lõi ống thủy tinh trong suốt bên trong
      const coreMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(coilR - 0.12, coilR - 0.12, coilLen, 24, 1, true),
        new THREE.MeshPhysicalMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
      );
      coreMesh.rotation.z = Math.PI / 2;
      coreMesh.position.y = 0.4;
      worldGroup.add(coreMesh);

      // Các hạt dòng điện chạy dọc cuộn dây (không outline để giữ 60 FPS)
      const beadGeo = new THREE.SphereGeometry(0.115, 10, 10);
      const beadMat = createToonMat(0x0284c7, {
        emissive: 0x0284c7, emissiveIntensity: 0.35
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

      // Tính bán kính quỹ đạo Cyclotron thật theo hệ SI: R = m * v_perp / (|q| * B)
      const pitchRad = (params.pitchAngle * Math.PI) / 180;
      const vPerp = params.speedV * Math.cos(pitchRad);
      const vPara = params.speedV * Math.sin(pitchRad);
      const qSign = params.chargeQ >= 0 ? 1 : -1;
      const E_CHARGE = 1.602176634e-19;
      const M_E = 9.1093837e-31;
      const M_P = 1.6726219e-27;
      const mass = qSign > 0 ? M_P : M_E;
      const vReal = vPerp * 1e6;
      const rSiMeters = (mass * vReal) / (E_CHARGE * B);
      const isProton = qSign > 0;
      const radiusFormatted = isProton
        ? `${(rSiMeters * 100).toFixed(2)} cm`
        : `${(rSiMeters * 1e6).toFixed(1)} μm`;
      const radiusSiValue = isProton ? rSiMeters * 100 : rSiMeters * 1e6;
      const radiusUnit = isProton ? 'cm' : 'μm';

      // Bán kính hiển thị 3D: proton nặng hơn electron nên vẽ bán kính lớn hơn trực quan
      const R = isProton
        ? Math.max(1.5, Math.min(3.5, 1.35 + (0.32 * vPerp) / B))
        : Math.max(0.75, Math.min(2.1, 0.72 + (0.18 * vPerp) / B));
      // Hệ tọa độ tay phải Three.js với B = +B·ŷ:
      // v × B = (-v_z·B, 0, +v_x·B) => F_L = -q·ω·B·r_⊥. Để F_L hướng VÀO tâm thì q·ω > 0!
      const omega = (qSign * vPerp) / Math.max(0.4, R);

      // Dựng đường quỹ đạo tròn hoặc xoắn ốc 3D với bước xoắn thực theo góc nâng pitchAngle
      const pathPts = [];
      const totalPts = 160;
      const loops = Math.abs(vPara) > 0.15 ? 2.4 : 1;
      const totalAngle = loops * 2 * Math.PI;
      const omegaSign = omega >= 0 ? 1 : -1;
      const helixRise = Math.abs(vPara) > 0.15
        ? Math.min(4.8, Math.max(0.7, R * totalAngle * Math.tan(pitchRad) * 0.3))
        : 0;
      for (let i = 0; i <= totalPts; i++) {
        const u = i / totalPts;
        const theta = omegaSign * u * totalAngle;
        const y = helixRise > 0 ? -0.9 + u * helixRise : 0.7;
        pathPts.push(new THREE.Vector3(Math.cos(theta) * R, y, Math.sin(theta) * R));
      }
      const isClosedLoop = helixRise === 0;
      const pathCurve = new THREE.CatmullRomCurve3(pathPts, isClosedLoop);
      const pathTube = new THREE.Mesh(
        new THREE.TubeGeometry(pathCurve, 140, 0.045, 8, isClosedLoop),
        new THREE.MeshBasicMaterial({ color: rig.isDark() ? 0x38bdf8 : 0x0284c7, transparent: true, opacity: 0.6 })
      );
      worldGroup.add(pathTube);

      // Hạt mang điện (Proton đỏ cam q > 0 | Electron xanh ngọc q < 0)
      const particleColor = qSign > 0 ? 0xf97316 : 0x0891b2;
      const particle = new THREE.Mesh(
        new THREE.SphereGeometry(0.26, 24, 24),
        createToonMat(particleColor, {
          emissive: particleColor, emissiveIntensity: 0.28
        })
      );
      addInkOutline(particle, 1.12);
      worldGroup.add(particle);

      // Vector vận tốc v (Vàng/Cam) & Vector lực Lorentz F_L (Xanh lá) gắn trên hạt
      const arrowV = new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(), 1.6, rig.isDark() ? 0xfacc15 : 0xd97706, 0.36, 0.22);
      const arrowF = new THREE.ArrowHelper(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(), 1.5, 0x16a34a, 0.36, 0.22);
      worldGroup.add(arrowV, arrowF);

      lorentzState = { particle, arrowV, arrowF, R, omega, vPerp, vPara, B, qSign, loops, totalAngle, omegaSign, helixRise };
      simTime = 0;

      // Lực Lorentz quy đổi cấp nguyên tử: e = 1.602e-19 C, v_thực = speedV * 1e6 m/s => kết quả tính theo pN (10^-12 N)
      const fLorentzPn = (Math.abs(params.chargeQ) * E_CHARGE * vReal * B) * 1e12;
      lastTelemetry = {
        B: `${B.toFixed(2)} T (+Y)`,
        forceOrFlux: `${fLorentzPn.toFixed(2)} pN`,
        radius: radiusFormatted,
        radiusSiValue,
        radiusUnit,
        particleType: isProton ? 'proton' : 'electron',
        direction: isProton ? 'Proton (+): Cùng KĐH (từ +Y)' : 'Electron (−): Ngược KĐH (từ +Y)',
        status: helixRise > 0
          ? `Quỹ đạo xoắn ốc 3D (góc nâng ${params.pitchAngle}°, ${isProton ? 'm_p' : 'm_e'})`
          : `Quỹ đạo tròn đều Lorentz (${isProton ? 'Proton m_p ≈ 1836 m_e' : 'Electron m_e'})`
      };
    }

    if (onTelemetry) onTelemetry(lastTelemetry);
  }

  onBenchThemeSync = () => {
    rebuildScene();
    advanceFrame(0);
  };
  rebuildScene();

  const inspector = attachPartInspector({
    container,
    domElement: renderer.domElement,
    camera,
    getParts: () => {
      if (params.mode === 'bar') {
        return [
          {
            object: hoverRefs.northHalf,
            title: 'CỰC BẮC (N)',
            desc: 'Nơi các đường sức từ đi ra ngoài không gian và hướng về cực Nam (S).'
          },
          {
            object: hoverRefs.southHalf,
            title: 'CỰC NAM (S)',
            desc: 'Nơi các đường sức từ đi vào bên ngoài thanh nam châm (đầu Bắc kim la bàn chỉ về đây).'
          }
        ];
      }
      if (params.mode === 'solenoid') {
        return [
          {
            object: hoverRefs.coilMesh,
            title: () => `ỐNG DÂY SOLENOID · I = ${params.currentI} A`,
            desc: 'Tạo từ trường đều bên trong lòng ống theo quy tắc nắm tay phải (B = μ₀·N/L·I).',
            actionHint: '👆 Click trực tiếp để đảo chiều dòng điện I (la bàn quay 180°)',
            onClick: () => {
              params.currentI = params.currentI === 0 ? 8 : -params.currentI;
              rebuildScene();
              advanceFrame(0);
              notifyParamsChanged(container, params);
            }
          }
        ];
      }
      if (lorentzState?.particle) {
        return [
          {
            object: lorentzState.particle,
            title: () => params.chargeQ >= 0 ? 'PROTON (+)' : 'ELECTRON (−)',
            desc: 'Chịu lực Lorentz F_L = q(v × B) luôn vuông góc vận tốc nên bị bẻ cong thành quỹ đạo tròn hoặc xoắn ốc.',
            actionHint: '👆 Click trực tiếp để đổi Electron (−) ↔ Proton (+)',
            onClick: () => {
              params.chargeQ = params.chargeQ >= 0 ? -1 : 1;
              rebuildScene();
              advanceFrame(0);
              notifyParamsChanged(container, params);
            }
          }
        ];
      }
      return [];
    }
  });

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
      const { particle, arrowV, arrowF, R, omega, vPerp, B, qSign, totalAngle, omegaSign, helixRise } = lorentzState;
      const u = ((simTime * Math.abs(omega)) / totalAngle) % 1;
      const theta = omegaSign * u * totalAngle;
      const y = helixRise > 0 ? -0.9 + u * helixRise : 0.7;

      const pos = new THREE.Vector3(Math.cos(theta) * R, y, Math.sin(theta) * R);
      particle.position.copy(pos);

      // Vector vận tốc tiếp tuyến chính xác theo đạo hàm tham số u của đường xoắn/tròn
      const dThetaDu = omegaSign * totalAngle;
      const dxDu = -R * Math.sin(theta) * dThetaDu;
      const dyDu = helixRise;
      const dzDu = R * Math.cos(theta) * dThetaDu;
      const vVec = new THREE.Vector3(dxDu, dyDu, dzDu);
      if (vVec.lengthSq() > 1e-5) {
        arrowV.position.copy(pos);
        arrowV.setDirection(vVec.clone().normalize());
        arrowV.setLength(Math.max(0.9, Math.min(2.4, params.speedV * 0.22)), 0.34, 0.2);
      }

      // Tính trực tiếp F_L = q * (v × B) với B = (0, B, 0) -> luôn hướng vào tâm
      const vx = -R * omega * Math.sin(theta);
      const vz = R * omega * Math.cos(theta);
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
    if (params.mode === 'bar') {
      rig.updateCallouts([
        { id: 'north', label: 'CỰC BẮC (N)', pos: new THREE.Vector3(1.1, 1.25, 0) },
        { id: 'south', label: 'CỰC NAM (S)', pos: new THREE.Vector3(-1.1, 1.25, 0) },
        { id: 'fieldB', label: `B = ${params.fieldB.toFixed(2)} T`, pos: new THREE.Vector3(0, 3.25, 0), variant: 'readout' }
      ]);
    } else if (params.mode === 'solenoid') {
      const turns = Math.max(6, Math.round(params.turnsN));
      rig.updateCallouts([
        { id: 'coil', label: `SOLENOID (${turns} vòng)`, pos: new THREE.Vector3(0, 2.05, 0) },
        { id: 'curI', label: `I = ${params.currentI} A`, pos: new THREE.Vector3(-2.7, 1.35, 0), variant: 'accent' },
        { id: 'fieldB', label: `B = ${lastTelemetry.B || '0 mT'}`, pos: new THREE.Vector3(2.7, 1.35, 0), variant: 'readout' }
      ]);
    } else {
      const tags = [
        { id: 'bField', label: 'TỪ TRƯỜNG B (+Y)', pos: new THREE.Vector3(-3.4, 2.0, -2.6) },
        { id: 'lorentzVal', label: `F_L = ${lastTelemetry.forceOrFlux || '0'} · R = ${lastTelemetry.radius || '0'}`, pos: new THREE.Vector3(0, 3.1, 0), variant: 'readout' }
      ];
      if (lorentzState?.particle) {
        tags.push({
          id: 'particle',
          label: params.chargeQ >= 0 ? 'PROTON (+)' : 'ELECTRON (−)',
          pos: new THREE.Vector3(
            lorentzState.particle.position.x,
            lorentzState.particle.position.y + 0.75,
            lorentzState.particle.position.z
          ),
          variant: 'accent'
        });
      }
      rig.updateCallouts(tags);
    }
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
    resetCamera: () => rig.resetCamera(),
    dispose: () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      inspector.dispose();
      clearWorld();
      rig.dispose();
      controls.dispose();
      disposeSceneResources(scene, renderer);
    }
  };
}
