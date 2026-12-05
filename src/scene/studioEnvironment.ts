import * as THREE from 'three';

/**
 * Builds a virtual 3D detailing-bay light rig scene and bakes it into a PMREM
 * environment texture. Overhead hexagonal honeycomb LED bars + side studio softboxes
 * produce crisp hexagonal reflections across the windshield, curved fenders, and chrome wrap.
 */
export function createStudioEnvironmentTexture(
  renderer: THREE.WebGLRenderer,
): THREE.Texture {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0b0c0e);

  // Soft studio horizon band surrounding the car
  const horizonGeo = new THREE.CylinderGeometry(16, 16, 4.2, 48, 1, true);
  const horizonMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.32, 0.33, 0.36),
    side: THREE.BackSide,
  });
  const horizonWall = new THREE.Mesh(horizonGeo, horizonMat);
  horizonWall.position.y = 0.6;
  envScene.add(horizonWall);

  // Subtle darker floor bounce
  const floorGeo = new THREE.CircleGeometry(16, 32);
  const floorMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.03, 0.035, 0.04),
  });
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = -1.5;
  envScene.add(floorMesh);

  // Overhead hexagonal LED honeycomb ceiling array
  const ledGroup = new THREE.Group();
  ledGroup.position.y = 4.2;

  const ledMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(4.6, 4.52, 4.38),
  });
  const barThickness = 0.075;
  const hexRadius = 0.92;
  const barLength = hexRadius * 1.02;
  const barGeo = new THREE.BoxGeometry(barLength, 0.03, barThickness);

  // Place a 5x4 honeycomb grid centered above the car
  const cols = 5;
  const rows = 4;
  const dx = hexRadius * 1.5;
  const dy = hexRadius * Math.sqrt(3);

  const placedKeys = new Set<string>();
  const addBar = (cx: number, cz: number, angle: number) => {
    const key = `${cx.toFixed(2)}_${cz.toFixed(2)}_${(((angle % Math.PI) + Math.PI) % Math.PI).toFixed(2)}`;
    if (placedKeys.has(key)) return;
    placedKeys.add(key);
    const bar = new THREE.Mesh(barGeo, ledMat);
    bar.position.set(cx, 0, cz);
    bar.rotation.y = angle;
    ledGroup.add(bar);
  };

  for (let col = -Math.floor(cols / 2); col <= Math.floor(cols / 2); col++) {
    for (let row = -Math.floor(rows / 2); row <= Math.floor(rows / 2); row++) {
      const centerX = col * dx;
      const centerZ = row * dy + (Math.abs(col) % 2 === 1 ? dy * 0.5 : 0);
      for (let edge = 0; edge < 6; edge++) {
        const a0 = (edge * Math.PI) / 3;
        const a1 = ((edge + 1) * Math.PI) / 3;
        const mx = centerX + ((Math.cos(a0) + Math.cos(a1)) * hexRadius) / 2;
        const mz = centerZ + ((Math.sin(a0) + Math.sin(a1)) * hexRadius) / 2;
        const edgeAngle = Math.atan2(Math.sin(a1) - Math.sin(a0), Math.cos(a1) - Math.cos(a0));
        addBar(mx, mz, -edgeAngle);
      }
    }
  }
  envScene.add(ledGroup);

  // Side softbox studio strip panels for dramatic flank & wheel arch highlights
  const stripMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(2.6, 2.58, 2.52),
  });
  const stripGeo = new THREE.PlaneGeometry(8.5, 0.55);

  const leftStrip = new THREE.Mesh(stripGeo, stripMat);
  leftStrip.position.set(-5.8, 1.85, 0);
  leftStrip.rotation.y = Math.PI / 2;
  envScene.add(leftStrip);

  const rightStrip = new THREE.Mesh(stripGeo, stripMat);
  rightStrip.position.set(5.8, 1.85, 0);
  rightStrip.rotation.y = -Math.PI / 2;
  envScene.add(rightStrip);

  // Front & rear overhead softboxes for hood and decklid specular streaks
  const frontSoftbox = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 0.9), stripMat);
  frontSoftbox.position.set(0, 2.6, -6.2);
  frontSoftbox.lookAt(0, 0.6, 0);
  envScene.add(frontSoftbox);

  const rearSoftbox = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.8), stripMat);
  rearSoftbox.position.set(0, 2.5, 6.2);
  rearSoftbox.lookAt(0, 0.6, 0);
  envScene.add(rearSoftbox);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(envScene, 0.006);
  const texture = target.texture;

  // Dispose temporary scene resources
  pmrem.dispose();
  horizonGeo.dispose();
  horizonMat.dispose();
  floorGeo.dispose();
  floorMat.dispose();
  barGeo.dispose();
  ledMat.dispose();
  stripGeo.dispose();
  stripMat.dispose();
  frontSoftbox.geometry.dispose();
  rearSoftbox.geometry.dispose();

  return texture;
}

/**
 * Generates a tileable grayscale micro-swirl texture so the "As It Arrived · Hazed"
 * paint state displays subtle circular wash-haze micro-marring under inspection lighting.
 */
export function createSwirlHazeTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);

    // Subtle intersecting circular micro-scratches
    for (let i = 0; i < 160; i++) {
      const cx = ((i * 73) % size);
      const cy = ((i * 137) % size);
      const r = 12 + (i % 24);
      const start = (i * 0.7) % (Math.PI * 2);
      const arc = 0.8 + (i % 5) * 0.35;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(225,225,225,0.22)' : 'rgba(65,65,65,0.22)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(cx, cy, r, start, start + arc);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 8);
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}
