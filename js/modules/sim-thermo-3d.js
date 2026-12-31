/**
 * js/modules/sim-thermo-3d.js
 * Mô phỏng Nhiệt học 3D: Khí lý tưởng trong Xi-lanh & Chu trình Nhiệt động (Carnot).
 * - Procedural Geometry: bệ nhiệt phát sáng, xi-lanh thủy tinh trong suốt, piston di động theo thể tích V,
 *   thanh chỉ thị áp suất và 42 phân tử khí va chạm đàn hồi bên trong.
 * - Công thức vật lý:
 *     Phương trình trạng thái Clapeyron-Mendeleev: p * V = n * R * T  (R = 8.314 J/mol·K)
 *     Vận tốc căn quân phương phân tử: v_rms = sqrt(3 * R * T / M)
 *     Nội năng khí đơn nguyên tử: U = (3/2) * n * R * T
 *     Hiệu suất chu trình Carnot: H = 1 - T_lạnh / T_nóng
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

export function createThermoSim(container, initialParams = {}, onTelemetry = null) {
  const params = {
    process: 'isochoric', // 'isochoric' | 'isobaric' | 'isothermal' | 'adiabatic' | 'carnot'
    gasType: 'diatomic',  // 'diatomic' (N2: i=5, γ=1.4) | 'monatomic' (He: i=3, γ=5/3)
    temperature: 360,     // Nhiệt độ T (K) hoặc T_nóng trong chu trình Carnot
    volume: 10,           // Thể tích V (Lít: 4 -> 20 L)
    moles: 1.5,           // Số mol khí n (mol)
    coldTemp: 300,        // Nhiệt độ nguồn lạnh T2 (K) cho Carnot
    ...initialParams
  };

  const R_GAS = 8.314;
  const GAS_PROPS = {
    diatomic: { dof: 5, gamma: 1.4, molarMass: 0.028, label: 'N₂ (i=5, γ=1.40)' },
    monatomic: { dof: 3, gamma: 5 / 3, molarMass: 0.004, label: 'He (i=3, γ=1.67)' }
  };
  function getGas() {
    return GAS_PROPS[params.gasType] || GAS_PROPS.diatomic;
  }

  // 1. Khởi tạo Scene, Camera, Renderer
  const scene = new THREE.Scene();

  const w = container.clientWidth || 720;
  const h = container.clientHeight || 500;
  const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 150);
  const DEFAULT_CAM_POS = new THREE.Vector3(6.4, 5.8, 11.2);
  const TOP_CAM_POS = new THREE.Vector3(0, 15, 0.01);
  const DEFAULT_TARGET = new THREE.Vector3(-0.3, 2.75, 0);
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
    benchOptions: { size: 28, divisions: 28, floorY: 0 },
    onThemeChange: () => onBenchThemeSync?.()
  });

  // Giữ đèn nhiệt cục bộ bên trong đáy xi-lanh
  const heatLight = new THREE.PointLight(0xf97316, 1.4, 12);
  heatLight.position.set(0, 0.7, 0);
  scene.add(heatLight);

  // 3. Đế gia nhiệt & thành xi-lanh thủy tinh
  const CYL_RADIUS = 1.9;
  const CYL_HEIGHT = 5.4;
  const BASE_TOP_Y = 0.45;

  const baseStand = new THREE.Mesh(
    new THREE.CylinderGeometry(2.35, 2.55, 0.45, 36),
    createToonMat(0x475569)
  );
  baseStand.position.y = 0.225;
  addInkOutline(baseStand, 1.03);
  scene.add(baseStand);

  const baseShadow = createContactShadow(6.2, 6.2, 0.16);
  baseShadow.position.set(0, 0.015, 0);
  scene.add(baseShadow);

  // Tấm nguồn nhiệt phát sáng đổi màu theo nhiệt độ T
  const thermalPlateMat = createToonMat(0xf97316, {
    emissive: 0xea580c,
    emissiveIntensity: 0.35
  });
  const thermalPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(CYL_RADIUS - 0.04, CYL_RADIUS - 0.04, 0.12, 32),
    thermalPlateMat
  );
  thermalPlate.position.y = BASE_TOP_Y + 0.04;
  scene.add(thermalPlate);

  // Thành xi-lanh thủy tinh mở hai đầu
  const glassCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(CYL_RADIUS, CYL_RADIUS, CYL_HEIGHT, 40, 1, true),
    new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.20,
      roughness: 0.1,
      side: THREE.DoubleSide
    })
  );
  glassCylinder.position.y = BASE_TOP_Y + CYL_HEIGHT / 2;
  scene.add(glassCylinder);

  // Vòng viền trên & dưới của xi-lanh (viền mực kỹ thuật)
  const rimMat = createToonMat(0x475569);
  [BASE_TOP_Y, BASE_TOP_Y + CYL_HEIGHT].forEach((ry) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(CYL_RADIUS, 0.06, 12, 48), rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = ry;
    addInkOutline(rim, 1.05);
    scene.add(rim);
  });

  // 4. Piston di động + trục đẩy + quả nặng áp suất
  const pistonGroup = new THREE.Group();
  const pistonDisk = new THREE.Mesh(
    new THREE.CylinderGeometry(CYL_RADIUS - 0.06, CYL_RADIUS - 0.06, 0.28, 36),
    createToonMat(0x94a3b8)
  );
  addInkOutline(pistonDisk, 1.03);
  pistonGroup.add(pistonDisk);

  const pistonSeal = new THREE.Mesh(
    new THREE.TorusGeometry(CYL_RADIUS - 0.06, 0.055, 10, 36),
    createToonMat(0x1e293b)
  );
  pistonSeal.rotation.x = Math.PI / 2;
  pistonGroup.add(pistonSeal);

  const pistonRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 2.8, 16),
    createToonMat(0xcbd5e1)
  );
  pistonRod.position.y = 1.45;
  addInkOutline(pistonRod, 1.08);
  pistonGroup.add(pistonRod);

  const pistonKnob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.55, 0.22, 24),
    createToonMat(0x2563eb)
  );
  pistonKnob.position.y = 2.85;
  addInkOutline(pistonKnob, 1.06);
  pistonGroup.add(pistonKnob);
  scene.add(pistonGroup);

  // 5. Cột áp kế bên cạnh xi-lanh (chiều cao cột màu tỷ lệ thuận áp suất p)
  const gaugeBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 4.4, 0.2),
    createToonMat(0x334155)
  );
  gaugeBack.position.set(-2.9, BASE_TOP_Y + 2.2, 0);
  addCreaseLines(gaugeBack);
  scene.add(gaugeBack);

  const gaugeShadow = createContactShadow(1.2, 1.0, 0.14);
  gaugeShadow.position.set(-2.9, 0.015, 0);
  scene.add(gaugeShadow);

  const pressureBarMat = createToonMat(0x0284c7, {
    emissive: 0x0284c7,
    emissiveIntensity: 0.25
  });
  const pressureBar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1, 0.24), pressureBarMat);
  scene.add(pressureBar);

  // 6. 42 phân tử khí chuyển động nhiệt hỗn loạn (không gắn outline để giữ mượt 60 FPS)
  const MOL_COUNT = 42;
  const molGeo = new THREE.SphereGeometry(0.115, 14, 14);
  const molMat = createToonMat(0xf97316, {
    emissive: 0xea580c,
    emissiveIntensity: 0.22
  });

  const molecules = [];
  const innerR = CYL_RADIUS - 0.2;
  for (let i = 0; i < MOL_COUNT; i++) {
    const mesh = new THREE.Mesh(molGeo, molMat);
    const angle = Math.random() * Math.PI * 2;
    const rad = Math.sqrt(Math.random()) * (innerR - 0.1);
    mesh.position.set(
      Math.cos(angle) * rad,
      BASE_TOP_Y + 0.35 + Math.random() * 1.8,
      Math.sin(angle) * rad
    );

    // Hướng vận tốc ngẫu nhiên đẳng hướng trong không gian 3D
    const dir = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
    scene.add(mesh);
    molecules.push({ mesh, dir });
  }

  // Biến trạng thái mô phỏng
  let isPlaying = true;
  let timeScale = 1;
  let carnotTime = 0;
  let adiabaticRefT = params.temperature;
  let adiabaticRefV = params.volume;
  let activeT = params.temperature;
  let activeV = params.volume;
  let carnotStage = '';
  let pistonY = BASE_TOP_Y + 2.5;
  let lastTelemetry = {};

  const PROCESS_LABELS = {
    isochoric: 'Đẳng tích (V = const)',
    isobaric: 'Đẳng áp (p = const)',
    isothermal: 'Đẳng nhiệt (T = const)',
    adiabatic: 'Đoạn nhiệt (Q = 0)',
    carnot: 'Chu trình Carnot (4 kỳ)'
  };

  function getCarnotVertices() {
    const gas = getGas();
    const tHot = Math.max(params.temperature, params.coldTemp + 40);
    const tCold = Math.min(params.coldTemp, tHot - 40);
    // Đảm bảo V3/V2 = V4/V1 = (T1/T2)^(1/(γ−1)) CHÍNH XÁC để chu trình Carnot khép kín tuyệt đối
    const ratio = Math.pow(tHot / Math.max(80, tCold), 1 / (gas.gamma - 1));
    const V1 = 4.0;
    const V2 = Math.max(V1 + 1.2, Math.min(7.5, V1 * 1.45));
    const V3 = V2 * ratio;
    const V4 = V1 * ratio;
    return { tHot, tCold, V1, V2, V3, V4, gamma: gas.gamma };
  }

  /**
   * Ánh xạ nhiệt độ T (100K .. 750K) sang màu sắc vật lý trực quan.
   */
  function getTempColorHex(tempK) {
    const t = Math.max(0, Math.min(1, (tempK - 120) / 580));
    const col = new THREE.Color();
    // Lạnh: xanh dương (0.60) -> Ấm: vàng cam (0.10) -> Rất nóng: đỏ (0.01)
    col.setHSL(0.60 - t * 0.59, 0.92, rig.isDark() ? 0.54 : 0.44);
    return col;
  }

  /**
   * Tính trạng thái nhiệt động (p, V, T, U, v_rms) và cập nhật piston + màu phân tử.
   */
  function syncThermodynamics(dt = 0) {
    const gas = getGas();
    carnotStage = '';

    if (params.process === 'carnot') {
      if (isPlaying) carnotTime += dt * 0.45 * timeScale;
      const cv = getCarnotVertices();
      // 4 kỳ tách biệt chính xác theo chu trình Carnot: [0..1) 1→2, [1..2) 2→3, [2..3) 3→4, [3..4) 4→1
      const cycle = ((carnotTime % 4) + 4) % 4;
      const stage = Math.floor(cycle);
      const u = cycle - stage;

      if (stage === 0) {
        // Giãn đẳng nhiệt (T = T1)
        activeT = cv.tHot;
        activeV = cv.V1 + (cv.V2 - cv.V1) * u;
        carnotStage = '1→2: Giãn đẳng nhiệt (T₁)';
      } else if (stage === 1) {
        // Giãn đoạn nhiệt (T·V^(γ-1) = const)
        activeV = cv.V2 + (cv.V3 - cv.V2) * u;
        activeT = cv.tHot * Math.pow(cv.V2 / Math.max(0.1, activeV), cv.gamma - 1);
        carnotStage = '2→3: Giãn đoạn nhiệt (Q=0)';
      } else if (stage === 2) {
        // Nén đẳng nhiệt (T = T2)
        activeT = cv.tCold;
        activeV = cv.V3 + (cv.V4 - cv.V3) * u;
        carnotStage = '3→4: Nén đẳng nhiệt (T₂)';
      } else {
        // Nén đoạn nhiệt (T·V^(γ-1) = const)
        activeV = cv.V4 + (cv.V1 - cv.V4) * u;
        activeT = cv.tCold * Math.pow(cv.V4 / Math.max(0.1, activeV), cv.gamma - 1);
        carnotStage = '4→1: Nén đoạn nhiệt (Q=0)';
      }
    } else if (params.process === 'isobaric') {
      // Định luật Charles: V / T = const (giữ chính xác p = 450 kPa trong vật lý; chỉ kẹp visual piston)
      activeT = params.temperature;
      activeV = Math.max(0.5, (params.moles * R_GAS * activeT) / 450);
    } else if (params.process === 'adiabatic') {
      // Quá trình đoạn nhiệt: T · V^(γ - 1) = const (nén nóng lên, giãn lạnh đi)
      activeV = Math.max(4, Math.min(20, params.volume));
      const rawT = adiabaticRefT * Math.pow(adiabaticRefV / activeV, gas.gamma - 1);
      activeT = Math.max(80, Math.min(1200, rawT));
    } else {
      activeT = params.temperature;
      activeV = params.volume;
    }

    // Chuyển đổi thể tích V sang chiều cao piston hiển thị [1.05..4.8]
    // Ở Carnot khi tỉ số thể tích lớn (T1/T2 cao), dùng thang logarit để cả 4 kỳ chuyển động rõ ràng
    let volRatio;
    if (params.process === 'carnot') {
      const cv = getCarnotVertices();
      volRatio = Math.log(Math.max(cv.V1, activeV) / cv.V1) / Math.max(1e-6, Math.log(cv.V3 / cv.V1));
    } else {
      volRatio = (activeV - 4) / 16;
    }
    volRatio = Math.max(0, Math.min(1, volRatio));
    const chamberHeight = 1.05 + volRatio * 3.75;
    pistonY = BASE_TOP_Y + chamberHeight;
    pistonGroup.position.y = pistonY + 0.14;

    // Phương trình trạng thái khí lý tưởng: p (kPa) = n * R * T / V(L)
    const pressureKpa = (params.moles * R_GAS * activeT) / Math.max(0.5, activeV);
    // Nội năng khí lý tưởng: U = (i / 2) * n * R * T  (i = 5 cho N2 lưỡng nguyên tử, i = 3 cho He đơn nguyên tử)
    const internalEnergyKj = ((gas.dof / 2) * params.moles * R_GAS * activeT) / 1000;
    const vRms = Math.sqrt((3 * R_GAS * activeT) / gas.molarMass);

    // Cập nhật cột đo áp suất bên trái
    const barH = Math.max(0.2, Math.min(4.2, (pressureKpa / 1400) * 4.2));
    pressureBar.scale.y = barH;
    pressureBar.position.set(-2.9, BASE_TOP_Y + barH / 2 + 0.1, 0.05);

    // Cập nhật màu nhiệt cho phân tử & tấm gia nhiệt
    const tempColor = getTempColorHex(activeT);
    molMat.color.copy(tempColor);
    molMat.emissive.copy(tempColor);
    thermalPlateMat.color.copy(tempColor);
    thermalPlateMat.emissive.copy(tempColor);
    heatLight.color.copy(tempColor);
    heatLight.intensity = 0.8 + Math.min(2.4, activeT / 280);

    const tHotEff = Math.max(params.temperature, params.coldTemp + 40);
    const tColdEff = Math.min(params.coldTemp, tHotEff - 40);
    const eff = params.process === 'carnot'
      ? `${(((tHotEff - tColdEff) / tHotEff) * 100).toFixed(1)}%`
      : '—';

    let statusText = `${PROCESS_LABELS[params.process] || 'Khí lý tưởng'} • p = ${pressureKpa.toFixed(1)} kPa`;
    if (params.process === 'carnot') {
      statusText = `Carnot (${carnotStage}) • H = ${eff}`;
    } else if (params.process === 'adiabatic') {
      statusText = `Đoạn nhiệt (γ=${gas.gamma.toFixed(2)}) • T = ${activeT.toFixed(0)} K`;
    }

    lastTelemetry = {
      P: pressureKpa.toFixed(1),
      T: activeT.toFixed(0),
      V: activeV.toFixed(1),
      U: internalEnergyKj.toFixed(2),
      vRms: vRms.toFixed(0),
      efficiency: eff,
      gamma: gas.gamma,
      dof: gas.dof,
      gasLabel: gas.label,
      carnotStage,
      pvPoint: { V: activeV, P: pressureKpa },
      carnotVertices: params.process === 'carnot' ? getCarnotVertices() : null,
      adiabaticRef: params.process === 'adiabatic' ? { T: adiabaticRefT, V: adiabaticRefV } : null,
      status: statusText
    };
    if (onTelemetry) onTelemetry(lastTelemetry);
  }

  onBenchThemeSync = () => syncThermodynamics(0);
  syncThermodynamics(0);

  const inspector = attachPartInspector({
    container,
    domElement: renderer.domElement,
    camera,
    getParts: () => [
      {
        object: pistonGroup,
        title: () => `PISTON DI ĐỘNG · V = ${activeV.toFixed(1)} L`,
        desc: 'Đóng kín xi-lanh và thay đổi thể tích V. Khi khí giãn nở đẩy piston đi lên là khí đang sinh công cơ học.'
      },
      {
        objects: [baseStand, thermalPlate],
        title: () => `NGUỒN NHIỆT · T = ${activeT.toFixed(0)} K`,
        desc: `Cung cấp hoặc thu nhiệt năng. Nhiệt độ T càng cao thì phân tử chuyển động càng nhanh (v_rms = ${lastTelemetry.vRms || 0} m/s).`
      },
      {
        objects: [gaugeBack, pressureBar],
        title: () => `CỘT ÁP KẾ · p = ${lastTelemetry.P || 0} kPa`,
        desc: 'Đo áp suất do hàng tỷ phân tử khí va chạm liên tục vào thành xi-lanh theo phương trình pV = nRT.'
      }
    ]
  });

  const clock = new THREE.Clock();
  let animId = null;

  function animate() {
    animId = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);

    if (isPlaying && params.process === 'carnot') {
      syncThermodynamics(dt);
    }

    if (isPlaying) {
      // Tốc độ phân tử 3D tỷ lệ với √(T/M) nên khí He (M=4) chuyển động nhanh hơn rõ rệt so với N₂ (M=28)
      const gas = getGas();
      const massFactor = Math.min(2.1, Math.sqrt(0.028 / gas.molarMass));
      const speed3D = (0.85 + Math.sqrt(Math.max(50, activeT)) * 0.2) * massFactor;
      const stepDt = dt * timeScale;
      const minY = BASE_TOP_Y + 0.22;
      const maxY = pistonY - 0.16;

      for (let i = 0; i < molecules.length; i++) {
        const m = molecules[i];
        m.mesh.position.addScaledVector(m.dir, speed3D * stepDt);

        // Phản xạ đàn hồi với đáy xi-lanh và mặt dưới piston
        if (m.mesh.position.y < minY) {
          m.mesh.position.y = minY;
          m.dir.y = Math.abs(m.dir.y);
        } else if (m.mesh.position.y > maxY) {
          m.mesh.position.y = maxY;
          m.dir.y = -Math.abs(m.dir.y);
        }

        // Phản xạ đàn hồi với thành trụ tròn của xi-lanh
        const r = Math.hypot(m.mesh.position.x, m.mesh.position.z);
        if (r > innerR) {
          const nx = m.mesh.position.x / r;
          const nz = m.mesh.position.z / r;
          m.mesh.position.x = nx * innerR;
          m.mesh.position.z = nz * innerR;
          const dot = m.dir.x * nx + m.dir.z * nz;
          if (dot > 0) {
            m.dir.x -= 2 * dot * nx;
            m.dir.z -= 2 * dot * nz;
          }
        }
      }
    }

    controls.update();
    const tags = [
      {
        id: 'piston',
        label: `PISTON · V = ${activeV.toFixed(1)} L`,
        pos: new THREE.Vector3(0, pistonY + 1.35, 0)
      },
      {
        id: 'temp',
        label: `T = ${activeT.toFixed(0)} K`,
        pos: new THREE.Vector3(2.25, BASE_TOP_Y + 0.85, 0),
        variant: 'accent'
      },
      {
        id: 'pressure',
        label: `p = ${lastTelemetry.P || '0'} kPa`,
        pos: new THREE.Vector3(-2.9, BASE_TOP_Y + 4.5, 0),
        variant: 'readout'
      }
    ];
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

  function stepMolecules(stepDt) {
    const gas = getGas();
    const massFactor = Math.min(2.1, Math.sqrt(0.028 / gas.molarMass));
    const speed3D = (0.85 + Math.sqrt(Math.max(50, activeT)) * 0.2) * massFactor;
    const minY = BASE_TOP_Y + 0.22;
    const maxY = pistonY - 0.16;
    for (let i = 0; i < molecules.length; i++) {
      const m = molecules[i];
      m.mesh.position.addScaledVector(m.dir, speed3D * stepDt);
      if (m.mesh.position.y < minY) { m.mesh.position.y = minY; m.dir.y = Math.abs(m.dir.y); }
      else if (m.mesh.position.y > maxY) { m.mesh.position.y = maxY; m.dir.y = -Math.abs(m.dir.y); }
      const r = Math.hypot(m.mesh.position.x, m.mesh.position.z);
      if (r > innerR) {
        const nx = m.mesh.position.x / r, nz = m.mesh.position.z / r;
        m.mesh.position.x = nx * innerR; m.mesh.position.z = nz * innerR;
        const dot = m.dir.x * nx + m.dir.z * nz;
        if (dot > 0) { m.dir.x -= 2 * dot * nx; m.dir.z -= 2 * dot * nz; }
      }
    }
  }

  return {
    setParams(next) {
      const switchingToAdiabatic = next.process === 'adiabatic' && params.process !== 'adiabatic';
      Object.assign(params, next);
      if (switchingToAdiabatic || 'temperature' in next) {
        adiabaticRefT = params.temperature;
        adiabaticRefV = Math.max(4, Math.min(20, params.volume));
      }
      syncThermodynamics(0);
    },
    getParams: () => ({ ...params }),
    getTelemetry: () => ({ ...lastTelemetry }),
    setTimeScale: (scale) => { timeScale = Math.max(0.1, Number(scale) || 1); },
    step: (dtSec = 0.05) => {
      isPlaying = true;
      syncThermodynamics(dtSec);
      stepMolecules(dtSec);
      isPlaying = false;
    },
    getCanvas: () => renderer.domElement,
    play: () => { isPlaying = true; },
    pause: () => { isPlaying = false; },
    togglePlay: () => { isPlaying = !isPlaying; return isPlaying; },
    reset: () => {
      carnotTime = 0;
      adiabaticRefT = params.temperature;
      adiabaticRefV = params.volume;
      isPlaying = true;
      syncThermodynamics(0);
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
