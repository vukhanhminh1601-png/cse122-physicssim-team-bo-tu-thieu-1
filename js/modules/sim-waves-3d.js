/**
 * js/modules/sim-waves-3d.js
 * Mô phỏng Sóng 3D (Waves & Interference) với 4 chế độ vật lý dựng hoàn toàn bằng Procedural Geometry:
 * 1) 'transverse'   — Sóng ngang truyền trên dây: y(x, t) = A·sin(kx − ωt), phần tử dao động ⊥ phương truyền.
 * 2) 'longitudinal' — Sóng dọc (Sóng âm) trong ống khí: x(x0, t) = x0 + Δx·sin(kx0 − ωt), hiển thị miền nén & miền dãn.
 * 3) 'standing'     — Sóng dừng hai đầu cố định: y(x, t) = 2A·sin(nπx/L)·cos(ωt) với nút sóng & bụng sóng.
 * 4) 'interference' — Giao thoa sóng mặt nước 3D từ 2 nguồn kết hợp S1, S2 với độ lệch pha Δφ.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function createWavesSim(container, initialParams = {}, onTelemetry = null) {
  const params = {
    mode: 'transverse', // 'transverse' | 'longitudinal' | 'standing' | 'interference'
    amplitude: 1.2,     // Biên độ A (m hoặc đơn vị hiển thị)
    frequency: 1.2,     // Tần số f (Hz)
    wavelength: 4.0,    // Bước sóng λ (m)
    harmonic: 3,        // Số bụng sóng n (cho sóng dừng)
    sourceDist: 4.5,    // Khoảng cách 2 nguồn S1-S2 (m, cho giao thoa)
    phaseDiff: 0,       // Độ lệch pha Δφ (độ: 0 = cùng pha, 180 = ngược pha)
    ...initialParams
  };

  // 1. Khởi tạo Scene, Camera, Renderer
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x071022);

  const w = container.clientWidth || 720;
  const h = container.clientHeight || 500;
  const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 150);
  camera.position.set(0, 6.2, 12.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(0, 0.4, 0);
  controls.update();

  // 2. Hệ thống ánh sáng & lưới mặt phẳng tham chiếu
  scene.add(new THREE.AmbientLight(0xdbeafe, 0.75));
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.25);
  dirLight.position.set(8, 16, 10);
  scene.add(dirLight);

  const grid = new THREE.GridHelper(22, 22, 0x1e3a5f, 0x111c33);
  grid.position.y = -2.1;
  scene.add(grid);

  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  let isPlaying = true;
  let simTime = 0;
  let lastTelemetry = {};
  let runtime = {};

  function clearWorld() {
    while (worldGroup.children.length > 0) {
      const obj = worldGroup.children.pop();
      obj.traverse((child) => {
        child.geometry?.dispose?.();
        if (Array.isArray(child.material)) child.material.forEach(m => m.dispose?.());
        else child.material?.dispose?.();
      });
    }
    runtime = {};
  }

  /**
   * Dựng hình học 3D tương ứng với chế độ sóng hiện tại.
   */
  function rebuildWaveScene() {
    clearWorld();

    if (params.mode === 'transverse') {
      // SÓNG NGANG TRÊN DÂY 3D
      const COUNT = 45;
      const LENGTH = 14;
      const beads = [];
      const beadGeo = new THREE.SphereGeometry(0.15, 16, 16);
      const normalMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.65 });
      const refMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xc2410c, emissiveIntensity: 0.9 });

      const refIndex = 16;
      const pts = [];
      for (let i = 0; i < COUNT; i++) {
        const x = -LENGTH / 2 + (i / (COUNT - 1)) * LENGTH;
        const mesh = new THREE.Mesh(beadGeo, i === refIndex ? refMat : normalMat);
        mesh.position.set(x, 0, 0);
        worldGroup.add(mesh);
        beads.push({ mesh, x0: x });
        pts.push(new THREE.Vector3(x, 0, 0));
      }

      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const waveLine = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x7dd3fc }));
      worldGroup.add(waveLine);

      // Mũi tên vận tốc dao động phần tử (vuông góc phương truyền sóng)
      const arrowVy = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(), 1.2, 0xfacc15, 0.34, 0.2);
      // Mũi tên hướng truyền sóng (dọc +X)
      const arrowProp = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(-4, 2.2, 0), 3.0, 0x22d3ee, 0.4, 0.24);
      worldGroup.add(arrowVy, arrowProp);

      runtime = { kind: 'transverse', beads, refIndex, lineGeo, arrowVy };
    } else if (params.mode === 'longitudinal') {
      // SÓNG DỌC (SÓNG ÂM) TRONG ỐNG KHÍ 3D
      const tubeLen = 14.4;
      const cylTube = new THREE.Mesh(
        new THREE.CylinderGeometry(1.55, 1.55, tubeLen, 32, 1, true),
        new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
      );
      cylTube.rotation.z = Math.PI / 2;
      worldGroup.add(cylTube);

      // Piston rung tạo sóng âm ở đầu trái
      const speaker = new THREE.Mesh(
        new THREE.CylinderGeometry(1.42, 1.42, 0.24, 28),
        new THREE.MeshStandardMaterial({ color: 0xf97316, metalness: 0.5, roughness: 0.3 })
      );
      speaker.rotation.z = Math.PI / 2;
      speaker.position.x = -7.2;
      worldGroup.add(speaker);

      const COLS = 34;
      const ROWS = 5;
      const offsets = [[0, 0], [0, 0.75], [0, -0.75], [0.75, 0], [-0.75, 0]];
      const pGeo = new THREE.SphereGeometry(0.11, 12, 12);
      const particles = [];

      for (let c = 0; c < COLS; c++) {
        const x0 = -6.4 + (c / (COLS - 1)) * 12.8;
        const mat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.6 });
        for (let r = 0; r < ROWS; r++) {
          const m = new THREE.Mesh(pGeo, mat);
          m.position.set(x0, offsets[r][0], offsets[r][1]);
          worldGroup.add(m);
          particles.push({ mesh: m, x0, mat });
        }
      }

      const arrowProp = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(-4, 2.2, 0), 3.0, 0x22d3ee, 0.4, 0.24);
      worldGroup.add(arrowProp);

      runtime = { kind: 'longitudinal', particles, speaker };
    } else if (params.mode === 'standing') {
      // SÓNG DỪNG HAI ĐẦU CỐ ĐỊNH
      const L = 12;
      const n = Math.max(1, Math.min(5, Math.round(params.harmonic)));

      const postGeo = new THREE.CylinderGeometry(0.12, 0.14, 3.6, 16);
      const postMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.75, roughness: 0.25 });
      [-L / 2, L / 2].forEach(px => {
        const post = new THREE.Mesh(postGeo, postMat);
        post.position.set(px, 0, 0);
        worldGroup.add(post);
      });

      const COUNT = 61;
      const beads = [];
      const beadGeo = new THREE.SphereGeometry(0.11, 14, 14);
      const beadMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0891b2, emissiveIntensity: 0.75 });
      const pts = [];
      for (let i = 0; i < COUNT; i++) {
        const x = -L / 2 + (i / (COUNT - 1)) * L;
        const mesh = new THREE.Mesh(beadGeo, beadMat);
        mesh.position.set(x, 0, 0);
        worldGroup.add(mesh);
        beads.push({ mesh, x0: x });
        pts.push(new THREE.Vector3(x, 0, 0));
      }

      // Đánh dấu n + 1 nút sóng đứng yên màu đỏ
      const nodeGeo = new THREE.SphereGeometry(0.18, 16, 16);
      const nodeMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.8 });
      for (let k = 0; k <= n; k++) {
        const nx = -L / 2 + (k / n) * L;
        const node = new THREE.Mesh(nodeGeo, nodeMat);
        node.position.set(nx, 0, 0);
        worldGroup.add(node);
      }

      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      worldGroup.add(new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x67e8f9 })));

      runtime = { kind: 'standing', beads, lineGeo, L, n };
    } else {
      // GIAO THOA SÓNG MẶT NƯỚC 3D (2 NGUỒN KẾT HỢP)
      const SIZE = 14;
      const SEGS = 48;
      const planeGeo = new THREE.PlaneGeometry(SIZE, SIZE, SEGS, SEGS);
      planeGeo.rotateX(-Math.PI / 2);

      const posAttr = planeGeo.attributes.position;
      const colors = new Float32Array(posAttr.count * 3);
      planeGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      const waterMat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.25,
        metalness: 0.2,
        side: THREE.DoubleSide
      });
      const waterMesh = new THREE.Mesh(planeGeo, waterMat);
      worldGroup.add(waterMesh);

      const wireOverlay = new THREE.Mesh(
        planeGeo,
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.14 })
      );
      wireOverlay.position.y = 0.01;
      worldGroup.add(wireOverlay);

      // Hai nguồn phát sóng S1 & S2
      const halfD = params.sourceDist / 2;
      const srcGeo = new THREE.SphereGeometry(0.24, 20, 20);
      const src1 = new THREE.Mesh(srcGeo, new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 1.2 }));
      const src2 = new THREE.Mesh(srcGeo, new THREE.MeshStandardMaterial({
        color: params.phaseDiff === 180 ? 0xf43f5e : 0xfacc15,
        emissive: params.phaseDiff === 180 ? 0xe11d48 : 0xeab308,
        emissiveIntensity: 1.2
      }));
      src1.position.set(-halfD, 0.4, 0);
      src2.position.set(halfD, 0.4, 0);
      worldGroup.add(src1, src2);

      runtime = { kind: 'interference', planeGeo, src1, src2 };
    }

    updateWaveFrame(0);
  }

  /**
   * Cập nhật tọa độ các phần tử sóng tại thời điểm t theo công thức vật lý.
   */
  function updateWaveFrame(t) {
    const k = (2 * Math.PI) / Math.max(0.5, params.wavelength);
    const omega = 2 * Math.PI * params.frequency;
    const waveSpeed = params.wavelength * params.frequency;
    const period = 1 / Math.max(0.1, params.frequency);
    let detail = '';
    let statusText = '';

    if (runtime.kind === 'transverse') {
      const { beads, refIndex, lineGeo, arrowVy } = runtime;
      const posArr = lineGeo.attributes.position.array;

      for (let i = 0; i < beads.length; i++) {
        const b = beads[i];
        const y = params.amplitude * Math.sin(k * b.x0 - omega * t);
        b.mesh.position.y = y;
        posArr[i * 3 + 1] = y;
      }
      lineGeo.attributes.position.needsUpdate = true;

      // Vận tốc dao động thẳng đứng v_y = dy/dt = -ω·A·cos(kx − ωt)
      const ref = beads[refIndex];
      const vy = -omega * params.amplitude * Math.cos(k * ref.x0 - omega * t);
      arrowVy.visible = Math.abs(vy) > 0.1;
      arrowVy.position.copy(ref.mesh.position);
      arrowVy.setDirection(new THREE.Vector3(0, Math.sign(vy) || 1, 0));
      arrowVy.setLength(Math.max(0.35, Math.min(2.2, Math.abs(vy) * 0.2)), 0.3, 0.18);

      detail = 'Phần tử ⊥ Phương truyền';
      statusText = `Sóng ngang 3D • v = λ·f = ${waveSpeed.toFixed(2)} m/s`;
    } else if (runtime.kind === 'longitudinal') {
      const { particles, speaker } = runtime;
      const dispAmp = Math.min(0.42, params.amplitude * 0.34);

      if (speaker) speaker.position.x = -7.2 + dispAmp * Math.sin(k * (-7.2) - omega * t);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const phase = k * p.x0 - omega * t;
        p.mesh.position.x = p.x0 + dispAmp * Math.sin(phase);
        // Độ nén tỷ lệ với -∂u/∂x ~ -cos(phase): vàng cam khi nén chặt, xanh dương khi dãn thưa
        const comp = Math.max(0, Math.min(1, 0.5 - 0.5 * Math.cos(phase)));
        p.mat.color.setHSL(0.58 - comp * 0.5, 0.9, 0.55);
        p.mat.emissive.setHSL(0.58 - comp * 0.5, 0.9, 0.35);
      }

      detail = 'Miền nén (Cam) / Dãn (Xanh)';
      statusText = `Sóng dọc (Âm) • v = ${waveSpeed.toFixed(2)} m/s`;
    } else if (runtime.kind === 'standing') {
      const { beads, lineGeo, L, n } = runtime;
      const posArr = lineGeo.attributes.position.array;
      const lambdaStand = (2 * L) / n;
      const timeFactor = Math.cos(omega * t);

      for (let i = 0; i < beads.length; i++) {
        const b = beads[i];
        const u = (b.x0 + L / 2) / L; // [0..1]
        const y = params.amplitude * 1.35 * Math.sin(n * Math.PI * u) * timeFactor;
        b.mesh.position.y = y;
        posArr[i * 3 + 1] = y;
      }
      lineGeo.attributes.position.needsUpdate = true;

      detail = `${n} bụng / ${n + 1} nút sóng`;
      statusText = `Sóng dừng bậc ${n} • L = ${n}·(λ/2) • λ = ${lambdaStand.toFixed(1)} m`;
    } else if (runtime.kind === 'interference') {
      const { planeGeo, src1, src2 } = runtime;
      const posAttr = planeGeo.attributes.position;
      const colAttr = planeGeo.attributes.color;
      const halfD = params.sourceDist / 2;
      const dPhi = (params.phaseDiff * Math.PI) / 180;
      const ampEff = params.amplitude * 0.62;

      src1.position.y = 0.25 + 0.22 * Math.sin(-omega * t);
      src2.position.y = 0.25 + 0.22 * Math.sin(-omega * t + dPhi);

      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const z = posAttr.getZ(i);
        const r1 = Math.hypot(x + halfD, z);
        const r2 = Math.hypot(x - halfD, z);

        const y1 = ampEff * Math.sin(k * r1 - omega * t) / (1 + 0.14 * r1);
        const y2 = ampEff * Math.sin(k * r2 - omega * t + dPhi) / (1 + 0.14 * r2);
        const y = y1 + y2;
        posAttr.setY(i, y);

        // Tô màu theo biên độ tổng hợp để nổi rõ vân cực đại / cực tiểu giao thoa
        const norm = Math.max(-1, Math.min(1, y / Math.max(0.4, ampEff * 1.4)));
        const rC = 0.08 + Math.max(0, norm) * 0.45;
        const gC = 0.26 + Math.max(0, norm) * 0.66;
        const bC = 0.48 + Math.max(0, norm) * 0.50;
        colAttr.setXYZ(i, rC, gC, bC);
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
      planeGeo.computeVertexNormals();

      detail = params.phaseDiff === 180 ? 'Ngược pha (Δφ = π)' : `Δφ = ${params.phaseDiff}°`;
      statusText = `Giao thoa sóng mặt nước • d = ${params.sourceDist} m • ${detail}`;
    }

    lastTelemetry = {
      v: waveSpeed.toFixed(2),
      T: period.toFixed(2),
      lambda: params.wavelength.toFixed(1),
      omega: omega.toFixed(2),
      detail,
      status: statusText
    };
    if (onTelemetry) onTelemetry(lastTelemetry);
  }

  rebuildWaveScene();

  const clock = new THREE.Clock();
  let animId = null;

  function animate() {
    animId = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    if (isPlaying) {
      simTime += dt;
      updateWaveFrame(simTime);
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
      const structural = ['mode', 'harmonic', 'sourceDist', 'phaseDiff'].some(k => k in next && next[k] !== params[k]);
      Object.assign(params, next);
      if (structural) rebuildWaveScene();
      else updateWaveFrame(simTime);
    },
    getParams: () => ({ ...params }),
    getTelemetry: () => ({ ...lastTelemetry }),
    play: () => { isPlaying = true; },
    pause: () => { isPlaying = false; },
    togglePlay: () => { isPlaying = !isPlaying; return isPlaying; },
    reset: () => {
      simTime = 0;
      isPlaying = true;
      rebuildWaveScene();
    },
    resetCamera: () => {
      camera.position.set(0, 6.2, 12.2);
      controls.target.set(0, 0.4, 0);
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
