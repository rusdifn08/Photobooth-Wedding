import { wrap } from 'comlink';
import { encode } from 'modern-gif';
import type { GifEncoderWorkerApi } from '#workers/index.ts';

export interface BoomerangCaptureOptions {
  frameCount?: number;
  intervalMs?: number;
  width?: number;
  height?: number;
  delayMs?: number;
  onProgress?: (progress: number) => void;
}

export async function captureAndEncodeBoomerang(
  source: HTMLVideoElement | HTMLCanvasElement,
  options: BoomerangCaptureOptions = {},
): Promise<Blob> {
  const {
    frameCount = 12,
    intervalMs = 110,
    width = 480,
    height = 360,
    delayMs = 95,
    onProgress,
  } = options;

  const frames: Uint8ClampedArray<ArrayBuffer>[] = [];
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Cannot initialize Boomerang capture context');
  }

  for (let i = 0; i < frameCount; i += 1) {
    ctx.drawImage(source, 0, 0, width, height);
    const imgData = ctx.getImageData(0, 0, width, height);
    frames.push(
      new Uint8ClampedArray(imgData.data.buffer.slice(0)) as Uint8ClampedArray<ArrayBuffer>,
    );
    onProgress?.((i + 1) / frameCount);
    if (i < frameCount - 1) {
      await new Promise((resolve) => window.setTimeout(resolve, intervalMs));
    }
  }

  if (typeof Worker !== 'undefined') {
    const worker = new Worker(new URL('../../../workers/gifEncoder.worker.ts', import.meta.url), {
      type: 'module',
    });
    try {
      const proxy = wrap<GifEncoderWorkerApi>(worker);
      return await proxy.encodeBoomerangGif({ frames, width, height, delayMs });
    } finally {
      worker.terminate();
    }
  }

  // Fallback main-thread encoding
  const reverseTail = frames.slice(1, -1).reverse();
  const sequence = [...frames, ...reverseTail];
  return encode({
    width,
    height,
    format: 'blob',
    maxColors: 128,
    frames: sequence.map((data) => ({ data, delay: delayMs })),
  });
}
