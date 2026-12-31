/**
 * js/modules/sim-optics-3d.js
 * Thí nghiệm Quang học 3D: Khúc xạ tia Laser & Tán sắc ánh sáng qua Lăng kính.
 * - Dựng bàn quang học, nguồn phát laser xoay theo góc tới i1, lăng kính thủy tinh
 *   (ExtrudeGeometry thay đổi theo góc chiết quang A), đường pháp tuyến và các tia sáng 3D.
 * - Công thức vật lý:
 *     Định luật Snell tại mặt 1: n1 * sin(i1) = n2 * sin(r1)  (n1 = 1 không khí)
 *     Hệ thức lăng kính: r2 = A - r1
 *     Kiểm tra phản xạ toàn phần tại mặt 2: nếu n2 * sin(r2) > 1 => phản xạ toàn phần
 *     Ngược lại: sin(i2) = n2 * sin(r2) ; Góc lệch D = i1 + i2 - A
 *     Tán sắc ánh sáng trắng: n(λ) theo công thức Cauchy n(λ) = n0 + B * (1/λ² - 1/λ0²)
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

/**
 * Chuyển bước sóng ánh sáng khả kiến λ (400–700 nm) thành mã màu RGB hex.
 */
function wavelengthToHex(nm) {
  let r = 0, g = 0, b = 0;
  if (nm >= 380 && nm < 440) { r = -(nm - 440) / 60; g = 0; b = 1; }
  else if (nm < 490) { r = 0; g = (nm - 440) / 50; b = 1; }
  else if (nm < 510) { r = 0; g = 1; b = -(nm - 510) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; b = 0; }
  else if (nm < 645) { r = 1; g = -(nm - 645) / 65; b = 0; }
  else { r = 1; g = 0; b = 0; }

  const to255 = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));
  return (to255(r) << 16) | (to255(g) << 8) | to255(b);
}

/**
 * Tìm giao điểm của tia (origin + t*dir) với đoạn thẳng [p1, p2] trong mặt phẳng XZ.
 */
function intersectRaySegment2D(ox, oz, dx, dz, p1x, p1z, p2x, p2z) {
  const sx = p2x - p1x;
  const sz = p2z - p1z;
  const denom = dx * sz - dz * sx;
  if (Math.abs(denom) < 1e-7) return null;

  const qpx = p1x - ox;
  const qpz = p1z - oz;
  const t = (qpx * sz - qpz * sx) / denom;
  const u = (qpx * dz - qpz * dx) / denom;

  if (t > 1e-4 && u >= 0 && u <= 1) {
    return { t, x: ox + t * dx, z: oz + t * dz };
  }
  return null;
}

