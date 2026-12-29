export interface SyntheticStudioStreamHandle {
  stream: MediaStream;
  stop: () => void;
}

/**
 * Generates an editorial animated portrait studio preview stream (1280x720)
 * when no physical webcam is attached or camera permission is unavailable.
 */
export function createSyntheticStudioStream(): SyntheticStudioStreamHandle {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');

  let rafId = 0;
  let stopped = false;
  const startedAt = performance.now();

  const drawFrame = (now: number) => {
    if (stopped || !ctx) return;
    const t = (now - startedAt) * 0.001;

    // Warm champagne studio backdrop
    const bg = ctx.createRadialGradient(
      640 + Math.sin(t * 0.4) * 55,
      300 + Math.cos(t * 0.35) * 30,
      40,
      640,
      360,
      780,
    );
    bg.addColorStop(0, '#493D30');
    bg.addColorStop(0.52, '#241F1A');
    bg.addColorStop(1, '#12110F');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle softbox ambient arch light
    ctx.strokeStyle = 'rgba(212, 180, 122, 0.24)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(640, 355, 220 + Math.sin(t * 0.8) * 6, 0, Math.PI * 2);
    ctx.stroke();

    // Minimalist couple portrait silhouettes
    ctx.fillStyle = 'rgba(246, 241, 231, 0.16)';
    // Left figure
    ctx.beginPath();
    ctx.arc(565, 315, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(565, 520, 118, 155, 0, Math.PI, 0, false);
    ctx.fill();
    // Right figure
    ctx.beginPath();
    ctx.arc(715, 338, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(715, 535, 110, 145, 0, Math.PI, 0, false);
    ctx.fill();

    // Subtle editorial studio caption
    ctx.fillStyle = 'rgba(228, 204, 160, 0.72)';
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('LUMINA ATELIER • DEMO STUDIO CAMERA', 640, 650);

    rafId = requestAnimationFrame(drawFrame);
  };

  rafId = requestAnimationFrame(drawFrame);

  const captureFn = (
    canvas as HTMLCanvasElement & { captureStream?: (fps?: number) => MediaStream }
  ).captureStream;
  const stream = captureFn ? captureFn.call(canvas, 30) : new MediaStream();

  return {
    stream,
    stop: () => {
      stopped = true;
      cancelAnimationFrame(rafId);
      for (const track of stream.getTracks()) {
        track.stop();
      }
    },
  };
}
