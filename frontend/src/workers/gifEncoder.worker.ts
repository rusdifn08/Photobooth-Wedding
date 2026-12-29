import { expose } from 'comlink';
import { encode } from 'modern-gif';

export interface EncodeBoomerangPayload {
  frames: Array<ImageBitmap | Uint8ClampedArray<ArrayBuffer>>;
  width: number;
  height: number;
  delayMs?: number;
}

const api = {
  async encodeBoomerangGif(payload: EncodeBoomerangPayload): Promise<Blob> {
    const { frames, width, height, delayMs = 95 } = payload;
    if (frames.length === 0) {
      throw new Error('Cannot encode Boomerang GIF with zero frames');
    }

    // Build ping-pong loop: [0, 1, ..., n-1, n-2, ..., 1]
    const reverseTail = frames.slice(1, -1).reverse();
    const sequence = [...frames, ...reverseTail];

    const blob = await encode({
      width,
      height,
      format: 'blob',
      maxColors: 128,
      frames: sequence.map((data) => ({
        data,
        delay: delayMs,
      })),
    });

    for (const frame of frames) {
      if (typeof ImageBitmap !== 'undefined' && frame instanceof ImageBitmap) {
        frame.close();
      }
    }

    return blob;
  },
};

export type GifEncoderWorkerApi = typeof api;

expose(api);
