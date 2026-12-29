import { pruneSyncedSessionBlobs } from '#entities/photo-asset/index.ts';
import {
  blobManager,
  db,
  getStorageEstimate,
  logTelemetry,
  type StorageEstimateInfo,
  type SystemTelemetryRecord,
} from '#shared/lib/index.ts';

export interface DiagnosticsSnapshot {
  storage: StorageEstimateInfo;
  activeBlobUrls: number;
  totalSessions: number;
  totalAssets: number;
  pendingSyncCount: number;
  recentLogs: SystemTelemetryRecord[];
}

export async function readDiagnosticsSnapshot(): Promise<DiagnosticsSnapshot> {
  const storage = await getStorageEstimate();
  const activeBlobUrls = blobManager.getActiveCount();

  try {
    const [totalSessions, totalAssets, pendingSyncCount, recentLogs] = await Promise.all([
      db.sessions.count(),
      db.assets.count(),
      db.sessions.where('syncStatus').anyOf(['LOCAL_ONLY', 'SYNC_FAILED']).count(),
      db.telemetry.orderBy('id').reverse().limit(25).toArray(),
    ]);
    return {
      storage,
      activeBlobUrls,
      totalSessions,
      totalAssets,
      pendingSyncCount,
      recentLogs,
    };
  } catch {
    return {
      storage,
      activeBlobUrls,
      totalSessions: 0,
      totalAssets: 0,
      pendingSyncCount: 0,
      recentLogs: [],
    };
  }
}

export async function pruneSyncedStorage(): Promise<number> {
  try {
    const removed = await pruneSyncedSessionBlobs();
    void logTelemetry('INFO', 'MEMORY', 'Pruned synced session blobs', { removed });
    return removed;
  } catch {
    return 0;
  }
}
