import { db, type PhotoSessionRecord } from '#shared/lib/index.ts';

export async function createPhotoSession(record: PhotoSessionRecord): Promise<PhotoSessionRecord> {
  await db.sessions.put(record);
  return record;
}

export async function getPhotoSession(id: string): Promise<PhotoSessionRecord | undefined> {
  return db.sessions.get(id);
}

export async function findSessionByShortCode(
  shortCode: string,
): Promise<PhotoSessionRecord | undefined> {
  return db.sessions.where('shortCode').equals(shortCode.toUpperCase()).first();
}

export async function updatePhotoSession(
  id: string,
  patch: Partial<PhotoSessionRecord>,
): Promise<void> {
  await db.sessions.update(id, patch);
}

export async function listRecentSessions(limit = 50): Promise<PhotoSessionRecord[]> {
  return db.sessions.orderBy('createdAt').reverse().limit(limit).toArray();
}

export async function listLiveWallSessions(limit = 24): Promise<PhotoSessionRecord[]> {
  const recent = await db.sessions
    .orderBy('createdAt')
    .reverse()
    .limit(limit * 2)
    .toArray();
  return recent.filter((s) => s.allowLiveWall).slice(0, limit);
}

export async function listPendingSyncSessions(): Promise<PhotoSessionRecord[]> {
  return db.sessions.where('syncStatus').anyOf(['LOCAL_ONLY', 'SYNC_FAILED']).toArray();
}