export function createOpticsSim(container, initialParams = {}, onTelemetry = null) {
  const params = {
    incidence: 42,      // Góc tới i1 tại mặt bên thứ nhất (độ)
    ior: 1.52,          // Chiết suất lăng kính n (Thủy tinh Crown ~ 1.52)
    apexAngle: 60,      // Góc chiết quang ở đỉnh lăng kính A (độ)
    wavelength: 532,    // Bước sóng laser đơn sắc (nm)
    whiteLight: false,  // Bật chế độ tán sắc ánh sáng trắng 7 màu
    ...initialParams
  };

  const defaultParams = { ...params };

  // 1. Khởi tạo Scene, Camera, Renderer
  const scene = new THREE.Scene();

  const w = container.clientWidth || 720;
  const h = container.clientHeight || 500;
  const camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 150);
  const DEFAULT_CAM_POS = new THREE.Vector3(0.6, 10.6, 14.2);
  const TOP_CAM_POS = new THREE.Vector3(0.8, 19, 0.01);
  const DEFAULT_TARGET = new THREE.Vector3(0.8, 0.9, 0);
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

  // 2. Phòng thí nghiệm Quang học: mặc định nền tối để tia laser & 7 màu tán sắc nổi bật nhất
  const rig = attachStudioRig({
    container,
    scene,
    camera,
    controls,
    defaultPos: DEFAULT_CAM_POS,
    topPos: TOP_CAM_POS,
    target: DEFAULT_TARGET,
    defaultDark: true,
    benchOptions: { size: 42, divisions: 42, floorY: -0.42 }
  });

  // Bàn quang học mặt tối matte có khung viền rõ nét (luôn giữ độ tương phản laser kể cả khi đổi bàn sáng)
  const table = new THREE.Mesh(
    new THREE.BoxGeometry(18, 0.4, 11),
    createToonMat(0x162235)
  );
  table.position.y = -0.2;
  addCreaseLines(table, 24, 0x38bdf8, 0.45);
  scene.add(table);

  const tableFrame = new THREE.Mesh(
    new THREE.BoxGeometry(18.5, 0.18, 11.5),
    createToonMat(0xc89563)
  );
  tableFrame.position.y = -0.34;
  addCreaseLines(tableFrame);
  scene.add(tableFrame);

  const tableShadow = createContactShadow(20.5, 13.5, 0.18);
  tableShadow.position.set(0, -0.405, 0);
  scene.add(tableShadow);

  const grid = new THREE.GridHelper(18, 36, 0x334155, 0x1e293b);
  grid.position.y = 0.01;
  scene.add(grid);

  // Màn hứng quang phổ đặt bên phải bàn quang học
  const screenBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 2.8, 7.6),
    createToonMat(0x1e293b)
  );
  screenBoard.position.set(6.8, 1.4, 0.6);
  addCreaseLines(screenBoard, 24, 0x64748b, 0.8);
  scene.add(screenBoard);

  // 3. Nguồn phát Laser 3D có chân đế (xoay quanh điểm tới trên mặt bên trái lăng kính)
  const laserGroup = new THREE.Group();
  const laserBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.28, 1.8, 20),
    createToonMat(0x475569)
  );
  laserBody.rotation.z = Math.PI / 2;
  addInkOutline(laserBody, 1.07);
  laserGroup.add(laserBody);

  const laserNozzle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.16, 0.35, 16),
    createToonMat(0x94a3b8)
  );
  laserNozzle.rotation.z = Math.PI / 2;
  laserNozzle.position.x = 1.0;
  addInkOutline(laserNozzle, 1.08);
  laserGroup.add(laserNozzle);

  const laserPost = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.1, 1.15, 12),
    createToonMat(0x334155)
  );
  laserPost.position.set(0, -0.58, 0);
  addInkOutline(laserPost, 1.12);
  laserGroup.add(laserPost);

  const laserFoot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.36, 0.1, 16),
    createToonMat(0x1e293b)
  );
  laserFoot.position.set(0, -1.1, 0);
  addInkOutline(laserFoot, 1.06);
  laserGroup.add(laserFoot);
  scene.add(laserGroup);

  // Nhóm chứa lăng kính & tia sáng (được dựng lại sạch sẽ khi thông số thay đổi)
  let prismMesh = null;
  const rayGroup = new THREE.Group();
  scene.add(rayGroup);

  const BEAM_Y = 1.15; // Độ cao mặt phẳng truyền tia laser so với bàn quang học
  let lastTelemetry = {};

  /**
   * Vẽ 1 đoạn tia sáng phát sáng (Tube/Cylinder mảnh) từ A đến B.
   */
  function addBeamSegment(pA, pB, colorHex, radius = 0.045, opacity = 0.95) {
    const dir = new THREE.Vector3().subVectors(pB, pA);
    const len = dir.length();
    if (len < 0.01) return;

    const geo = new THREE.CylinderGeometry(radius, radius, len, 10);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: opacity < 1,
      opacity
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pA).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    rayGroup.add(mesh);
  }

  /**
   * Vẽ đường pháp tuyến nét đứt tại điểm khúc xạ.
   */
  function addNormalLine(origin, normal2D) {
    const p1 = new THREE.Vector3(origin.x - normal2D.x * 1.4, BEAM_Y, origin.z - normal2D.z * 1.4);
    const p2 = new THREE.Vector3(origin.x + normal2D.x * 1.4, BEAM_Y, origin.z + normal2D.z * 1.4);
    const geo = new THREE.BufferGeometry().setFromPoints([p1, p2]);
    const mat = new THREE.LineDashedMaterial({
      color: 0x94a3b8, dashSize: 0.14, gapSize: 0.1, transparent: true, opacity: 0.7
    });
    const line = new THREE.Line(geo, mat);
    line.computeLineDistances();
    rayGroup.add(line);
  }

  /**
   * Dựng lại hình học lăng kính theo góc chiết quang A và tính đường đi toàn bộ tia sáng.
   */
  function rebuildOptics() {
    // Dọn dẹp tia cũ
    while (rayGroup.children.length > 0) {
      const child = rayGroup.children.pop();
      child.geometry?.dispose();
      child.material?.dispose();
    }
    if (prismMesh) {
      scene.remove(prismMesh);
      prismMesh.geometry?.dispose?.();
      prismMesh.material?.dispose?.();
      prismMesh = null;
    }

    // Tam giác cân đại diện tiết diện lăng kính trong mặt phẳng XZ:
    // Đỉnh trên: V0 = (0, -H/2), đáy trái V1 = (-B, +H/2), đáy phải V2 = (+B, +H/2)
    const halfA = ((params.apexAngle / 2) * Math.PI) / 180;
    const prismHeight = 3.6;
    const halfBase = prismHeight * Math.tan(halfA);
    const zTop = -prismHeight / 2;
    const zBot = prismHeight / 2;

    const V0 = { x: 0, z: zTop };
    const V1 = { x: -halfBase, z: zBot };
    const V2 = { x: halfBase, z: zBot };

    // Tạo khối lăng kính 3D bằng ExtrudeGeometry xoay nằm trên mặt bàn
    const shape = new THREE.Shape();
    shape.moveTo(V0.x, -V0.z);
    shape.lineTo(V1.x, -V1.z);
    shape.lineTo(V2.x, -V2.z);
    shape.closePath();

    const extrudeGeo = new THREE.ExtrudeGeometry(shape, { depth: 2.3, bevelEnabled: false });
    extrudeGeo.rotateX(-Math.PI / 2);

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.34,
      roughness: 0.08,
      metalness: 0.05,
      side: THREE.DoubleSide
    });
    prismMesh = new THREE.Mesh(extrudeGeo, glassMat);
    scene.add(prismMesh);

    // Viền cạnh lăng kính giúp quan sát khối 3D cực rõ
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(extrudeGeo),
      new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.7 })
    );
    rayGroup.add(edges);

    // Điểm tới I1 nằm giữa cạnh bên trái V0-V1
    const I1 = { x: (V0.x + V1.x) * 0.5, z: (V0.z + V1.z) * 0.5 };

    // Pháp tuyến hướng ra ngoài của mặt bên trái (V0 -> V1)
    const edge1 = { x: V1.x - V0.x, z: V1.z - V0.z };
    const len1 = Math.hypot(edge1.x, edge1.z);
    // Pháp tuyến hướng sang trái (-x, -z)
    const n1Out = { x: -edge1.z / len1, z: edge1.x / len1 };
    if (n1Out.x > 0) { n1Out.x *= -1; n1Out.z *= -1; }
    const n1In = { x: -n1Out.x, z: -n1Out.z };

    addNormalLine(I1, n1Out);

    // Tính vector hướng tia tới theo góc tới i1 (so với pháp tuyến n1In đi vào lăng kính)
    const i1Rad = (params.incidence * Math.PI) / 180;
    const baseAngle = Math.atan2(n1In.z, n1In.x);
    // Tia đi từ phía dưới-trái hướng lên mặt bên trái (lệch góc +i1 về phía đáy)
    const incAngle = baseAngle - i1Rad;
    const incDir = { x: Math.cos(incAngle), z: Math.sin(incAngle) };

    // Đặt nguồn laser cách điểm I1 một đoạn 4.2 đơn vị ngược chiều tia tới
    const laserOrigin = new THREE.Vector3(
      I1.x - incDir.x * 4.2,
      BEAM_Y,
      I1.z - incDir.z * 4.2
    );
    laserGroup.position.copy(laserOrigin);
    laserGroup.rotation.y = -Math.atan2(incDir.z, incDir.x);

    const pI1 = new THREE.Vector3(I1.x, BEAM_Y, I1.z);
    const incidentColor = params.whiteLight ? 0xf8fafc : wavelengthToHex(params.wavelength);
    addBeamSegment(laserOrigin, pI1, incidentColor, params.whiteLight ? 0.06 : 0.048);

    // Danh sách bước sóng cần truy vết (1 tia đơn sắc hoặc 7 tia quang phổ ánh sáng trắng)
    const raysToTrace = params.whiteLight
      ? [
          { nm: 660, color: 0xef4444 }, // Đỏ
          { nm: 610, color: 0xf97316 }, // Cam
          { nm: 580, color: 0xeab308 }, // Vàng
          { nm: 530, color: 0x22c55e }, // Lục
          { nm: 480, color: 0x06b6d4 }, // Lam
          { nm: 445, color: 0x3b82f6 }, // Chàm
          { nm: 410, color: 0xa855f7 }  // Tím
        ]
      : [{ nm: params.wavelength, color: wavelengthToHex(params.wavelength) }];

    // Pháp tuyến hướng ra ngoài của mặt bên phải (V0 -> V2)
    const edge2 = { x: V2.x - V0.x, z: V2.z - V0.z };
    const len2 = Math.hypot(edge2.x, edge2.z);
    const n2Out = { x: edge2.z / len2, z: -edge2.x / len2 };
    if (n2Out.x < 0) { n2Out.x *= -1; n2Out.z *= -1; }

    let primaryMetrics = { r1: 0, r2: 0, i2: 0, deviation: 0, tir: false, criticalAngle: 0, nEff: params.ior };

    raysToTrace.forEach((ray, idx) => {
      // Công thức tán sắc Cauchy: bước sóng ngắn (tím) có chiết suất lớn hơn bước sóng dài (đỏ)
      const lambdaUm = ray.nm / 1000;
      const dispersionShift = 0.018 * (1 / (lambdaUm * lambdaUm) - 1 / (0.55 * 0.55));
      const nGlass = Math.max(1.05, params.ior + (params.whiteLight ? dispersionShift * 2.4 : dispersionShift));

      // 1. Định luật Snell tại mặt bên thứ nhất: sin(r1) = sin(i1) / nGlass
      const sinR1 = Math.sin(i1Rad) / nGlass;
      const r1Rad = Math.asin(Math.max(-1, Math.min(1, sinR1)));

      // Hướng tia khúc xạ bên trong lăng kính (bẻ gần về pháp tuyến n1In)
      const ref1Angle = baseAngle - r1Rad;
      const ref1Dir = { x: Math.cos(ref1Angle), z: Math.sin(ref1Angle) };

      // Tìm giao điểm I2 với mặt bên phải (V0-V2) hoặc mặt đáy (V1-V2)
      let hit = intersectRaySegment2D(I1.x, I1.z, ref1Dir.x, ref1Dir.z, V0.x, V0.z, V2.x, V2.z);
      let hitRightFace = true;
      if (!hit) {
        hit = intersectRaySegment2D(I1.x, I1.z, ref1Dir.x, ref1Dir.z, V1.x, V1.z, V2.x, V2.z);
        hitRightFace = false;
      }
      if (!hit) return;

      const pI2 = new THREE.Vector3(hit.x, BEAM_Y, hit.z);
      addBeamSegment(pI1, pI2, ray.color, params.whiteLight ? 0.032 : 0.044, params.whiteLight ? 0.8 : 0.95);

      const faceNormalOut = hitRightFace ? n2Out : { x: 0, z: 1 };
      if (idx === Math.floor(raysToTrace.length / 2)) {
        addNormalLine(hit, faceNormalOut);
      }

      // 2. Tính góc tới thực tại mặt chạm thứ 2 theo tích vô hướng với pháp tuyến
      const A_rad = (params.apexAngle * Math.PI) / 180;
      const dot = ref1Dir.x * faceNormalOut.x + ref1Dir.z * faceNormalOut.z;
      const cosFace = Math.max(-1, Math.min(1, Math.abs(dot)));
      const r2Rad = hitRightFace ? (A_rad - r1Rad) : Math.acos(cosFace);
      const sinI2 = nGlass * Math.sin(Math.abs(r2Rad));

      let isTIR = false;
      let i2Rad = 0;
      let outDir = { x: 1, z: 0 };

      if (sinI2 > 1) {
        // PHẢN XẠ TOÀN PHẦN tại mặt 2 — tính tiếp giao điểm tia phản xạ với mặt còn lại
        isTIR = true;
        const reflDir = {
          x: ref1Dir.x - 2 * dot * faceNormalOut.x,
          z: ref1Dir.z - 2 * dot * faceNormalOut.z
        };
        const rLen = Math.hypot(reflDir.x, reflDir.z) || 1;
        reflDir.x /= rLen; reflDir.z /= rLen;

        const candFaces = hitRightFace
          ? [
              { a: V1, b: V2, outN: { x: 0, z: 1 } },
              { a: V0, b: V1, outN: n1Out }
            ]
          : [
              { a: V0, b: V2, outN: n2Out },
              { a: V0, b: V1, outN: n1Out }
            ];

        let hit2 = null;
        let hit2Normal = { x: 0, z: 1 };
        for (const f of candFaces) {
          const test = intersectRaySegment2D(hit.x, hit.z, reflDir.x, reflDir.z, f.a.x, f.a.z, f.b.x, f.b.z);
          if (test && (!hit2 || test.t < hit2.t)) {
            hit2 = test;
            hit2Normal = f.outN;
          }
        }

        if (hit2) {
          const pI3 = new THREE.Vector3(hit2.x, BEAM_Y, hit2.z);
          addBeamSegment(pI2, pI3, ray.color, params.whiteLight ? 0.032 : 0.044, 0.9);
          if (idx === Math.floor(raysToTrace.length / 2)) {
            addNormalLine(hit2, hit2Normal);
          }

          const cosIn = reflDir.x * hit2Normal.x + reflDir.z * hit2Normal.z;
          const sinIn = Math.sqrt(Math.max(0, 1 - cosIn * cosIn));
          const sinOut = nGlass * sinIn;

          if (sinOut <= 1 && cosIn > 0) {
            const cosOut = Math.sqrt(1 - sinOut * sinOut);
            const tRef = {
              x: nGlass * (reflDir.x - cosIn * hit2Normal.x),
              z: nGlass * (reflDir.z - cosIn * hit2Normal.z)
            };
            let exitDir2 = {
              x: tRef.x + cosOut * hit2Normal.x,
              z: tRef.z + cosOut * hit2Normal.z
            };
            const eLen = Math.hypot(exitDir2.x, exitDir2.z) || 1;
            exitDir2.x /= eLen; exitDir2.z /= eLen;
            const pEnd2 = new THREE.Vector3(hit2.x + exitDir2.x * 5.2, BEAM_Y, hit2.z + exitDir2.z * 5.2);
            addBeamSegment(pI3, pEnd2, ray.color, params.whiteLight ? 0.032 : 0.044);
            outDir = exitDir2;
          } else {
            // Tiếp tục phản xạ toàn phần trong lăng kính: giới hạn đoạn phản xạ bên trong mặt thứ 3
            const d2 = reflDir.x * hit2Normal.x + reflDir.z * hit2Normal.z;
            const refl2 = {
              x: reflDir.x - 2 * d2 * hit2Normal.x,
              z: reflDir.z - 2 * d2 * hit2Normal.z
            };
            const r2Len = Math.hypot(refl2.x, refl2.z) || 1;
            refl2.x /= r2Len; refl2.z /= r2Len;
            const allFaces = [
              { a: V0, b: V1 },
              { a: V1, b: V2 },
              { a: V0, b: V2 }
            ];
            let hit3 = null;
            for (const f of allFaces) {
              const t3 = intersectRaySegment2D(hit2.x, hit2.z, refl2.x, refl2.z, f.a.x, f.a.z, f.b.x, f.b.z);
              if (t3 && t3.t > 0.05 && (!hit3 || t3.t < hit3.t)) hit3 = t3;
            }
            const endLen = hit3 ? hit3.t : 2.2;
            const pEnd2 = new THREE.Vector3(hit2.x + refl2.x * endLen, BEAM_Y, hit2.z + refl2.z * endLen);
            addBeamSegment(pI3, pEnd2, ray.color, params.whiteLight ? 0.03 : 0.04, 0.75);
            outDir = refl2;
          }
        } else {
          outDir = reflDir;
          const pEnd = new THREE.Vector3(hit.x + outDir.x * 5.5, BEAM_Y, hit.z + outDir.z * 5.5);
          addBeamSegment(pI2, pEnd, ray.color, params.whiteLight ? 0.034 : 0.046);
        }
      } else if (hitRightFace) {
        // Khúc xạ ló ra không khí qua mặt bên phải theo Snell: sin(i2) = nGlass * sin(r2)
        i2Rad = Math.asin(Math.max(-1, Math.min(1, nGlass * Math.sin(r2Rad))));
        const outBaseAngle = Math.atan2(n2Out.z, n2Out.x);
        const exitAngle = outBaseAngle + i2Rad;
        outDir = { x: Math.cos(exitAngle), z: Math.sin(exitAngle) };

        let rayLen = 6.5;
        if (outDir.x > 0.05) {
          rayLen = Math.min(8, (6.7 - hit.x) / outDir.x);
        }
        const pEnd = new THREE.Vector3(hit.x + outDir.x * rayLen, BEAM_Y, hit.z + outDir.z * rayLen);
        addBeamSegment(pI2, pEnd, ray.color, params.whiteLight ? 0.034 : 0.046);

        if (outDir.x > 0.05 && Math.abs(pEnd.x - 6.7) < 0.2 && pEnd.z >= -3.2 && pEnd.z <= 4.4) {
          const spot = new THREE.Mesh(
            new THREE.SphereGeometry(params.whiteLight ? 0.09 : 0.13, 12, 12),
            new THREE.MeshBasicMaterial({ color: ray.color })
          );
          spot.position.copy(pEnd);
          rayGroup.add(spot);
        }
      } else {
        // Khúc xạ ló ra không khí qua mặt đáy (V1-V2) theo định luật Snell tổng quát
        const cosIn = dot;
        const sinIn = Math.sqrt(Math.max(0, 1 - cosIn * cosIn));
        const sinOut = Math.min(1, nGlass * sinIn);
        const cosOut = Math.sqrt(Math.max(0, 1 - sinOut * sinOut));
        i2Rad = Math.asin(sinOut);
        outDir = {
          x: nGlass * (ref1Dir.x - cosIn * faceNormalOut.x) + cosOut * faceNormalOut.x,
          z: nGlass * (ref1Dir.z - cosIn * faceNormalOut.z) + cosOut * faceNormalOut.z
        };
        const oLen = Math.hypot(outDir.x, outDir.z) || 1;
        outDir.x /= oLen; outDir.z /= oLen;
        const pEnd = new THREE.Vector3(hit.x + outDir.x * 5.2, BEAM_Y, hit.z + outDir.z * 5.2);
        addBeamSegment(pI2, pEnd, ray.color, params.whiteLight ? 0.034 : 0.046);
      }

      if (idx === Math.floor(raysToTrace.length / 2)) {
        const toDeg = (rad) => (rad * 180) / Math.PI;
        primaryMetrics = {
          r1: toDeg(r1Rad),
          r2: toDeg(r2Rad),
          i2: isTIR ? 0 : toDeg(i2Rad),
          deviation: isTIR || !hitRightFace ? 0 : params.incidence + toDeg(i2Rad) - params.apexAngle,
          tir: isTIR,
          hitBottomFace: !hitRightFace,
          criticalAngle: toDeg(Math.asin(Math.min(1, 1 / nGlass))),
          nEff: nGlass
        };
      }
    });

    // Dùng đúng chiết suất hiệu dụng nEff để đồng bộ 100% giữa D, D_min, đồ thị D(i1) và Tab Toán học
    const nEff = primaryMetrics.nEff || params.ior;
    const A_deg = params.apexAngle;
    const sinHalf = nEff * Math.sin((A_deg * Math.PI) / 360);
    const minDev = sinHalf <= 1 ? (2 * Math.asin(sinHalf) * 180) / Math.PI - A_deg : null;
    const i1MinDev = minDev !== null ? (A_deg + minDev) / 2 : null;
    const validRightExit = !primaryMetrics.tir && !primaryMetrics.hitBottomFace;

    lastTelemetry = {
      i1: params.incidence.toFixed(1),
      r1: primaryMetrics.r1.toFixed(1),
      r2: primaryMetrics.r2.toFixed(1),
      i2: primaryMetrics.tir ? 'Phản xạ toàn phần' : `${primaryMetrics.i2.toFixed(1)}°`,
      deviation: validRightExit ? `${primaryMetrics.deviation.toFixed(1)}°` : '—',
      deviationNum: validRightExit ? primaryMetrics.deviation : null,
      minDeviation: minDev !== null ? minDev.toFixed(1) : '—',
      i1MinDev: i1MinDev !== null ? i1MinDev.toFixed(1) : '—',
      nEff: Number(nEff.toFixed(4)),
      tir: primaryMetrics.tir,
      hitBottomFace: Boolean(primaryMetrics.hitBottomFace),
      criticalAngle: primaryMetrics.criticalAngle.toFixed(1),
      status: params.whiteLight
        ? 'Tán sắc ánh sáng trắng (7 màu)'
        : primaryMetrics.tir
          ? 'Xảy ra Phản xạ toàn phần!'
          : primaryMetrics.hitBottomFace
            ? 'Khúc xạ qua mặt đáy lăng kính'
            : `Khúc xạ đơn sắc (λ = ${params.wavelength} nm, n_eff = ${nEff.toFixed(3)})`
    };

    if (onTelemetry) onTelemetry(lastTelemetry);
  }

  rebuildOptics();

  const inspector = attachPartInspector({
    container,
    domElement: renderer.domElement,
    camera,
    getParts: () => [
      {
        object: laserGroup,
        title: () => params.whiteLight ? 'NGUỒN ÁNH SÁNG TRẮNG' : `NGUỒN LASER · λ = ${params.wavelength} nm`,
        desc: 'Phát chùm tia tới mặt bên thứ nhất của lăng kính với góc tới i₁.',
        actionHint: () => params.whiteLight ? '👆 Click để chuyển về Laser đơn sắc' : '👆 Click để bật tán sắc ánh sáng trắng 7 màu',
        onClick: () => {
          params.whiteLight = !params.whiteLight;
          rebuildOptics();
          notifyParamsChanged(container, params);
        }
      },
      {
        object: prismMesh,
        title: () => `LĂNG KÍNH · A = ${params.apexAngle}° · n = ${params.ior}`,
        desc: 'Khúc xạ tia sáng qua 2 mặt bên theo định luật Snell. Ánh sáng tím bị lệch nhiều hơn đỏ (tán sắc Cauchy).'
      },
      {
        object: screenBoard,
        title: 'MÀN HỨNG QUANG PHỔ',
        desc: 'Hiển thị vệt sáng ló ra khỏi lăng kính để đo góc lệch D hoặc quan sát dải cầu vồng 7 màu.'
      }
    ]
  });

  let animId = null;
  function animate() {
    animId = requestAnimationFrame(animate);
    controls.update();
    rig.updateCallouts([
      {
        id: 'laser',
        label: params.whiteLight ? 'ÁNH SÁNG TRẮNG' : `LASER ${params.wavelength} nm`,
        pos: new THREE.Vector3(laserGroup.position.x, laserGroup.position.y + 0.85, laserGroup.position.z),
        variant: 'accent'
      },
      {
        id: 'prism',
        label: `LĂNG KÍNH (A = ${params.apexAngle}° · n = ${params.ior})`,
        pos: new THREE.Vector3(0, 2.75, 0)
      },
      {
        id: 'screen',
        label: 'MÀN HỨNG QUANG PHỔ',
        pos: new THREE.Vector3(6.8, 3.05, 0.6)
      },
      {
        id: 'dev',
        label: lastTelemetry.tir ? 'PHẢN XẠ TOÀN PHẦN' : `GÓC LỆCH D = ${lastTelemetry.deviation || '—'}`,
        pos: new THREE.Vector3(3.2, 2.15, 1.5),
        variant: 'readout'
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
      rebuildOptics();
    },
    getParams: () => ({ ...params }),
    getTelemetry: () => ({ ...lastTelemetry }),
    setTimeScale: () => {},
    step: () => {},
    getCanvas: () => renderer.domElement,
    play: () => {},
    pause: () => {},
    togglePlay: () => true,
    reset: () => {
      Object.assign(params, defaultParams);
      rebuildOptics();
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
