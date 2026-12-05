export type FinishStageId =
  | 'hero_gloss'
  | 'hazed'
  | 'polished_gloss'
  | 'ceramic_9h'
  | 'stealth_film'
  | 'colour_wrap';

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export interface ServiceMetric {
  value: string;
  label: string;
}

export interface ServiceSectionConfig {
  id: string;
  eyebrow: string;
  headlineLines: string[];
  description: string;
  metrics: ServiceMetric[];
  pricePrefix: string;
  price: string;
  alignment: 'left' | 'right';
}

export interface ColourOption {
  id: string;
  label: string;
  telemetryName: string;
  swatchColor: string;
  swatchHighlight: string;
  hex: number;
  metalness: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  envMapIntensity: number;
}

export interface ServicePackage {
  id: string;
  name: string;
  description: string;
  price: string;
  duration: string;
}

export const SITE_CONFIG = {
  brand: {
    name: 'LUSTRE',
    subtitleLeft: ['DETAILING ATELIER', 'LOS ANGELES'],
    subtitleRight: ['CORRECTION · CERAMIC', 'FILM · COLOUR'],
    heroTagline: ['Mirror finish,', 'made by hand.'],
    scrollHint: 'SCROLL TO INSPECT',
    primaryCta: 'Book an inspection',
    slotCta: 'Request a slot',
  },
  assets: {
    carModelUrl: '/assets/lustre-car.glb',
    carAoUrl: '/assets/ferrari_ao.png',
    dracoPath: '/draco/',
    fallbackImageUrl: '/src/assets/images/car_fallback_1796480379558.jpg',
    fallbackImageAlt:
      'Glossy black open-top sports car parked in a dark charcoal detailing studio with hexagonal overhead LED reflections',
  },
  navItems: [
    { id: 'services', label: 'Services', href: '#paint-correction' },
    { id: 'colour', label: 'Colour', href: '#colour-change' },
    { id: 'pricing', label: 'Pricing', href: '#inspection' },
  ] satisfies NavItem[],
  services: [
    {
      id: 'paint-correction',
      eyebrow: '01 / 04 · PAINT CORRECTION',
      headlineLines: ['SWIRLS OUT.', 'MIRROR IN.'],
      description:
        'Four years of car washes leave haze, swirls and holograms. We cut and polish every panel under inspection light until the paint reflects like glass again.',
      metrics: [
        { value: '90%+', label: 'defects removed' },
        { value: '2-stage', label: 'cut and finish' },
        { value: '1–2 days', label: 'in the studio' },
      ],
      pricePrefix: 'FROM',
      price: '$900',
      alignment: 'left',
    },
    {
      id: 'ceramic-coating',
      eyebrow: '02 / 04 · CERAMIC COATING',
      headlineLines: ['GLOSS YOU', 'COULD FALL', 'INTO.'],
      description:
        'A 9H nano-ceramic layer bonds to the clear coat. Deeper colour, water that beads and rolls off, and a car that washes clean in minutes.',
      metrics: [
        { value: '9H', label: 'surface hardness' },
        { value: '5 years', label: 'of protection' },
        { value: '-70%', label: 'wash time' },
      ],
      pricePrefix: 'FROM',
      price: '$1,500',
      alignment: 'right',
    },
    {
      id: 'protection-film',
      eyebrow: '03 / 04 · PROTECTION FILM',
      headlineLines: ['STONE CHIPS', 'HIT THE FILM.'],
      description:
        'Self-healing TPU film takes the gravel, not your paint. Gloss if you love the shine, Stealth if you want the whole car in satin.',
      metrics: [
        { value: '8.5 mil', label: 'TPU thickness' },
        { value: 'Self-heals', label: 'with sun heat' },
        { value: '10 years', label: 'warranty' },
      ],
      pricePrefix: 'FROM',
      price: '$2,200',
      alignment: 'left',
    },
  ] satisfies ServiceSectionConfig[],
  colourSection: {
    id: 'colour-change',
    eyebrow: '04 / 04 · COLOUR CHANGE',
    headlineLines: ['ANY COLOUR.', 'PAINT', 'UNTOUCHED.'],
    description: 'Wrap the car in a new finish without touching the factory paint. Tap a colour.',
    pricePrefix: 'FROM',
    price: '$4,800',
    defaultColourId: 'liquid-chrome',
  },
  colourOptions: [
    {
      id: 'liquid-chrome',
      label: 'Liquid chrome',
      telemetryName: 'LIQUID CHROME',
      swatchColor: '#b9bec6',
      swatchHighlight: '#ffffff',
      hex: 0xd9dde4,
      metalness: 0.98,
      roughness: 0.055,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.75,
    },
    {
      id: 'racing-green',
      label: 'Racing green',
      telemetryName: 'RACING GREEN',
      swatchColor: '#0e3524',
      swatchHighlight: '#276b4b',
      hex: 0x0b3321,
      metalness: 0.58,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.45,
    },
    {
      id: 'papaya',
      label: 'Papaya',
      telemetryName: 'PAPAYA',
      swatchColor: '#df5c16',
      swatchHighlight: '#ff9652',
      hex: 0xe85a12,
      metalness: 0.42,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.4,
    },
    {
      id: 'nardo-grey',
      label: 'Nardo grey',
      telemetryName: 'NARDO GREY',
      swatchColor: '#5c6168',
      swatchHighlight: '#9096a0',
      hex: 0x5c626b,
      metalness: 0.22,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.35,
    },
    {
      id: 'pearl-white',
      label: 'Pearl white',
      telemetryName: 'PEARL WHITE',
      swatchColor: '#e9e6df',
      swatchHighlight: '#ffffff',
      hex: 0xf1eee7,
      metalness: 0.35,
      roughness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.35,
    },
  ] satisfies ColourOption[],
  marqueeItems: ['CORRECT', 'COAT', 'PROTECT', 'INSPECT'],
  inspection: {
    id: 'inspection',
    headlineLines: ['BOOK AN', 'INSPECTION.'],
    description:
      'Bring the car in for 30 minutes. We measure the paint, show you every defect under our lights and give you a fixed price.',
    packages: [
      {
        id: 'gloss',
        name: 'GLOSS',
        description: 'Two-stage correction and a one-year sealant.',
        price: '$900',
        duration: '1–2 days',
      },
      {
        id: 'shield',
        name: 'SHIELD',
        description: 'Correction, 5-year ceramic, wheels and glass coated.',
        price: '$2,400',
        duration: '3 days',
      },
      {
        id: 'signature',
        name: 'SIGNATURE',
        description: 'Full-body film, ceramic on top, interior detail.',
        price: '$7,800',
        duration: '6 days',
      },
    ] satisfies ServicePackage[],
    timeSlots: [
      '09:00 AM · Morning Inspection',
      '11:30 AM · Midday Inspection',
      '02:30 PM · Afternoon Inspection',
      '04:30 PM · Late Studio Slot',
    ],
  },
  footer: {
    atelierLine: 'LUSTRE Detailing Atelier · by appointment · Los Angeles',
    attributionPrefix: '3D car:',
    attributionModel: '"Ferrari 458 Italia"',
    attributionUrl: 'https://github.com/mrdoob/three.js/blob/dev/examples/models/gltf/ferrari.glb',
    attributionAuthor: 'by vicent091036,',
    attributionLicense: 'CC BY 4.0',
    attributionLicenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    attributionSuffix: ', from the three.js examples; materials changed, badges removed.',
  },
} as const;
