import mitt from 'mitt';
import type { LiveWallBroadcastItem, PrinterStatus } from '#shared/contracts/index.ts';
import type { GpuQualityTier } from '#shared/lib/telemetry/watchdog.ts';

export type SoundCue = 'tap' | 'countdown-3' | 'countdown-2' | 'countdown-1' | 'shutter' | 'chime';

export type ToastIntent = 'info' | 'ready' | 'warning' | 'danger';

export type KioskEvents = {
  'shutter:flash': { durationMs?: number };
  'audio:play': { cue: SoundCue };
  'telemetry:fps': { fps: number; tier: GpuQualityTier };
  'toast:show': { message: string; intent: ToastIntent; durationMs?: number };
  'bridge:status': {
    connected: boolean;
    printerStatus: PrinterStatus;
    paperRemaining: number;
    cameraConnected: boolean;
  };
  'livewall:published': LiveWallBroadcastItem;
  'session:cleanup': { sessionId: string };
};

export const eventBus = mitt<KioskEvents>();
