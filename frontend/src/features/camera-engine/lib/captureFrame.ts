export interface CaptureFrameOptions {
  unmirror?: boolean;
  cssFilter?: string;
  quality?: number;
}

/**
 * Captures a high-quality JPEG Blob directly from a live video or WebGL canvas source.
 */
export async function captureFrameToBlob(
  source: HTMLVideoElement | HTMLCanvasElement,
  options: CaptureFrameOptions = {},
): Promise<Blob> {
  const { unmirror = false, cssFilter, quality = 0.95 } = options;

  const width =
    source instanceof HTMLVideoElement ? source.videoWidth || 1280 : source.width || 1280;
  const height =
    source instanceof HTMLVideoElement ? source.videoHeight || 720 : source.height || 720;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Cannot initialize capture canvas context');
  }

  if (cssFilter && cssFilter !== 'none') {
    ctx.filter = cssFilter;
  }

  if (unmirror) {
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
  }

  ctx.drawImage(source, 0, 0, width, height);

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
