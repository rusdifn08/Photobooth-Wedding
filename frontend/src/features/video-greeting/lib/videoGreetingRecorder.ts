export interface VideoGreetingSession {
  stop: () => Promise<Blob>;
  cancel: () => void;
}

export function startVideoGreetingRecording(
  stream: MediaStream,
  maxSeconds = 15,
  onElapsed?: (seconds: number) => void,
  onAutoStop?: (blob: Blob) => void,
): VideoGreetingSession {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('MediaRecorder is unavailable on this browser');
  }

  const mimeCandidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
    'video/mp4',
  ];
  const mimeType = mimeCandidates.find((t) => MediaRecorder.isTypeSupported?.(t)) ?? '';

  const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);

  const chunks: BlobPart[] = [];
  let cancelled = false;
  let elapsed = 0;

  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) {
      chunks.push(event.data);
    }
  };

  let stoppedPromise: Promise<Blob> | null = null;

  const intervalId = window.setInterval(() => {
    elapsed += 1;
    onElapsed?.(elapsed);
    if (elapsed >= maxSeconds && recorder.state === 'recording') {
      void stop().then((blob) => {
        if (!cancelled) onAutoStop?.(blob);
      });
    }
  }, 1000);

  const stop = (): Promise<Blob> => {
    if (stoppedPromise) return stoppedPromise;
    window.clearInterval(intervalId);

    stoppedPromise = new Promise<Blob>((resolve) => {
      if (recorder.state === 'inactive') {
        resolve(new Blob(chunks, { type: mimeType || 'video/webm' }));
        return;
      }
      recorder.onstop = () => {
        resolve(new Blob(chunks, { type: mimeType || 'video/webm' }));
      };
      recorder.stop();
    });
    return stoppedPromise;
  };

  const cancel = () => {
    cancelled = true;
    window.clearInterval(intervalId);
    if (recorder.state !== 'inactive') {
      recorder.stop();
    }
  };

  recorder.start(250);
  return { stop, cancel };
}
