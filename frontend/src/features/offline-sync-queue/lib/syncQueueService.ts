import { listPendingSyncSessions, updatePhotoSession } from '#entities/photo-session/index.ts';
import type { LiveWallBroadcastItem } from '#shared/contracts/index.ts';
import { eventBus, logTelemetry } from '#shared/lib/index.ts';

const LIVE_WALL_CHANNEL_NAME = 'lumina-atelier-live-wall';

/**
 * Exponential backoff progression: 2s, 4s, 8s, 16s, 32s, capped at 60s.
 */
export function computeBackoffMs(retryCount: number): number {
  const clamped = Math.max(0, retryCount);
  return Math.min(60_000, 2_000 * 2 ** clamped);
}

export function broadcastLiveWallItem(item: LiveWallBroadcastItem): void {
  eventBus.emit('livewall:published', item);
  if (typeof BroadcastChannel === 'undefined') {
    return;
  }
  try {
    const channel = new BroadcastChannel(LIVE_WALL_CHANNEL_NAME);
    channel.postMessage(item);
    channel.close();
  } catch {
    // Non-fatal in environments restricting BroadcastChannel.
  }
}

export function subscribeLiveWallBroadcast(
  onItem: (item: LiveWallBroadcastItem) => void,
): () => void {
  const busHandler = (item: LiveWallBroadcastItem) => onItem(item);
  eventBus.on('livewall:published', busHandler);

  let channel: BroadcastChannel | null = null;
  if (typeof BroadcastChannel !== 'undefined') {
    try {
      channel = new BroadcastChannel(LIVE_WALL_CHANNEL_NAME);
      channel.onmessage = (event) => {
        if (event.data) {
          onItem(event.data as LiveWallBroadcastItem);
        }
      };
    } catch {
      channel = null;
    }
  }

  return () => {
    eventBus.off('livewall:published', busHandler);
    channel?.close();
  };
}

export async function processPendingSyncQueue(): Promise<{
  syncedCount: number;
  failedCount: number;
}> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { syncedCount: 0, failedCount: 0 };
  }

  const pending = await listPendingSyncSessions();
  let syncedCount = 0;
  let failedCount = 0;

  for (const session of pending) {
    try {
      await updatePhotoSession(session.id, { syncStatus: 'SYNCING' });
      // Local-first placeholder sync marker until Cloud Backend-API endpoint is live
      await updatePhotoSession(session.id, {
        syncStatus: 'LOCAL_ONLY',
        syncRetryCount: session.syncRetryCount + 1,
      });
      syncedCount += 1;
    } catch (error) {
      failedCount += 1;
      await updatePhotoSession(session.id, {
        syncStatus: 'SYNC_FAILED',
        syncRetryCount: session.syncRetryCount + 1,
      });
      void logTelemetry('WARN', 'SYNC', 'Background sync retry scheduled', {
        sessionId: session.id,
        error: String(error),
      });
    }
  }

  return { syncedCount, failedCount };
}
