import * as THREE from 'three';
import { PaintMaterialState, SweepKind } from './scrollChoreography';

export interface CarBodyShaderUniforms {
  uColorA: { value: THREE.Color };
  uColorB: { value: THREE.Color };
  uMetalnessA: { value: number };
  uMetalnessB: { value: number };
  uRoughnessA: { value: number };
  uRoughnessB: { value: number };
  uClearcoatA: { value: number };
  uClearcoatB: { value: number };
  uClearcoatRoughnessA: { value: number };
  uClearcoatRoughnessB: { value: number };
  uHazeA: { value: number };
  uHazeB: { value: number };
  uSweepProgress: { value: number };
  uSweepWidth: { value: number };
  uSweepDirection: { value: number };
  uSweepKind: { value: number }; // 0 none, 1 correction, 2 ceramic, 3 film, 4 colour
  uSwirlMap: { value: THREE.Texture };
  uTime: { value: number };
}

function sweepKindToInt(kind: SweepKind): number {
  switch (kind) {
    case 'correction':
      return 1;
    case 'ceramic':
      return 2;
    case 'film':
      return 3;
    case 'colour':
      return 4;
    default:
      return 0;
  }
}

export function createCarBodyMaterial(swirlTexture: THREE.Texture): {
  material: THREE.MeshPhysicalMaterial;
  uniforms: CarBodyShaderUniforms;
} {
  const uniforms: CarBodyShaderUniforms = {
    uColorA: { value: new THREE.Color(0x0b0c0e) },
    uColorB: { value: new THREE.Color(0x0b0c0e) },
    uMetalnessA: { value: 0.25 },
    uMetalnessB: { value: 0.25 },
    uRoughnessA: { value: 0.08 },
    uRoughnessB: { value: 0.08 },
    uClearcoatA: { value: 1.0 },
    uClearcoatB: { value: 1.0 },
    uClearcoatRoughnessA: { value: 0.03 },
    uClearcoatRoughnessB: { value: 0.03 },
    uHazeA: { value: 0.0 },
    uHazeB: { value: 0.0 },
    uSweepProgress: { value: 0.0 },
    uSweepWidth: { value: 0.14 },
    uSweepDirection: { value: 1.0 },
    uSweepKind: { value: 0 },
    uSwirlMap: { value: swirlTexture },
    uTime: { value: 0 },
  };

  const material = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0.25,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    envMapIntensity: 1.45,
    ior: 1.52,
  });

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vCarWorldPos;`,
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vCarWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vCarWorldPos;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        uniform float uMetalnessA;
        uniform float uMetalnessB;
        uniform float uRoughnessA;
        uniform float uRoughnessB;
        uniform float uClearcoatA;
        uniform float uClearcoatB;
        uniform float uClearcoatRoughnessA;
        uniform float uClearcoatRoughnessB;
        uniform float uHazeA;
        uniform float uHazeB;
        uniform float uSweepProgress;
        uniform float uSweepWidth;
        uniform float uSweepDirection;
        uniform float uSweepKind;
        uniform sampler2D uSwirlMap;
        uniform float uTime;`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        // Normalized Z along car body: front (-2.25) -> 0.0, rear (+2.25) -> 1.0
        float zNormRaw = clamp((vCarWorldPos.z + 2.25) / 4.5, 0.0, 1.0);
        float zNorm = uSweepDirection > 0.0 ? zNormRaw : (1.0 - zNormRaw);

        float sweepMask = 0.0;
        float sweepBeam = 0.0;

        if (uSweepKind > 0.5) {
          float frontPos = mix(-0.14, 1.14, uSweepProgress);
          sweepMask = 1.0 - smoothstep(frontPos - uSweepWidth * 0.5, frontPos + uSweepWidth * 0.5, zNorm);
          float distFromFront = abs(zNorm - frontPos);
          float beamActive = smoothstep(0.0, 0.04, uSweepProgress) * (1.0 - smoothstep(0.95, 1.0, uSweepProgress));
          sweepBeam = exp(-pow(distFromFront / max(uSweepWidth * 0.32, 0.008), 2.0)) * beamActive;
        }

        // Swirl micro-haze modulation
        vec2 swirlUv = vCarWorldPos.xz * 1.85 + vec2(vCarWorldPos.y * 0.7);
        float swirlSample = texture2D(uSwirlMap, swirlUv).r - 0.5;
        float activeHaze = mix(uHazeA, uHazeB, sweepMask);

        diffuseColor.rgb = mix(uColorA, uColorB, sweepMask);
        diffuseColor.rgb += vec3(0.015) * activeHaze * abs(swirlSample);

        roughnessFactor = clamp(
          mix(uRoughnessA, uRoughnessB, sweepMask) + activeHaze * swirlSample * 0.16,
          0.025,
          0.95
        );
        metalnessFactor = clamp(mix(uMetalnessA, uMetalnessB, sweepMask), 0.0, 1.0);

        // Sweeping inspection/ceramic/laser glow band
        vec3 beamColor = vec3(0.0);
        if (uSweepKind > 0.5 && uSweepKind < 1.5) {
          // 1: Warm amber-gold inspection light
          beamColor = vec3(0.95, 0.62, 0.30) * 1.05;
        } else if (uSweepKind >= 1.5 && uSweepKind < 2.5) {
          // 2: Cool cyan ceramic bond wave
          beamColor = vec3(0.38, 0.75, 1.05) * 0.85;
        } else if (uSweepKind >= 2.5 && uSweepKind < 3.5) {
          // 3: Crisp silver-white stealth TPU laser
          beamColor = vec3(1.05, 1.08, 1.15) * 1.15;
        } else if (uSweepKind >= 3.5) {
          // 4: Subtle pearl wrap edge
          beamColor = vec3(0.9, 0.89, 0.85) * 0.45;
        }
        totalEmissiveRadiance += beamColor * sweepBeam;`,
      )
      .replace(
        '#include <lights_physical_fragment>',
        `#include <lights_physical_fragment>
        #ifdef USE_CLEARCOAT
          material.clearcoat = clamp(mix(uClearcoatA, uClearcoatB, sweepMask), 0.0, 1.0);
          material.clearcoatRoughness = clamp(mix(uClearcoatRoughnessA, uClearcoatRoughnessB, sweepMask), 0.015, 1.0);
        #endif`,
      );
  };

  material.customProgramCacheKey = () => 'lustre-car-body-sweep-v1';

  return { material, uniforms };
}

