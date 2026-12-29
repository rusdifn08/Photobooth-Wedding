import { describe, expect, it } from 'vitest';
import {
  getTemplatesByCategory,
  PhotoboothTemplateSchema,
  TEMPLATE_REGISTRY,
  validateTemplateSafeZones,
} from '#entities/photobooth-template/index.ts';

describe('TEMPLATE_REGISTRY (17 declarative Rusdi & Risa presets)', () => {
  it('contains exactly 17 unique templates covering all 5 categories', () => {
    expect(TEMPLATE_REGISTRY).toHaveLength(17);
    const ids = new Set(TEMPLATE_REGISTRY.map((t) => t.id));
    expect(ids.size).toBe(17);

    const categories = [
      'classic-luxury',
      'editorial-print',
      'heritage-botanical',
      'analog-instant',
      'modern-fun',
    ] as const;

    for (const category of categories) {
      expect(getTemplatesByCategory(category).length).toBeGreaterThanOrEqual(2);
    }
  });

  it('validates every preset against Zod v4 schema and 300 DPI safe-zone guardrails', () => {
    for (const template of TEMPLATE_REGISTRY) {
      const parsed = PhotoboothTemplateSchema.safeParse(template);
      expect(parsed.success, `${template.id} failed Zod schema`).toBe(true);

      const zoneCheck = validateTemplateSafeZones(template);
      expect(zoneCheck.valid, zoneCheck.issues.join('; ')).toBe(true);
    }
  });

  it('duplicates all 2x6 strip formats onto 4R print sheets', () => {
    const strips = TEMPLATE_REGISTRY.filter((t) => t.format.type === 'strip_2x6');
    expect(strips.length).toBeGreaterThanOrEqual(5);
    for (const strip of strips) {
      expect(strip.format.printDuplicateTo4R).toBe(true);
      expect(strip.format.widthPx).toBe(600);
      expect(strip.format.heightPx).toBe(1800);
    }
  });
});
