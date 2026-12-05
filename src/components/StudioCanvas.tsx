import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ColourOption, SITE_CONFIG } from '../config/siteConfig';
import {
  applyPaintUniforms,
  CarBodyShaderUniforms,
  createCarBodyMaterial,
} from '../scene/carMaterialShader';
import {
  ChoreographyState,
  computeChoreographyState,
} from '../scene/scrollChoreography';
import {
  createStudioEnvironmentTexture,
  createSwirlHazeTexture,
} from '../scene/studioEnvironment';

interface StudioCanvasProps {
  targetProgress: number;
  selectedColour: ColourOption;
  reducedMotion: boolean;
  onTelemetryChange: (telemetry: ChoreographyState['telemetry']) => void;
  onSectionChange: (sectionIndex: number) => void;
  onHeroOpacityChange: (opacity: number) => void;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(1, 2.0);
    const g = ctx.createRadialGradient(0, 0, 12, 0, 0, w * 0.46);
    g.addColorStop(0, 'rgba(0, 0, 0, 0.92)');
    g.addColorStop(0.52, 'rgba(0, 0, 0, 0.72)');
    g.addColorStop(0.82, 'rgba(0, 0, 0, 0.25)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, w * 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createRadialFloorTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.04,
      size / 2,
      size / 2,
      size * 0.49,
    );
    g.addColorStop(0, 'rgba(10, 11, 13, 0.72)');
    g.addColorStop(0.5, 'rgba(8, 9, 11, 0.86)');
    g.addColorStop(0.82, 'rgba(6, 7, 9, 0.94)');
    g.addColorStop(1, 'rgba(6, 7, 9, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createDustTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(242, 238, 230, 0.9)');
    g.addColorStop(0.35, 'rgba(242, 238, 230, 0.35)');
    g.addColorStop(1, 'rgba(242, 238, 230, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Reusable scratch vectors (zero GC in render loop)
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _worldUp = new THREE.Vector3(0, 1, 0);
const _lookTarget = new THREE.Vector3();

export function StudioCanvas({
  targetProgress,
  selectedColour,
  reducedMotion,
  onTelemetryChange,
  onSectionChange,
  onHeroOpacityChange,
}: StudioCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  // Store latest React props in refs so WebGL mounts once
  const targetProgressRef = useRef(targetProgress);
  const selectedColourRef = useRef(selectedColour);
  const reducedMotionRef = useRef(reducedMotion);
  const telemetryCbRef = useRef(onTelemetryChange);
  const sectionCbRef = useRef(onSectionChange);
  const heroOpacityCbRef = useRef(onHeroOpacityChange);
  const requestRenderFnRef = useRef<(() => void) | null>(null);

  targetProgressRef.current = targetProgress;
  selectedColourRef.current = selectedColour;
  reducedMotionRef.current = reducedMotion;
  telemetryCbRef.current = onTelemetryChange;
  sectionCbRef.current = onSectionChange;
  heroOpacityCbRef.current = onHeroOpacityChange;

  // Trigger re-render when scroll progress, colour, or motion setting changes
  useEffect(() => {
    requestRenderFnRef.current?.();
  }, [targetProgress, selectedColour, reducedMotion]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = false;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    const canvasEl = renderer.domElement;
    canvasEl.style.width = '100%';
    canvasEl.style.height = '100%';
    canvasEl.style.display = 'block';
    canvasEl.setAttribute('data-testid', 'studio-webgl-canvas');
    container.appendChild(canvasEl);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const handleContextRestored = () => {
      setWebglFailed(false);
      requestRenderFnRef.current?.();
    };
    canvasEl.addEventListener('webglcontextlost', handleContextLost);
    canvasEl.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    const envTexture = createStudioEnvironmentTexture(renderer);
    scene.environment = envTexture;

    const camera = new THREE.PerspectiveCamera(
      36,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.1,
      60,
    );

    // Three-point studio light rig + subtle cool sky/dark ground fill
    const hemiLight = new THREE.HemisphereLight(0xd8dde8, 0x101114, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.2);
    keyLight.position.set(4.5, 6.2, -4.8);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xcdd8ec, 1.0);
    fillLight.position.set(-5.5, 3.0, 2.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf6efe4, 1.35);
    rimLight.position.set(0.5, 3.8, 6.0);
    scene.add(rimLight);

    // Subtle reflective floor overlay disc (allows mirrored car reflection below y=0 to show through)
    const radialFloorTex = createRadialFloorTexture();
    const mirrorDiscGeo = new THREE.CircleGeometry(8.8, 64);
    const mirrorDiscMat = new THREE.MeshBasicMaterial({
      map: radialFloorTex,
      transparent: true,
      depthWrite: false,
    });
    const mirrorDisc = new THREE.Mesh(mirrorDiscGeo, mirrorDiscMat);
    mirrorDisc.rotation.x = -Math.PI / 2;
    mirrorDisc.position.y = 0.001;
    mirrorDisc.renderOrder = 2;
    scene.add(mirrorDisc);

    // Ambient studio dust specks
    const dustCount = 95;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = ((i * 73) % 100) / 10 - 5;
      dustPositions[i * 3 + 1] = 0.25 + ((i * 37) % 100) / 28;
      dustPositions[i * 3 + 2] = ((i * 53) % 100) / 10 - 5;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustTex = createDustTexture();
    const dustMat = new THREE.PointsMaterial({
      color: 0xf2eee6,
      size: 0.042,
      map: dustTex,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Car Paint Material & Reflection Clone Material
    const swirlTex = createSwirlHazeTexture(
      isSoftwareGl ? 1 : Math.min(renderer.capabilities.getMaxAnisotropy(), 8),
    );
    const bodyPaint = createCarBodyMaterial(swirlTex);
    const reflectionBodyPaint = createCarBodyMaterial(swirlTex);

    // Secondary materials tuned to match reference (blacked-out rims, dark leather, ruby taillights, optical glass)
    const wheelBlackMat = new THREE.MeshStandardMaterial({
      color: 0x121316,
      metalness: 0.72,
      roughness: 0.26,
      envMapIntensity: 1.25,
    });
    const tireRubberMat = new THREE.MeshStandardMaterial({
      color: 0x0e0f11,
      metalness: 0.02,
      roughness: 0.86,
      envMapIntensity: 0.4,
    });
    const darkLeatherMat = new THREE.MeshStandardMaterial({
      color: 0x151619,
      metalness: 0.05,
      roughness: 0.62,
      envMapIntensity: 0.5,
    });
    const darkCarbonMat = new THREE.MeshStandardMaterial({
      color: 0x17181c,
      metalness: 0.25,
      roughness: 0.32,
      envMapIntensity: 0.9,
    });
    const studioGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0c0e13,
      metalness: 0.12,
      roughness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      envMapIntensity: 2.3,
    });
    const chromeExhaustMat = new THREE.MeshStandardMaterial({
      color: 0xe6e9ef,
      metalness: 0.98,
      roughness: 0.08,
      envMapIntensity: 1.65,
    });
    const taillightMat = new THREE.MeshPhysicalMaterial({
      color: 0xb61818,
      emissive: 0x4b0404,
      emissiveIntensity: 0.75,
      metalness: 0.1,
      roughness: 0.12,
      clearcoat: 1.0,
      envMapIntensity: 1.4,
    });
    const hiddenBadgeMat = new THREE.MeshStandardMaterial({
      color: 0x0b0c0e,
      metalness: 0.2,
      roughness: 0.35,
    });

    const carRoot = new THREE.Group();
    const carReflectionRoot = new THREE.Group();
    carReflectionRoot.scale.y = -1;
    carReflectionRoot.position.y = -0.004;
    carReflectionRoot.renderOrder = 1;
    scene.add(carReflectionRoot);
    scene.add(carRoot);

    const aoShadowTex = createContactShadowTexture();
    const aoGeo = new THREE.PlaneGeometry(2.7, 4.9);
    const aoMat = new THREE.MeshBasicMaterial({
      map: aoShadowTex,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    const aoMesh = new THREE.Mesh(aoGeo, aoMat);
    aoMesh.rotation.x = -Math.PI / 2;
    aoMesh.position.set(0, 0.004, 0.16);
    aoMesh.renderOrder = 3;
    carRoot.add(aoMesh);

    // Load Ferrari 458 Spider GLB with Draco decompression
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(SITE_CONFIG.assets.dracoPath);
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    let disposed = false;

    const configureCarHierarchy = (root: THREE.Object3D, isReflection: boolean) => {
      const paintMat = isReflection ? reflectionBodyPaint.material : bodyPaint.material;
      root.traverse((child) => {
        if (!(child as THREE.Mesh).isMesh) return;
        const mesh = child as THREE.Mesh;
        const name = (mesh.name || '').toLowerCase();
        const origMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
        const matName = (origMat?.name || '').toLowerCase();

        // Remove bright yellow brand badges ("materials changed, badges removed")
        if (name === 'yellow_trim' || matName === 'ferrari_yellow') {
          mesh.visible = false;
          return;
        }
        if (name === 'centre' || name === 'steering_centre') {
          mesh.material = hiddenBadgeMat;
          return;
        }

        if (name === 'body' || matName === 'body_color') {
          mesh.material = paintMat;
        } else if (
          name.startsWith('rim_') ||
          name === 'wheel' ||
          name === 'nuts' ||
          matName === 'metal_gray' ||
          name === 'brake' ||
          name === 'brakes'
        ) {
          mesh.material = wheelBlackMat;
        } else if (name === 'tire' || matName === 'tires') {
          mesh.material = tireRubberMat;
        } else if (name === 'glass' || matName === 'glass_gray' || matName === 'projector_glass') {
          mesh.material = studioGlassMat;
          mesh.renderOrder = isReflection ? 1 : 4;
        } else if (
          name === 'lights_red' ||
          name === 'steering_red_lights' ||
          matName === 'taillight_glass'
        ) {
          mesh.material = taillightMat;
        } else if (name === 'chrome' || matName === 'metal_chrome' || name === 'metal') {
          mesh.material = chromeExhaustMat;
        } else if (
          name.includes('carbon') ||
          matName.includes('carbon') ||
          name === 'grills' ||
          name === 'trim' ||
          name === 'wipers'
        ) {
          mesh.material = darkCarbonMat;
        } else {
          mesh.material = darkLeatherMat;
        }
      });
    };

    gltfLoader.load(
      SITE_CONFIG.assets.carModelUrl,
      (gltf) => {
        if (disposed) return;
        const carModel = gltf.scene;
        const reflectionClone = carModel.clone(true);

        configureCarHierarchy(carModel, false);
        configureCarHierarchy(reflectionClone, true);

        carRoot.add(carModel);
        carReflectionRoot.add(reflectionClone);

        setModelLoaded(true);
        requestRender();
      },
      undefined,
      () => {
        if (!disposed) setWebglFailed(true);
      },
    );

    // Pointer subtle parallax state
    let pointerX = 0;
    let pointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;

    // Damped scroll & colour state
    let currentProgress = targetProgressRef.current;
    let currentColorHex = new THREE.Color(selectedColourRef.current.hex);
    let targetColorHex = new THREE.Color(selectedColourRef.current.hex);
    let currentMetalnessB = selectedColourRef.current.metalness;
    let currentRoughnessB = selectedColourRef.current.roughness;
    let currentEnvB = selectedColourRef.current.envMapIntensity;

    let lastEmittedPaint = '';
    let lastEmittedCamera = '';
    let lastEmittedSection = -1;
    let lastEmittedHeroOpacity = -1;

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTimestamp = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function applyFrame(now: number): boolean {
      const dt = Math.min((now - lastTimestamp) / 1000, 0.08);
      lastTimestamp = now;

      const targetP = targetProgressRef.current;
      const reduced = reducedMotionRef.current || isSoftwareGl;

      if (reduced) {
        currentProgress = targetP;
        smoothPointerX = 0;
        smoothPointerY = 0;
      } else {
        currentProgress = THREE.MathUtils.damp(currentProgress, targetP, 9.5, dt);
        smoothPointerX = THREE.MathUtils.damp(smoothPointerX, pointerX, 6.0, dt);
        smoothPointerY = THREE.MathUtils.damp(smoothPointerY, pointerY, 6.0, dt);
      }

      const activeColour = selectedColourRef.current;
      targetColorHex.setHex(activeColour.hex);

      if (reduced) {
        currentColorHex.copy(targetColorHex);
        currentMetalnessB = activeColour.metalness;
        currentRoughnessB = activeColour.roughness;
        currentEnvB = activeColour.envMapIntensity;
      } else {
        const colorStep = 1 - Math.exp(-8.0 * dt);
        currentColorHex.lerp(targetColorHex, colorStep);
        currentMetalnessB = THREE.MathUtils.damp(currentMetalnessB, activeColour.metalness, 8.0, dt);
        currentRoughnessB = THREE.MathUtils.damp(currentRoughnessB, activeColour.roughness, 8.0, dt);
        currentEnvB = THREE.MathUtils.damp(currentEnvB, activeColour.envMapIntensity, 8.0, dt);
      }

      const isCompact = (container?.clientWidth || window.innerWidth) < 768;
      const smoothedColour: ColourOption = {
        ...activeColour,
        hex: currentColorHex.getHex(),
        metalness: currentMetalnessB,
        roughness: currentRoughnessB,
        envMapIntensity: currentEnvB,
      };

      const state = computeChoreographyState(currentProgress, smoothedColour, isCompact);

      // Update camera spherical orbit
      const azRad = THREE.MathUtils.degToRad(state.camera.azimuthDeg + smoothPointerX * 2.8);
      const elRad = THREE.MathUtils.degToRad(
        THREE.MathUtils.clamp(state.camera.elevationDeg + smoothPointerY * 1.4, 2, 34),
      );
      const dist = state.camera.distance;

      camera.fov = state.camera.fov;
      camera.updateProjectionMatrix();

      camera.position.set(
        dist * Math.cos(elRad) * Math.sin(azRad),
        Math.max(0.25, dist * Math.sin(elRad) + state.camera.targetY * 0.45),
        dist * Math.cos(elRad) * Math.cos(azRad),
      );

      // Compute camera-local right vector for horizontal framing offset
      _camForward.set(0, state.camera.targetY, 0).sub(camera.position).normalize();
      _camRight.crossVectors(_camForward, _worldUp).normalize();

      _lookTarget
        .set(0, state.camera.targetY, 0)
        .addScaledVector(_camRight, state.camera.panX);

      // Shift camera position by the same pan vector so the car stays aligned without skew
      camera.position.addScaledVector(_camRight, state.camera.panX);
      camera.lookAt(_lookTarget);

      // Update paint sweep uniforms for both main car and floor reflection
      applyPaintUniforms(bodyPaint.uniforms, bodyPaint.material, state.paint);
      applyPaintUniforms(
        reflectionBodyPaint.uniforms,
        reflectionBodyPaint.material,
        state.paint,
      );
      reflectionBodyPaint.material.envMapIntensity *= 0.65;

      // Update subtle dust drift with scroll
      dustPoints.rotation.y = currentProgress * 0.6 + smoothPointerX * 0.04;

      // Emit telemetry & section state only when strings actually change
      if (
        state.telemetry.paintLabel !== lastEmittedPaint ||
        state.telemetry.cameraLabel !== lastEmittedCamera
      ) {
        lastEmittedPaint = state.telemetry.paintLabel;
        lastEmittedCamera = state.telemetry.cameraLabel;
        telemetryCbRef.current(state.telemetry);
      }
      if (state.activeSectionIndex !== lastEmittedSection) {
        lastEmittedSection = state.activeSectionIndex;
        sectionCbRef.current(state.activeSectionIndex);
      }
      const roundedHeroOpacity = Math.round(state.heroWordmarkOpacity * 100) / 100;
      if (roundedHeroOpacity !== lastEmittedHeroOpacity) {
        lastEmittedHeroOpacity = roundedHeroOpacity;
        heroOpacityCbRef.current(roundedHeroOpacity);
      }

      // Check whether damping still needs further frames
      const progressSettled = Math.abs(currentProgress - targetP) < 0.0004;
      const pointerSettled =
        Math.abs(smoothPointerX - pointerX) < 0.002 &&
        Math.abs(smoothPointerY - pointerY) < 0.002;
      const colorSettled =
        Math.abs(currentColorHex.r - targetColorHex.r) < 0.002 &&
        Math.abs(currentColorHex.g - targetColorHex.g) < 0.002 &&
        Math.abs(currentColorHex.b - targetColorHex.b) < 0.002;

      return !reduced && (!progressSettled || !pointerSettled || !colorSettled);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        renderDirty = false;
        const needsMoreFrames = applyFrame(now);
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || needsMoreFrames)) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    requestRenderFnRef.current = requestRender;

    const handlePointerMove = (e: PointerEvent) => {
      if (reducedMotionRef.current || isSoftwareGl) return;
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
      requestRender();
    };

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.setSize(w, h);
      requestRender();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('resize', handleResize);

    // Initial render
    requestRender();

    return () => {
      disposed = true;
      requestRenderFnRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      canvasEl.removeEventListener('webglcontextlost', handleContextLost);
      canvasEl.removeEventListener('webglcontextrestored', handleContextRestored);

      dracoLoader.dispose();
      envTexture.dispose();
      radialFloorTex.dispose();
      dustTex.dispose();
      swirlTex.dispose();
      aoShadowTex.dispose();

      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
          else mesh.material.dispose();
        }
      });

      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[2] pointer-events-none overflow-hidden">
      {/* Static fallback image when WebGL is unavailable or while GLB loads */}
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${
          webglFailed || !modelLoaded ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!webglFailed}
      >
        <img
          src={SITE_CONFIG.assets.fallbackImageUrl}
          alt={SITE_CONFIG.assets.fallbackImageAlt}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060708] via-transparent to-[#090a0c]/85" />
      </div>

      {/* Dedicated isolated WebGL mount container */}
      {!webglFailed && (
        <div
          ref={mountRef}
          className={`absolute inset-0 transition-opacity duration-500 ${
            modelLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}
