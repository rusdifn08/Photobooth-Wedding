export interface VoiceNoteResult {
  blob: Blob;
  mimeType: string;
  durationMs: number;
}

export interface VoiceNoteRecorderHandle {
  start: () => Promise<void>;
  stop: () => Promise<VoiceNoteResult | null>;
  cancel: () => void;
}

const PREFERRED_AUDIO_MIME_TYPES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/mp4',
  'audio/ogg;codecs=opus',
  'audio/ogg',
];

export function pickSupportedAudioMimeType(): string {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return 'audio/webm';
  }
  for (const candidate of PREFERRED_AUDIO_MIME_TYPES) {
    if (MediaRecorder.isTypeSupported(candidate)) {
      return candidate;
    }
  }
  return '';
}

export function extensionFromAudioMime(mimeType: string): string {
  const lower = mimeType.toLowerCase();
  if (lower.includes('mp4') || lower.includes('m4a') || lower.includes('aac')) return 'm4a';
  if (lower.includes('ogg')) return 'ogg';
  if (lower.includes('wav')) return 'wav';
  if (lower.includes('mpeg') || lower.includes('mp3')) return 'mp3';
  return 'webm';
}

export function createVoiceNoteRecorder(
  onTick?: (elapsedSeconds: number) => void,
  maxSeconds = 60,
): VoiceNoteRecorderHandle {
  let stream: MediaStream | null = null;
  let recorder: MediaRecorder | null = null;
  let chunks: BlobPart[] = [];
  let timerId: number | null = null;
  let startedAt = 0;
  let activeMimeType = 'audio/webm';
  let stopResolver: ((res: VoiceNoteResult | null) => void) | null = null;

  const cleanup = () => {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
    if (stream) {
      for (const track of stream.getTracks()) {
        track.stop();
      }
      stream = null;
    }
    recorder = null;
  };

  return {
    async start() {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        throw new Error('Microphone API unavailable');
      }
      if (typeof MediaRecorder === 'undefined') {
        throw new Error('MediaRecorder unavailable');
      }

      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chosenMime = pickSupportedAudioMimeType();
      activeMimeType = chosenMime || 'audio/webm';
      chunks = [];

      recorder = chosenMime
        ? new MediaRecorder(stream, { mimeType: chosenMime })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      recorder.onstop = () => {
        const durationMs = Math.max(0, Date.now() - startedAt);
        const resolvedMime = recorder?.mimeType || activeMimeType || 'audio/webm';
        const blob = new Blob(chunks, { type: resolvedMime });
        const resolve = stopResolver;
        stopResolver = null;
        cleanup();
        if (resolve) {
          resolve(blob.size > 0 ? { blob, mimeType: resolvedMime, durationMs } : null);
        }
      };

      startedAt = Date.now();
      recorder.start(250);
      onTick?.(0);

      timerId = window.setInterval(() => {
        const elapsed = Math.floor((Date.now() - startedAt) / 1000);
        onTick?.(Math.min(maxSeconds, elapsed));
        if (elapsed >= maxSeconds && recorder && recorder.state === 'recording') {
          recorder.stop();
        }
      }, 250);
    },

    stop() {
      if (!recorder || recorder.state === 'inactive') {
        cleanup();
        return Promise.resolve(null);
      }
      return new Promise<VoiceNoteResult | null>((resolve) => {
        stopResolver = resolve;
        recorder?.stop();
      });
    },

    cancel() {
      stopResolver = null;
      if (recorder && recorder.state !== 'inactive') {
        try {
          recorder.stop();
        } catch {
          // Ignore teardown stop error
        }
      }
      cleanup();
    },
  };
}
