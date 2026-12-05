# LUSTRE — Detailing Atelier

> A scroll-choreographed 3D automotive detailing showcase built with Three.js, React, and TypeScript—guiding visitors through paint correction, 9H ceramic coating, self-healing TPU protection film, reversible colour wraps, and inspection booking inside an interactive charcoal photographic studio.

[![Live Demo](https://img.shields.io/badge/Live-Antideploy-111215?style=for-the-badge&logo=vercel&logoColor=f2eee6)](https://lustre-detailing.antideploy.app)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-0.187-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![WebGL / GLSL](https://img.shields.io/badge/WebGL%20%2F%20GLSL-Shaders-990000?style=for-the-badge&logo=webgl&logoColor=white)](https://www.khronos.org/webgl/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)

---

## Overview

**LUSTRE — Detailing Atelier** renders a real-time open-top sports car on a reflective near-black studio floor beneath procedural hexagonal overhead LED lighting. As the user scrolls forward or backward, camera framing, clearcoat roughness, swirl-haze micro-normal shaders, stealth satin transitions, and wrap pigments interpolate deterministically to tell the full detailing story from initial paint inspection to final booking.

---

## Key Features

- **Scroll-Choreographed 3D Stage (`src/scene/scrollChoreography.ts`)**: Deterministic, reversible scroll mapping drives camera orbit angles, FOV/target framing, lighting intensity, and paint material states across six stages: Hero Gloss, Paint Correction (swirl haze to mirror polish), 9H Ceramic Coating, Stealth / Gloss TPU Protection Film, Reversible Colour Change, and Inspection Packages.
- **Custom Clearcoat & Swirl-Haze Shaders (`src/scene/carMaterialShader.ts`)**: `MeshPhysicalMaterial` extended with custom GLSL shader uniforms for animated micro-swirl inspection defects, polished clearcoat depth, and sweeping studio highlight reflections.
- **Procedural Studio Environment (`src/scene/studioEnvironment.ts`)**: High-contrast hexagonal overhead softbox lighting, charcoal horizon backdrop, atmospheric dust specks, and procedural contact shadow without heavy external HDR downloads.
- **Interactive Colour Wrap Switcher**: Live, keyboard-accessible material presets (*Liquid Chrome*, *Racing Green*, *Papaya*, *Nardo Grey*, *Pearl White*) with real-time HUD paint telemetry updates.
- **Service Packages & Inspection Booking (`src/components/InspectionModal.tsx`)**: Fixed-price service tiers (*Gloss*, *Shield*, *Signature*) wired to an accessible inspection request modal with package pre-selection, slot selection, validation, and honest confirmation feedback.
- **Responsive, Accessible & Resilient**: Narrow-viewport vehicle reframing, visible keyboard focus rings, `prefers-reduced-motion` stable views, Draco-compressed glTF loading (`/draco/`), and a static fallback image (`car_fallback_1796480379558.jpg`) when WebGL is unavailable.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Language** | TypeScript, GLSL (Custom Shader Injection), HTML5, CSS3 |
| **UI Framework** | React 19, Vite 8, Tailwind CSS v4 |
| **3D & Shaders** | Three.js (`MeshPhysicalMaterial`, `GLTFLoader`, `DRACOLoader`, `PMREMGenerator`) |
| **Icons & Motion** | `lucide-react`, `motion` |
| **Testing** | Node built-in test runner (`node:test`) via `tsx` |
| **Hosting** | Antideploy (`https://lustre-detailing.antideploy.app`) |

---

## Project Structure

```text
├── index.html                        # Entry HTML, fonts (Archivo, Plus Jakarta Sans, JetBrains Mono), and meta tags
├── metadata.json                     # App metadata
├── vite.config.ts                    # Vite + Tailwind v4 config and static asset copy hook
├── public/
│   ├── assets/
│   │   └── lustre-car.glb            # Draco-compressed 3D sports car model
│   └── draco/                        # Local Draco WASM/JS decoders
└── src/
    ├── App.tsx                       # Root scroll tracker, reduced-motion handler, and state wiring
    ├── index.css                     # Tailwind CSS v4 styles and studio horizon/marquee utilities
    ├── config/
    │   └── siteConfig.ts             # Central editable brand copy, nav, services, swatches, packages, and footer
    ├── scene/
    │   ├── scrollChoreography.ts     # Pure normalized scroll-to-camera/material interpolation engine
    │   ├── scrollChoreography.test.ts# Unit tests for forward/reverse choreography determinism
    │   ├── studioEnvironment.ts      # Procedural hexagonal LED studio environment map & lighting
    │   └── carMaterialShader.ts      # GLSL swirl/haze & physical clearcoat material customization
    └── components/
        ├── StudioCanvas.tsx          # Three.js WebGL canvas, Draco loader, resize framing, and fallback handling
        ├── Navbar.tsx                # Floating rounded navigation bar and inspection CTA
        ├── StudioHud.tsx             # Persistent paint/camera telemetry readout and section tick rail
        ├── SectionOverlay.tsx        # Scroll-aligned typography, colour swatches, pricing tiers, and footer
        └── InspectionModal.tsx       # Accessible inspection appointment modal and form validation
```

---

## Getting Started

### Prerequisites

- **Node.js** 20+ (22 recommended)
- **npm** (or **bun**)

### Installation & Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start the development server on http://localhost:3000
npm run dev
```

### Verification & Production Build

```bash
# Type-check with TypeScript
npm run lint

# Run unit tests for scroll choreography
npx tsx --test src/scene/scrollChoreography.test.ts

# Build production bundle into dist/
npm run build

# Preview the production build locally
npm run preview
```

---

## Configuration

All editorial copy, navigation links, service metrics, pricing, colour wrap presets, inspection slots, and footer attribution live in [`src/config/siteConfig.ts`](src/config/siteConfig.ts) under `SITE_CONFIG`. Updating brand labels, package tiers, or finish presets does not require touching the 3D rendering pipeline.

---

## Attribution

- **3D Vehicle Asset**: [`Ferrari 458 Italia`](https://github.com/mrdoob/three.js/blob/dev/examples/models/gltf/ferrari.glb) by **vicent091036**, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), sourced from the `three.js` examples (materials modified and exterior badges removed for studio presentation).
