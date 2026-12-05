import { ColourOption, SITE_CONFIG } from '../config/siteConfig';

export type SweepKind = 'none' | 'correction' | 'ceramic' | 'film' | 'colour';

export interface PaintMaterialState {
  colorA: number;
  metalnessA: number;
  roughnessA: number;
  clearcoatA: number;
  clearcoatRoughnessA: number;
  envIntensityA: number;
  hazeA: number;
  colorB: number;
  metalnessB: number;
  roughnessB: number;
  clearcoatB: number;
  clearcoatRoughnessB: number;
  envIntensityB: number;
  hazeB: number;
  sweepKind: SweepKind;
  /** 0..1 normalized position of the wipe plane from front (-Z) to rear (+Z) */
  sweepProgress: number;
  /** Width of the illuminated transition beam */
  sweepWidth: number;
  /** Direction of sweep along car Z axis: +1 front-to-rear, -1 rear-to-front */
  sweepDirection: 1 | -1;
}

export interface CameraKeyframe {
  progress: number;
  azimuthDeg: number; // continuous unwrapped degrees (e.g. 218 -> 561)
  elevationDeg: number;
  distance: number;
  panX: number; // positive moves camera target right (car moves left on screen)
  targetY: number;
  fov: number;
}

export interface ChoreographyState {
  progress: number;
  activeSectionIndex: number; // 0: hero, 1: correction, 2: ceramic, 3: film, 4: colour, 5: inspection
  camera: {
    azimuthDeg: number;
    displayAzimuthDeg: number; // wrapped 0..359
    elevationDeg: number;
    distance: number;
    panX: number;
    targetY: number;
    fov: number;
  };
  paint: PaintMaterialState;
  telemetry: {
    paintLabel: string;
    cameraLabel: string;
  };
  marqueeOffsetPct: number;
  heroWordmarkOpacity: number;
}

const KEYFRAMES: CameraKeyframe[] = [
  // 0. Hero — centered low 3/4 front-left
  { progress: 0.0, azimuthDeg: 218, elevationDeg: 8, distance: 4.9, panX: 0.0, targetY: 0.5, fov: 36 },
  // Hold slightly at hero start, then glide toward side profile
  { progress: 0.08, azimuthDeg: 224, elevationDeg: 7, distance: 4.95, panX: -0.25, targetY: 0.5, fov: 36 },
  // 1. Paint Correction — crisp left side profile, car shifted right
  { progress: 0.17, azimuthDeg: 262, elevationDeg: 4, distance: 5.1, panX: -1.15, targetY: 0.48, fov: 35 },
  { progress: 0.28, azimuthDeg: 266, elevationDeg: 4, distance: 5.1, panX: -1.15, targetY: 0.48, fov: 35 },
  // 2. Ceramic Coating — elevated rear-left 3/4, car shifted left
  { progress: 0.38, azimuthDeg: 297, elevationDeg: 24, distance: 4.95, panX: 1.12, targetY: 0.52, fov: 36 },
  { progress: 0.48, azimuthDeg: 300, elevationDeg: 23, distance: 4.95, panX: 1.12, targetY: 0.52, fov: 36 },
  // 3. Protection Film — low rear 3/4, car shifted right
  { progress: 0.58, azimuthDeg: 332, elevationDeg: 8, distance: 4.85, panX: -1.08, targetY: 0.5, fov: 36 },
  { progress: 0.68, azimuthDeg: 335, elevationDeg: 7, distance: 4.85, panX: -1.08, targetY: 0.5, fov: 36 },
  // Orbit smoothly around rear-right -> right side -> front-right for Colour Change
  { progress: 0.74, azimuthDeg: 418, elevationDeg: 10, distance: 5.05, panX: 0.85, targetY: 0.5, fov: 36 },
  // 4. Colour Change — front-right 3/4, car shifted left (518 deg mod 360 = 158 deg)
  { progress: 0.80, azimuthDeg: 518, elevationDeg: 8, distance: 4.95, panX: 1.05, targetY: 0.5, fov: 36 },
  { progress: 0.88, azimuthDeg: 522, elevationDeg: 8, distance: 4.95, panX: 1.05, targetY: 0.5, fov: 36 },
  // 5. Book an Inspection — frontal low view behind cards (561 deg mod 360 = 201 deg)
  { progress: 0.95, azimuthDeg: 558, elevationDeg: 6, distance: 5.35, panX: -0.95, targetY: 0.34, fov: 35 },
  { progress: 1.0, azimuthDeg: 561, elevationDeg: 5, distance: 5.4, panX: -0.98, targetY: 0.3, fov: 35 },
];

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function wrapDeg(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

function interpolateKeyframes(p: number): CameraKeyframe {
  const clamped = clamp01(p);
  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    const k0 = KEYFRAMES[i];
    const k1 = KEYFRAMES[i + 1];
    if (clamped >= k0.progress && clamped <= k1.progress) {
      const span = k1.progress - k0.progress || 1;
      const localT = smoothstep(0, 1, (clamped - k0.progress) / span);
      return {
        progress: clamped,
        azimuthDeg: lerp(k0.azimuthDeg, k1.azimuthDeg, localT),
        elevationDeg: lerp(k0.elevationDeg, k1.elevationDeg, localT),
        distance: lerp(k0.distance, k1.distance, localT),
        panX: lerp(k0.panX, k1.panX, localT),
        targetY: lerp(k0.targetY, k1.targetY, localT),
        fov: lerp(k0.fov, k1.fov, localT),
      };
    }
  }
  return KEYFRAMES[KEYFRAMES.length - 1];
}

