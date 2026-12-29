import { describe, expect, it } from 'vitest';
import { auditSemanticThemeContrast, contrastRatio } from '#shared/design-system/index.ts';

describe('WCAG 2.2 dual-theme contrast audit', () => {
  it('computes known reference contrast ratio accurately', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBe(21);
    expect(contrastRatio('#FAF7F2', '#FAF7F2')).toBe(1);
  });

  it('passes all semantic contrast thresholds for ivory-atelier (Light)', () => {
    const results = auditSemanticThemeContrast('ivory-atelier');
    for (const entry of results) {
      expect(entry.passed, `${entry.pair} ratio ${entry.ratio} < ${entry.minimumRequired}`).toBe(
        true,
      );
    }
    const primary = results.find((r) => r.pair === 'ink.primary / surface.canvas');
    expect(primary?.level).toBe('AAA');
  });

  it('passes all semantic contrast thresholds for ballroom-nocturne (Dark)', () => {
    const results = auditSemanticThemeContrast('ballroom-nocturne');
    for (const entry of results) {
      expect(entry.passed, `${entry.pair} ratio ${entry.ratio} < ${entry.minimumRequired}`).toBe(
        true,
      );
    }
    const primary = results.find((r) => r.pair === 'ink.primary / surface.canvas');
    expect(primary?.level).toBe('AAA');
  });
});
