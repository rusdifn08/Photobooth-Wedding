import { describe, expect, it } from 'vitest';
import { generateSessionId, generateShortCode } from '#shared/lib/index.ts';

describe('shortCodeGen', () => {
  it('generates RR-XXXX human-readable codes without ambiguous characters', () => {
    for (let i = 0; i < 50; i += 1) {
      const code = generateShortCode('RR', 4);
      expect(code).toMatch(/^RR-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/);
      expect(code).not.toMatch(/[0OIL1]/);
    }
  });

  it('generates time-sortable UUIDv7-style session IDs', () => {
    const earlier = generateSessionId(1_700_000_000_000);
    const later = generateSessionId(1_700_000_060_000);
    expect(earlier).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    expect(later.localeCompare(earlier)).toBeGreaterThan(0);
  });
});