export function getActiveSectionIndex(p: number): number {
  const clamped = clamp01(p);
  if (clamped < 0.12) return 0; // Hero
  if (clamped < 0.33) return 1; // Paint Correction
  if (clamped < 0.53) return 2; // Ceramic Coating
  if (clamped < 0.73) return 3; // Protection Film
  if (clamped < 0.91) return 4; // Colour Change
  return 5; // Inspection & Packages
}

const OBSIDIAN_GLOSS = {
  color: 0x0b0c0e,
  metalness: 0.25,
  roughness: 0.08,
  clearcoat: 1.0,
  clearcoatRoughness: 0.03,
  envIntensity: 1.45,
  haze: 0.0,
};

const HAZED_PAINT = {
  color: 0x16171a,
  metalness: 0.14,
  roughness: 0.44,
  clearcoat: 0.1,
  clearcoatRoughness: 0.42,
  envIntensity: 0.85,
  haze: 1.0,
};

const CERAMIC_9H = {
  color: 0x07080a,
  metalness: 0.32,
  roughness: 0.045,
  clearcoat: 1.0,
  clearcoatRoughness: 0.015,
  envIntensity: 1.65,
  haze: 0.0,
};

const STEALTH_FILM = {
  color: 0x151618,
  metalness: 0.18,
  roughness: 0.34,
  clearcoat: 0.22,
  clearcoatRoughness: 0.28,
  envIntensity: 1.0,
  haze: 0.0,
};

