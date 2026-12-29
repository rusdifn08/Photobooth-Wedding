import { useCameraStore } from '../model/cameraStore.ts';
import {
  createSyntheticStudioStream,
  type SyntheticStudioStreamHandle,
} from './syntheticStudioStream.ts';

class MediaStreamManager {
  private activeStream: MediaStream | null = null;
  private syntheticHandle: SyntheticStudioStreamHandle | null = null;

  async listVideoDevices(): Promise<MediaDeviceInfo[]> {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.enumerateDevices) {
      return [];
    }
    const all = await navigator.mediaDevices.enumerateDevices();
    const videos = all.filter((d) => d.kind === 'videoinput');
    useCameraStore.getState().setDevices(
      videos.map((d, i) => ({
        deviceId: d.deviceId,
        label: d.label || `Camera ${i + 1}`,
      })),
    );
    return videos;
  }

  async acquireStream(preferredDeviceId?: string | null): Promise<{
    stream: MediaStream;
    isDemo: boolean;
  }> {
    this.stop();
    const store = useCameraStore.getState();
    store.setStatus('connecting');

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      this.syntheticHandle = createSyntheticStudioStream();
      this.activeStream = this.syntheticHandle.stream;
      store.setStatus('demo-studio');
      return { stream: this.activeStream, isDemo: true };
    }

    try {
      const videoConstraint: MediaTrackConstraints = preferredDeviceId
        ? {
            deviceId: { exact: preferredDeviceId },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          }
        : {
            facingMode: 'user',
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          };

      const stream = await navigator.mediaDevices.getUserMedia({
        video: videoConstraint,
        audio: false,
      });

      this.activeStream = stream;
      await this.listVideoDevices();
      store.setStatus('ready');
      return { stream, isDemo: false };
    } catch {
      this.syntheticHandle = createSyntheticStudioStream();
      this.activeStream = this.syntheticHandle.stream;
      store.setStatus('demo-studio');
      return { stream: this.activeStream, isDemo: true };
    }
  }

  getActiveStream(): MediaStream | null {
    return this.activeStream;
  }

  stop(): void {
    if (this.syntheticHandle) {
      this.syntheticHandle.stop();
      this.syntheticHandle = null;
    }
    if (this.activeStream) {
      for (const track of this.activeStream.getTracks()) {
        track.stop();
      }
      this.activeStream = null;
    }
    useCameraStore.getState().setStatus('idle');
  }
}

export const mediaStreamManager = new MediaStreamManager();
