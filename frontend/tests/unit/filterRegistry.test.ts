import { describe, expect, it } from 'vitest';
import {
  BEAUTY_PRESETS,
  DEFAULT_BEAUTY_LEVEL,
  DEFAULT_FILTER_ID,
  FilterPresetSchema,
  getBeautyPreset,
  getFilterById,
  PHOTO_FILTER_REGISTRY,
} from '#features/webgl-filters/index.ts';

describe('PHOTO_FILTER_REGISTRY (12 curated editorial wedding filters + beauty presets)', () => {
  it('contains all 12 unique curated filters passing Zod v4 schema validation', () => {
    expect(PHOTO_FILTER_REGISTRY).toHaveLength(12);
    const ids = new Set(PHOTO_FILTER_REGISTRY.map((f) => f.id));
    expect(ids.size).toBe(12);

    for (const preset of PHOTO_FILTER_REGISTRY) {
      const parsed = FilterPresetSchema.safeParse(preset);
      expect(parsed.success, `${preset.id} failed FilterPresetSchema`).toBe(true);
      expect(preset.badgeColorHex).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(preset.cssFilterFallback.length).toBeGreaterThan(0);
    }
  });

  it('resolves legacy filter IDs and falls back cleanly to atelier-true', () => {
    expect(DEFAULT_FILTER_ID).toBe('atelier-true');
    expect(getFilterById('natural-true').id).toBe('atelier-true');
    expect(getFilterById('editorial-bw').id).toBe('vogue-monochrome');
    expect(getFilterById('warm-ivory-film').id).toBe('golden-champagne');
    expect(getFilterById('unknown-filter').id).toBe('atelier-true');
  });

  it('exposes off, natural, and pro beauty polish presets with pro as default', () => {
    expect(DEFAULT_BEAUTY_LEVEL).toBe('pro');
    expect(BEAUTY_PRESETS.map((p) => p.id)).toEqual(['off', 'natural', 'pro']);
    expect(getBeautyPreset('off').strength).toBe(0);
    expect(getBeautyPreset('natural').strength).toBeCloseTo(0.35, 2);
    expect(getBeautyPreset('pro').strength).toBeCloseTo(0.58, 2);
  });
});
