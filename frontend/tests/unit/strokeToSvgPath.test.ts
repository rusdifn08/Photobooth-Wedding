import { describe, expect, it } from 'vitest';
import { strokePointsToSvgPath } from '#entities/guest-wish/index.ts';

describe('strokePointsToSvgPath', () => {
  it('returns empty string for empty point array', () => {
    expect(strokePointsToSvgPath([])).toBe('');
  });

  it('produces a closed quadratic SVG path from freehand points', () => {
    const path = strokePointsToSvgPath(
      [
        { x: 10, y: 10, pressure: 0.5 },
        { x: 24, y: 18, pressure: 0.6 },
        { x: 48, y: 14, pressure: 0.4 },
        { x: 72, y: 28, pressure: 0.5 },
      ],
      6,
    );
    expect(path.startsWith('M ')).toBe(true);
    expect(path).toContain(' Q ');
    expect(path.endsWith(' Z')).toBe(true);
  });
});
