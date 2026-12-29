import { db, type PhotoAssetBlobRecord, type PhotoAssetKind } from '#shared/lib/index.ts';

export function buildAssetId(sessionId: string, kind: PhotoAssetKind, slotIndex?: number): string {
  return slotIndex !== undefined ? `${sessionId}:${kind}:${slotIndex}` : `${sessionId}:${kind}`;
}

export async function savePhotoAsset(record: PhotoAssetBlobRecord): Promise<PhotoAssetBlobRecord> {
  await db.assets.put(record);
  return record;
}

export async function getSessionAssets(sessionId: string): Promise<PhotoAssetBlobRecord[]> {
  return db.assets.where('sessionId').equals(sessionId).toArray();
}

export async function getSessionAssetByKind(
  sessionId: string,
  kind: PhotoAssetKind,
  slotIndex?: number,
): Promise<PhotoAssetBlobRecord | undefined> {
  return db.assets.get(buildAssetId(sessionId, kind, slotIndex));
}

export async function deleteSessionAssets(sessionId: string): Promise<number> {
  const keys = await db.assets.where('sessionId').equals(sessionId).primaryKeys();
  await db.assets.bulkDelete(keys);
  return keys.length;
}

export async function pruneSyncedSessionBlobs(): Promise<number> {
  const syncedSessions = await db.sessions.where('syncStatus').equals('SYNCED').primaryKeys();
  let removed = 0;
  for (const sessionId of syncedSessions) {
    removed += await deleteSessionAssets(sessionId);
  }
  return removed;
}
