import { describe, expect, it } from 'vitest';
import {
  computeCoverCropRect,
  computeDualStripRects,
  inchesToPixels300Dpi,
  isWithinSafeZone,
} from '#shared/lib/index.ts';

describe('dpiMath (300 DPI geometry)', () => {
  it('converts standard print inches to 300 DPI pixels accurately', () => {
    expect(inchesToPixels300Dpi(2)).toBe(600);
    expect(inchesToPixels300Dpi(4)).toBe(1200);
    expect(inchesToPixels300Dpi(6)).toBe(1800);
  });

  it('computes centered cover-fit crop rect preserving target aspect ratio', () => {
    // Wide 16:9 camera feed cropped into square 1:1 target
    const crop = computeCoverCropRect(1920, 1080, 500, 500);
    expect(crop.height).toBe(1080);
    expect(crop.width).toBe(1080);
    expect(crop.x).toBe(420);
    expect(crop.y).toBe(0);

    // Tall source cropped into landscape 6:4 target
    const cropTall = computeCoverCropRect(1000, 2000, 600, 400);
    expect(cropTall.width).toBe(1000);
    expect(Math.round(cropTall.height)).toBe(667);
    expect(cropTall.x).toBe(0);
    expect(cropTall.y).toBeGreaterThan(0);
  });

  it('duplicates 2x6 strip side-by-side onto a 4R (1200x1800) print sheet', () => {
    const dual = computeDualStripRects();
    expect(dual.sheetWidth).toBe(1200);
    expect(dual.sheetHeight).toBe(1800);
    expect(dual.leftStrip).toEqual({ x: 0, y: 0, width: 600, height: 1800 });
    expect(dual.rightStrip).toEqual({ x: 600, y: 0, width: 600, height: 1800 });
    expect(dual.cutLineX).toBe(600);
  });

  it('validates 36px safe margin boundaries', () => {
    expect(isWithinSafeZone({ x: 45, y: 90, width: 510, height: 420 }, 600, 1800)).toBe(true);
    expect(isWithinSafeZone({ x: 10, y: 90, width: 510, height: 420 }, 600, 1800)).toBe(false);
    expect(isWithinSafeZone({ x: 45, y: 1700, width: 510, height: 100 }, 600, 1800)).toBe(false);
  });
});
