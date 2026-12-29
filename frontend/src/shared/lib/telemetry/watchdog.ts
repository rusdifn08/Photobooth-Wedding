import { FPS_THRESHOLDS } from '#shared/config/index.ts';

export type GpuQualityTier = 'high-craft' | 'balanced' | 'safe-reduced';

export interface TelemetrySnapshot {
  fps: number;
  tier: GpuQualityTier;
  heapUsedMb: number | null;
  heapLimitMb: number | null;
  updatedAt: number;
}

type TelemetryListener = (snapshot: TelemetrySnapshot) => void;

/**
 * Monitors rolling 60-frame FPS and adaptive GPU degradation tier.
 */
class PerformanceWatchdog {
  private rafId: number | null = null;
  private frameTimestamps: number[] = [];
  private listeners = new Set<TelemetryListener>();
  private snapshot: TelemetrySnapshot = {
    fps: 60,
    tier: 'high-craft',
    heapUsedMb: null,
    heapLimitMb: null,
    updatedAt: Date.now(),
  };

  private readonly tick = (now: number): void => {
    this.frameTimestamps.push(now);
    if (this.frameTimestamps.length >= 60) {
      const first = this.frameTimestamps[0] ?? now;
      const elapsedMs = Math.max(1, now - first);
      const fps = Math.min(120, Math.round(((this.frameTimestamps.length - 1) * 1000) / elapsedMs));
      this.frameTimestamps = [];

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      const tier: GpuQualityTier = prefersReduced
        ? 'safe-reduced'
        : fps >= FPS_THRESHOLDS.highCraft
          ? 'high-craft'
          : fps >= FPS_THRESHOLDS.balanced
            ? 'balanced'
            : 'safe-reduced';

      const memory = (
        performance as unknown as {
          memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number };
        }
      ).memory;

      this.snapshot = {
        fps,
        tier,
        heapUsedMb: memory ? Math.round(memory.usedJSHeapSize / 1_048_576) : null,
        heapLimitMb: memory ? Math.round(memory.jsHeapSizeLimit / 1_048_576) : null,
        updatedAt: Date.now(),
      };

      for (const listener of this.listeners) {
        listener(this.snapshot);
      }
    }

    this.rafId = requestAnimationFrame(this.tick);
  };

  start(): void {
    if (this.rafId !== null || typeof requestAnimationFrame === 'undefined') {
      return;
    }
    this.frameTimestamps = [];
    this.rafId = requestAnimationFrame(this.tick);
  }

  stop(): void {
    if (this.rafId !== null && typeof cancelAnimationFrame !== 'undefined') {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  getSnapshot(): TelemetrySnapshot {
    return this.snapshot;
  }

  subscribe(listener: TelemetryListener): () => void {
    this.listeners.add(listener);
    listener(this.snapshot);
    return () => {
      this.listeners.delete(listener);
    };
  }
}

export const performanceWatchdog = new PerformanceWatchdog();
