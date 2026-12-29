import { PRINT_DIMENSIONS, PRINT_DPI, SAFE_MARGIN_PX } from '#shared/config/index.ts';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function inchesToPixels300Dpi(inches: number, dpi = PRINT_DPI): number {
  return Math.round(inches * dpi);
}

/**
 * Computes source crop rectangle for aspect-locked cover-fit drawing.
 */
export function computeCoverCropRect(
  sourceWidth: number,
  sourceHeight: number,
  targetWidth: number,
  targetHeight: number,
): Rect {
  if (sourceWidth <= 0 || sourceHeight <= 0 || targetWidth <= 0 || targetHeight <= 0) {
    return { x: 0, y: 0, width: Math.max(0, sourceWidth), height: Math.max(0, sourceHeight) };
  }

  const sourceRatio = sourceWidth / sourceHeight;
  const targetRatio = targetWidth / targetHeight;

  if (sourceRatio > targetRatio) {
    const cropWidth = sourceHeight * targetRatio;
    return {
      x: (sourceWidth - cropWidth) / 2,
      y: 0,
      width: cropWidth,
      height: sourceHeight,
    };
  }

  const cropHeight = sourceWidth / targetRatio;
  return {
    x: 0,
    y: (sourceHeight - cropHeight) / 2,
    width: sourceWidth,
    height: cropHeight,
  };
}

/**
 * Returns the two side-by-side 2x6 strip placement rectangles on a 4R (1200x1800) print sheet.
 */
export function computeDualStripRects(): {
  sheetWidth: number;
  sheetHeight: number;
  leftStrip: Rect;
  rightStrip: Rect;
  cutLineX: number;
} {
  const { widthPx: stripW, heightPx: stripH } = PRINT_DIMENSIONS.strip2x6Single;
  const { widthPx: sheetWidth, heightPx: sheetHeight } = PRINT_DIMENSIONS.strip2x6Dual4R;
  return {
    sheetWidth,
    sheetHeight,
    leftStrip: { x: 0, y: 0, width: stripW, height: stripH },
    rightStrip: { x: stripW, y: 0, width: stripW, height: stripH },
    cutLineX: stripW,
  };
}

/**
 * Verifies a rectangle fits cleanly inside the 300 DPI safe margin zone.
 */
export function isWithinSafeZone(
  rect: Rect,
  canvasWidth: number,
  canvasHeight: number,
  safeMarginPx = SAFE_MARGIN_PX,
): boolean {
  return (
    rect.x >= safeMarginPx &&
    rect.y >= safeMarginPx &&
    rect.x + rect.width <= canvasWidth - safeMarginPx &&
    rect.y + rect.height <= canvasHeight - safeMarginPx
  );
}
