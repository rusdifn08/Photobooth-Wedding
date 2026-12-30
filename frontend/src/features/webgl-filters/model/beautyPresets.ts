export type BeautyLevel = 'off' | 'natural' | 'pro';

export interface BeautyPreset {
  id: BeautyLevel;
  labelId: string;
  labelEn: string;
  strength: number;
  skinBrighten: number;
  antiShine: number;
  detailClarity: number;
}

export const DEFAULT_BEAUTY_LEVEL: BeautyLevel = 'pro';

export const BEAUTY_PRESETS: readonly BeautyPreset[] = [
  {
    id: 'off',
    labelId: 'Off',
    labelEn: 'Off',
    strength: 0,
    skinBrighten: 0,
    antiShine: 0,
    detailClarity: 0,
  },
  {
    id: 'natural',
    labelId: 'Alami',
    labelEn: 'Natural',
    strength: 0.35,
    skinBrighten: 0.04,
    antiShine: 0.24,
    detailClarity: 0.14,
  },
  {
    id: 'pro',
    labelId: 'Pro',
    labelEn: 'Pro',
    strength: 0.58,
    skinBrighten: 0.075,
    antiShine: 0.4,
    detailClarity: 0.24,
  },
];

export function getBeautyPreset(level: BeautyLevel): BeautyPreset {
  return BEAUTY_PRESETS.find((preset) => preset.id === level) ?? BEAUTY_PRESETS[2];
}
