import { buildAssetId, savePhotoAsset } from '#entities/photo-asset/index.ts';

export async function replaceSlotAssetInDb(
  sessionId: string,
  slotIndex: number,
  blob: Blob,
  width = 1280,
  height = 720,
): Promise<void> {
  await savePhotoAsset({
    id: buildAssetId(sessionId, 'RAW_SLOT', slotIndex),
    sessionId,
    kind: 'RAW_SLOT',
    slotIndex,
    mimeType: blob.type || 'image/jpeg',
    byteSize: blob.size,
    width,
    height,
    blob,
    createdAt: Date.now(),
  });
}
