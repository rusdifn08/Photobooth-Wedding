import { computeCoverCropRect } from '#shared/lib/index.ts';

export interface CaptureFrameOptions {
  unmirror?: boolean;
  cssFilter?: string;
  targetAspectRatio?: number;
  quality?: number;
}

/**
 * Captures a high-quality JPEG Blob directly from a live video or WebGL canvas source.
 * When `targetAspectRatio` is given, outputs the exact center crop matching the template slot 1:1.
 */
export async function captureFrameToBlob(
  source: HTMLVideoElement | HTMLCanvasElement,
  options: CaptureFrameOptions = {},
): Promise<Blob> {
  const { unmirror = false, cssFilter, targetAspectRatio, quality = 0.95 } = options;

  const srcWidth =
    source instanceof HTMLVideoElement ? source.videoWidth || 1280 : source.width || 1280;
  const srcHeight =
    source instanceof HTMLVideoElement ? source.videoHeight || 720 : source.height || 720;

  const srcRatio = srcWidth / srcHeight;
  const needsCrop =
    targetAspectRatio !== undefined &&
    targetAspectRatio > 0 &&
    Math.abs(srcRatio - targetAspectRatio) > 0.005;

  const crop = needsCrop
    ? computeCoverCropRect(srcWidth, srcHeight, targetAspectRatio, 1)
    : { x: 0, y: 0, width: srcWidth, height: srcHeight };

  const outWidth = Math.max(2, Math.round(crop.width));
  const outHeight = Math.max(2, Math.round(crop.height));

  const canvas = document.createElement('canvas');
  canvas.width = outWidth;
  canvas.height = outHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Cannot initialize capture canvas context');
  }

  if (cssFilter && cssFilter !== 'none') {
    ctx.filter = cssFilter;
  }

  if (unmirror) {
    ctx.translate(outWidth, 0);
    ctx.scale(-1, 1);
  }

  ctx.drawImage(source, crop.x, crop.y, crop.width, crop.height, 0, 0, outWidth, outHeight);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to encode captured frame blob'));
        }
      },
      'image/jpeg',
      quality,
    );
  });
}
