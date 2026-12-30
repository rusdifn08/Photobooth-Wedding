import { describe, expect, it } from 'vitest';
import {
  getTemplatesByCategory,
  PhotoboothTemplateSchema,
  TEMPLATE_REGISTRY,
  validateTemplateSafeZones,
} from '#entities/photobooth-template/index.ts';

describe('TEMPLATE_REGISTRY (6 PNG cutout Rusdi & Risa presets)', () => {
  it('contains exactly 6 unique templates across sage-mauve and blush-sky collections', () => {
    expect(TEMPLATE_REGISTRY).toHaveLength(6);
    const ids = new Set(TEMPLATE_REGISTRY.map((t) => t.id));
    expect(ids.size).toBe(6);

    expect(getTemplatesByCategory('sage-mauve')).toHaveLength(3);
    expect(getTemplatesByCategory('blush-sky')).toHaveLength(3);
  });

  it('validates every preset against Zod v4 schema, overlay assets, and safe-zone guardrails', () => {
    for (const template of TEMPLATE_REGISTRY) {
      const parsed = PhotoboothTemplateSchema.safeParse(template);
      expect(parsed.success, `${template.id} failed Zod schema`).toBe(true);
      expect(template.assets.overlayUrl.length).toBeGreaterThan(0);
      expect(template.assets.thumbnailUrl.length).toBeGreaterThan(0);

      const zoneCheck = validateTemplateSafeZones(template);
      expect(zoneCheck.valid, zoneCheck.issues.join('; ')).toBe(true);
    }
  });

  it('matches exact 300 DPI dimensions for strip_2x6, duo_portrait, and postcard_4r_portrait', () => {
    const strips = TEMPLATE_REGISTRY.filter((t) => t.format.type === 'strip_2x6');
    expect(strips).toHaveLength(2);
    for (const strip of strips) {
      expect(strip.format.printDuplicateTo4R).toBe(true);
      expect(strip.format.widthPx).toBe(600);
      expect(strip.format.heightPx).toBe(1800);
      expect(strip.layers.photoSlots).toHaveLength(3);
    }

    const duos = TEMPLATE_REGISTRY.filter((t) => t.format.type === 'duo_portrait');
    expect(duos).toHaveLength(2);
    for (const duo of duos) {
      expect(duo.format.printDuplicateTo4R).toBe(false);
      expect(duo.format.widthPx).toBe(900);
      expect(duo.format.heightPx).toBe(1800);
      expect(duo.layers.photoSlots).toHaveLength(2);
    }

    const portraits = TEMPLATE_REGISTRY.filter((t) => t.format.type === 'postcard_4r_portrait');
    expect(portraits).toHaveLength(2);
    for (const portrait of portraits) {
      expect(portrait.format.printDuplicateTo4R).toBe(false);
      expect(portrait.format.widthPx).toBe(1350);
      expect(portrait.format.heightPx).toBe(1800);
      expect(portrait.layers.photoSlots).toHaveLength(1);
    }
  });
});
