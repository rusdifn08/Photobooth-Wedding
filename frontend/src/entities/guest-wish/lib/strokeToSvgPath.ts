import { getStroke } from 'perfect-freehand';
import type { SignaturePoint } from '../model/guestWish.types.ts';

function getSvgPathFromStroke(stroke: number[][]): string {
  if (stroke.length === 0) return '';

  const first = stroke[0];
  if (!first) return '';

  const d: Array<string | number> = ['M', first[0] ?? 0, first[1] ?? 0, 'Q'];
  for (let i = 0; i < stroke.length; i += 1) {
    const p0 = stroke[i];
    const p1 = stroke[(i + 1) % stroke.length];
    if (!p0 || !p1) continue;
    d.push(
      p0[0] ?? 0,
      p0[1] ?? 0,
      ((p0[0] ?? 0) + (p1[0] ?? 0)) / 2,
      ((p0[1] ?? 0) + (p1[1] ?? 0)) / 2,
    );
  }
  d.push('Z');
  return d.join(' ');
}

/**
 * Converts pointer points into a smooth pressure-sensitive closed SVG path string
 * usable in React SVG previews, Konva paths, and 300 DPI Canvas Path2D exports.
 */
export function strokePointsToSvgPath(points: SignaturePoint[], size = 6): string {
  if (points.length === 0) return '';
  const input = points.map((p) => [p.x, p.y, p.pressure ?? 0.5]);
  const outline = getStroke(input, {
    size,
    thinning: 0.5,
    smoothing: 0.55,
    streamline: 0.5,
    simulatePressure: true,
  });
  return getSvgPathFromStroke(outline);
}
