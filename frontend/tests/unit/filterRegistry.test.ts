import { describe, expect, it } from 'vitest';
import { getFilterById, PHOTO_FILTER_REGISTRY } from '#features/webgl-filters/index.ts';

describe('PHOTO_FILTER_REGISTRY (10 GPU + CSS fallback filters)', () => {
  it('contains all 10 unique curated wedding filters with CSS fallbacks', () => {
    expect(PHOTO_FILTER_REGISTRY).toHaveLength(10);
    const ids = new Set(PHOTO_FILTER_REGISTRY.map((f) => f.id));
    expect(ids.size).toBe(10);

    for (const preset of PHOTO_FILTER_REGISTRY) {
      expect(preset.label.length).toBeGreaterThan(2);
      expect(preset.cssFilterFallback.length).toBeGreaterThan(0);
    }
  });

  it('falls back to natural-true for unknown filter IDs', () => {
    expect(getFilterById('unknown-filter').id).toBe('natural-true');
  });
});
