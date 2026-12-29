export interface FilterUniforms {
  exposure: number;
  contrast: number;
  saturation: number;
  warmth: number;
  grain: number;
  bloom: number;
  sepia: number;
  duotone: number;
  halftone: number;
  lightLeak: number;
}

export interface PhotoFilterPreset {
  id: string;
  label: string;
  shortLabel: string;
  cssFilterFallback: string;
  uniforms: FilterUniforms;
}

export const PHOTO_FILTER_REGISTRY: readonly PhotoFilterPreset[] = [
  {
    id: 'natural-true',
    label: 'Natural True-Tone',
    shortLabel: 'Natural',
    cssFilterFallback: 'none',
    uniforms: {
      exposure: 0,
      contrast: 1,
      saturation: 1,
      warmth: 0,
      grain: 0,
      bloom: 0,
      sepia: 0,
      duotone: 0,
      halftone: 0,
      lightLeak: 0,
    },
  },
  {
    id: 'bridal-soft-glow',
    label: 'Soft Bridal Glow',
    shortLabel: 'Glow',
    cssFilterFallback: 'brightness(1.06) contrast(0.95) saturate(0.96)',
    uniforms: {
      exposure: 0.06,
      contrast: 0.94,
      saturation: 0.96,
      warmth: 0.05,
      grain: 0.02,
      bloom: 0.24,
      sepia: 0,
      duotone: 0,
      halftone: 0,
      lightLeak: 0,
    },
  },
  {
    id: 'warm-ivory-film',
    label: 'Warm Ivory Film',
    shortLabel: 'Ivory',
    cssFilterFallback: 'brightness(1.03) sepia(0.14) saturate(1.04)',
    uniforms: {
      exposure: 0.03,
      contrast: 1.02,
      saturation: 1.04,
      warmth: 0.14,
      grain: 0.05,
      bloom: 0.08,
      sepia: 0.12,
      duotone: 0,
      halftone: 0,
      lightLeak: 0,
    },
  },
  {
    id: 'kodak-portra-400',
    label: 'Kodak Portra 400',
    shortLabel: 'Portra',
    cssFilterFallback: 'brightness(1.04) contrast(0.96) saturate(1.08) sepia(0.08)',
    uniforms: {
      exposure: 0.04,
      contrast: 0.96,
      saturation: 1.08,
      warmth: 0.09,
      grain: 0.09,
      bloom: 0.06,
      sepia: 0.06,
      duotone: 0,
      halftone: 0,
      lightLeak: 0,
    },
  },
  {
    id: 'editorial-bw',
    label: 'Editorial Monochrome',
    shortLabel: 'B&W',
    cssFilterFallback: 'grayscale(1) contrast(1.16) brightness(1.02)',
    uniforms: {
      exposure: 0.02,
      contrast: 1.18,
      saturation: 0,
      warmth: 0,
      grain: 0.06,
      bloom: 0,
      sepia: 0,
      duotone: 0,
      halftone: 0,
      lightLeak: 0,
    },
  },
  {
    id: 'ballroom-crisp',
    label: 'Ballroom Low-Light Crisp',
    shortLabel: 'Crisp',
    cssFilterFallback: 'brightness(1.12) contrast(1.08) saturate(1.04)',
    uniforms: {
      exposure: 0.12,
      contrast: 1.08,
      saturation: 1.04,
      warmth: 0.02,
      grain: 0.02,
      bloom: 0.05,
      sepia: 0,
      duotone: 0,
      halftone: 0,
      lightLeak: 0,
    },
  },
  {
    id: 'analog-light-leak',
    label: 'Analog Film Light Leak',
    shortLabel: 'Leak',
    cssFilterFallback: 'brightness(1.05) saturate(1.1) sepia(0.18)',
    uniforms: {
      exposure: 0.04,
      contrast: 1.04,
      saturation: 1.08,
      warmth: 0.14,
      grain: 0.1,
      bloom: 0.1,
      sepia: 0.1,
      duotone: 0,
      halftone: 0,
      lightLeak: 0.34,
    },
  },
  {
    id: 'newsprint-halftone',
    label: 'Editorial Halftone',
    shortLabel: 'Times',
    cssFilterFallback: 'grayscale(1) contrast(1.24) brightness(1.04)',
    uniforms: {
      exposure: 0.03,
      contrast: 1.22,
      saturation: 0,
      warmth: 0.03,
      grain: 0.08,
      bloom: 0,
      sepia: 0,
      duotone: 0,
      halftone: 1,
      lightLeak: 0,
    },
  },
  {
    id: 'champagne-duotone',
    label: 'Champagne Duotone',
    shortLabel: 'Duotone',
    cssFilterFallback: 'grayscale(1) sepia(0.45) contrast(1.12)',
    uniforms: {
      exposure: 0.02,
      contrast: 1.1,
      saturation: 0,
      warmth: 0,
      grain: 0.04,
      bloom: 0,
      sepia: 0,
      duotone: 1,
      halftone: 0,
      lightLeak: 0,
    },
  },
  {
    id: 'vintage-heirloom',
    label: 'Vintage Sepia Heirloom',
    shortLabel: 'Heirloom',
    cssFilterFallback: 'sepia(0.58) contrast(1.05) brightness(0.98)',
    uniforms: {
      exposure: -0.02,
      contrast: 1.06,
      saturation: 0.85,
      warmth: 0.18,
      grain: 0.11,
      bloom: 0.04,
      sepia: 0.56,
      duotone: 0,
      halftone: 0,
      lightLeak: 0,
    },
  },
];

export function getFilterById(id: string): PhotoFilterPreset {
  return PHOTO_FILTER_REGISTRY.find((f) => f.id === id) ?? PHOTO_FILTER_REGISTRY[0];
}