export function applyPaintUniforms(
  uniforms: CarBodyShaderUniforms,
  material: THREE.MeshPhysicalMaterial,
  paint: PaintMaterialState,
): void {
  uniforms.uColorA.value.setHex(paint.colorA);
  uniforms.uColorB.value.setHex(paint.colorB);
  uniforms.uMetalnessA.value = paint.metalnessA;
  uniforms.uMetalnessB.value = paint.metalnessB;
  uniforms.uRoughnessA.value = paint.roughnessA;
  uniforms.uRoughnessB.value = paint.roughnessB;
  uniforms.uClearcoatA.value = paint.clearcoatA;
  uniforms.uClearcoatB.value = paint.clearcoatB;
  uniforms.uClearcoatRoughnessA.value = paint.clearcoatRoughnessA;
  uniforms.uClearcoatRoughnessB.value = paint.clearcoatRoughnessB;
  uniforms.uHazeA.value = paint.hazeA;
  uniforms.uHazeB.value = paint.hazeB;
  uniforms.uSweepProgress.value = paint.sweepProgress;
  uniforms.uSweepWidth.value = paint.sweepWidth;
  uniforms.uSweepDirection.value = paint.sweepDirection;
  uniforms.uSweepKind.value = sweepKindToInt(paint.sweepKind);

  const avgEnv = THREE.MathUtils.lerp(paint.envIntensityA, paint.envIntensityB, paint.sweepProgress);
  material.envMapIntensity = avgEnv;
}