export function computeChoreographyState(
  rawProgress: number,
  selectedColour: ColourOption = SITE_CONFIG.colourOptions[0],
  isCompactViewport = false,
): ChoreographyState {
  const p = clamp01(rawProgress);
  const cam = interpolateKeyframes(p);
  const activeSectionIndex = getActiveSectionIndex(p);

  // On narrow viewports, center the car horizontally, pull camera back to fit width, and shift car up above bottom copy
  const distance = isCompactViewport ? cam.distance * 1.56 : cam.distance;
  const panX = isCompactViewport ? cam.panX * 0.08 : cam.panX;
  const targetY = isCompactViewport ? cam.targetY - 0.52 : cam.targetY;

  const displayAzimuthDeg = Math.round(wrapDeg(cam.azimuthDeg));
  const displayElevDeg = Math.round(cam.elevationDeg);

  // Compute Paint & Sweep state deterministically from p
  let paint: PaintMaterialState;
  let paintLabel = 'OBSIDIAN · GLOSS';

  if (p < 0.14) {
    // Transition from Hero Obsidian Gloss -> Hazed as we enter Paint Correction
    const hazeFade = smoothstep(0.08, 0.14, p);
    paint = {
      colorA: OBSIDIAN_GLOSS.color,
      metalnessA: lerp(OBSIDIAN_GLOSS.metalness, HAZED_PAINT.metalness, hazeFade),
      roughnessA: lerp(OBSIDIAN_GLOSS.roughness, HAZED_PAINT.roughness, hazeFade),
      clearcoatA: lerp(OBSIDIAN_GLOSS.clearcoat, HAZED_PAINT.clearcoat, hazeFade),
      clearcoatRoughnessA: lerp(
        OBSIDIAN_GLOSS.clearcoatRoughness,
        HAZED_PAINT.clearcoatRoughness,
        hazeFade,
      ),
      envIntensityA: lerp(OBSIDIAN_GLOSS.envIntensity, HAZED_PAINT.envIntensity, hazeFade),
      hazeA: lerp(0, 1, hazeFade),
      colorB: OBSIDIAN_GLOSS.color,
      metalnessB: OBSIDIAN_GLOSS.metalness,
      roughnessB: OBSIDIAN_GLOSS.roughness,
      clearcoatB: OBSIDIAN_GLOSS.clearcoat,
      clearcoatRoughnessB: OBSIDIAN_GLOSS.clearcoatRoughness,
      envIntensityB: OBSIDIAN_GLOSS.envIntensity,
      hazeB: 0,
      sweepKind: 'none',
      sweepProgress: 0,
      sweepWidth: 0.085,
      sweepDirection: 1,
    };
    paintLabel = hazeFade > 0.5 ? 'AS IT ARRIVED · HAZED' : 'OBSIDIAN · GLOSS';
  } else if (p < 0.34) {
    // Section 01: Paint Correction warm amber inspection beam wipe (front -> rear)
    const sweep = smoothstep(0.18, 0.29, p);
    paint = {
      colorA: HAZED_PAINT.color,
      metalnessA: HAZED_PAINT.metalness,
      roughnessA: HAZED_PAINT.roughness,
      clearcoatA: HAZED_PAINT.clearcoat,
      clearcoatRoughnessA: HAZED_PAINT.clearcoatRoughness,
      envIntensityA: HAZED_PAINT.envIntensity,
      hazeA: HAZED_PAINT.haze,
      colorB: OBSIDIAN_GLOSS.color,
      metalnessB: OBSIDIAN_GLOSS.metalness,
      roughnessB: OBSIDIAN_GLOSS.roughness,
      clearcoatB: OBSIDIAN_GLOSS.clearcoat,
      clearcoatRoughnessB: OBSIDIAN_GLOSS.clearcoatRoughness,
      envIntensityB: OBSIDIAN_GLOSS.envIntensity,
      hazeB: 0,
      sweepKind: 'correction',
      sweepProgress: sweep,
      sweepWidth: 0.085,
      sweepDirection: 1,
    };
    paintLabel = sweep >= 0.55 ? 'OBSIDIAN · GLOSS' : 'AS IT ARRIVED · HAZED';
  } else if (p < 0.54) {
    // Section 02: Ceramic Coating cool cyan wave wipe (front -> rear)
    const sweep = smoothstep(0.38, 0.49, p);
    paint = {
      colorA: OBSIDIAN_GLOSS.color,
      metalnessA: OBSIDIAN_GLOSS.metalness,
      roughnessA: OBSIDIAN_GLOSS.roughness,
      clearcoatA: OBSIDIAN_GLOSS.clearcoat,
      clearcoatRoughnessA: OBSIDIAN_GLOSS.clearcoatRoughness,
      envIntensityA: OBSIDIAN_GLOSS.envIntensity,
      hazeA: 0,
      colorB: CERAMIC_9H.color,
      metalnessB: CERAMIC_9H.metalness,
      roughnessB: CERAMIC_9H.roughness,
      clearcoatB: CERAMIC_9H.clearcoat,
      clearcoatRoughnessB: CERAMIC_9H.clearcoatRoughness,
      envIntensityB: CERAMIC_9H.envIntensity,
      hazeB: 0,
      sweepKind: 'ceramic',
      sweepProgress: sweep,
      sweepWidth: 0.085,
      sweepDirection: 1,
    };
    paintLabel = sweep >= 0.5 ? 'OBSIDIAN · CERAMIC 9H' : 'OBSIDIAN · GLOSS';
  } else if (p < 0.72) {
    // Section 03: Protection Film crisp silver laser scan wipe (front -> rear -> Stealth)
    const sweep = smoothstep(0.59, 0.68, p);
    paint = {
      colorA: CERAMIC_9H.color,
      metalnessA: CERAMIC_9H.metalness,
      roughnessA: CERAMIC_9H.roughness,
      clearcoatA: CERAMIC_9H.clearcoat,
      clearcoatRoughnessA: CERAMIC_9H.clearcoatRoughness,
      envIntensityA: CERAMIC_9H.envIntensity,
      hazeA: 0,
      colorB: STEALTH_FILM.color,
      metalnessB: STEALTH_FILM.metalness,
      roughnessB: STEALTH_FILM.roughness,
      clearcoatB: STEALTH_FILM.clearcoat,
      clearcoatRoughnessB: STEALTH_FILM.clearcoatRoughness,
      envIntensityB: STEALTH_FILM.envIntensity,
      hazeB: 0,
      sweepKind: 'film',
      sweepProgress: sweep,
      sweepWidth: 0.055,
      sweepDirection: 1,
    };
    paintLabel = sweep >= 0.5 ? 'OBSIDIAN · STEALTH FILM' : 'OBSIDIAN · CERAMIC 9H';
  } else {
    // Section 04 & 05: Colour Change wrap (Liquid chrome or user's chosen swatch)
    const sweep = smoothstep(0.73, 0.80, p);
    paint = {
      colorA: STEALTH_FILM.color,
      metalnessA: STEALTH_FILM.metalness,
      roughnessA: STEALTH_FILM.roughness,
      clearcoatA: STEALTH_FILM.clearcoat,
      clearcoatRoughnessA: STEALTH_FILM.clearcoatRoughness,
      envIntensityA: STEALTH_FILM.envIntensity,
      hazeA: 0,
      colorB: selectedColour.hex,
      metalnessB: selectedColour.metalness,
      roughnessB: selectedColour.roughness,
      clearcoatB: selectedColour.clearcoat,
      clearcoatRoughnessB: selectedColour.clearcoatRoughness,
      envIntensityB: selectedColour.envMapIntensity,
      hazeB: 0,
      sweepKind: 'colour',
      sweepProgress: sweep,
      sweepWidth: 0.08,
      sweepDirection: -1,
    };
    paintLabel = sweep >= 0.45 ? selectedColour.telemetryName : 'OBSIDIAN · STEALTH FILM';
  }

  const azStr = String(displayAzimuthDeg).padStart(3, '0');
  const elStr = String(displayElevDeg).padStart(2, '0');

  return {
    progress: p,
    activeSectionIndex,
    camera: {
      azimuthDeg: cam.azimuthDeg,
      displayAzimuthDeg,
      elevationDeg: cam.elevationDeg,
      distance,
      panX,
      targetY,
      fov: cam.fov,
    },
    paint,
    telemetry: {
      paintLabel,
      cameraLabel: `${azStr}° / ${elStr}°`,
    },
    marqueeOffsetPct: -(p - 0.84) * 180,
    heroWordmarkOpacity: 1 - smoothstep(0.03, 0.12, p),
  };
}
