import { buildAssetId, savePhotoAsset } from '#entities/photo-asset/index.ts';
import { updatePhotoSession } from '#entities/photo-session/index.ts';
import { getTemplateById } from '#entities/photobooth-template/index.ts';
import { broadcastLiveWallItem } from '#features/offline-sync-queue/index.ts';
import { appEnv } from '#shared/config/index.ts';
import type { CaptureMode } from '#shared/contracts/index.ts';
import { extensionFromAudioMime } from './voiceNoteRecorder.ts';

export const DEFAULT_EVENT_SLUG = 'rusdi-risa-2026';

export function slugifyGuestName(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s._-]+/g, '')
    .replace(/[\s._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function buildGuestDownloadFilename(
  guestName: string,
  shortCode: string,
  ext = 'jpg',
): string {
  const slug = slugifyGuestName(guestName);
  const cleanCode = shortCode.replace(/[^A-Za-z0-9-]/g, '');
  if (slug) {
    return `Rusdi-Risa-${slug}-${cleanCode}.${ext}`;
  }
  return `Rusdi-Risa-${cleanCode}.${ext}`;
}

export function triggerPhotoDownload(blob: Blob, guestName: string, shortCode: string): void {
  const ext = blob.type.includes('webp') ? 'webp' : blob.type.includes('png') ? 'png' : 'jpg';
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = buildGuestDownloadFilename(guestName, shortCode, ext);
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

interface UploadedMediaResult {
  kind: string;
  objectKey: string;
  secureUrl: string;
  previewUrl: string;
  downloadUrl: string;
  format: string;
  byteSize: number;
}

async function uploadMediaBlob(params: {
  baseUrl: string;
  eventSlug: string;
  shortCode: string;
  guestName: string;
  kind: 'COMPOSITE_SOCIAL_WEBP' | 'COMPOSITE_PRINT_300DPI' | 'VOICE_NOTE_AUDIO';
  format: string;
  blob: Blob;
}): Promise<UploadedMediaResult> {
  const qs = new URLSearchParams({
    eventSlug: params.eventSlug,
    shortCode: params.shortCode,
    kind: params.kind,
    format: params.format,
  });
  if (params.guestName.trim()) {
    qs.set('guestName', params.guestName.trim());
  }

  const response = await fetch(`${params.baseUrl}/v1/guest/media/upload?${qs.toString()}`, {
    method: 'POST',
    headers: {
      'Content-Type': params.blob.type || 'application/octet-stream',
    },
    body: params.blob,
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Upload failed (${response.status}): ${errText}`);
  }
  return (await response.json()) as UploadedMediaResult;
}

export interface SaveAndSyncGuestKeepsakeInput {
  sessionId: string;
  shortCode: string;
  guestName: string;
  mode: CaptureMode;
  templateId: string;
  filterId: string;
  allowLiveWall: boolean;
  wishText?: string;
  printCopies: number;
  socialBlob: Blob | null;
  printBlob: Blob | null;
  localPreviewUrl: string | null;
  voiceNoteBlob: Blob | null;
  voiceNoteMimeType?: string | null;
  localVoiceNoteUrl?: string | null;
}

export interface SaveAndSyncGuestKeepsakeOutput {
  synced: boolean;
  shareUrl: string;
  voiceNoteUrl: string | null;
  error?: string;
}

export async function saveAndSyncGuestKeepsake(
  input: SaveAndSyncGuestKeepsakeInput,
): Promise<SaveAndSyncGuestKeepsakeOutput> {
  const baseUrl = appEnv.VITE_CLOUD_API_URL.replace(/\/+$/, '');
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const localShareUrl = `${origin}/p/${encodeURIComponent(input.shortCode)}`;
  const cleanName = input.guestName.trim();
  const template = getTemplateById(input.templateId);

  // 1. Always persist voice note + guest metadata locally first (offline-safe).
  if (input.voiceNoteBlob) {
    const vnMime = input.voiceNoteMimeType || input.voiceNoteBlob.type || 'audio/webm';
    await savePhotoAsset({
      id: buildAssetId(input.sessionId, 'VOICE_NOTE_AUDIO'),
      sessionId: input.sessionId,
      kind: 'VOICE_NOTE_AUDIO',
      mimeType: vnMime,
      byteSize: input.voiceNoteBlob.size,
      width: 0,
      height: 0,
      blob: input.voiceNoteBlob,
      createdAt: Date.now(),
    });
  }

  await updatePhotoSession(input.sessionId, {
    guestName: cleanName || undefined,
    hasVoiceNote: Boolean(input.voiceNoteBlob),
    allowLiveWall: input.allowLiveWall,
  });

  // 2. Broadcast immediately to local Live Wall tabs so photo + guest name + VN appear live.
  if (input.allowLiveWall && input.localPreviewUrl) {
    broadcastLiveWallItem({
      sessionId: input.sessionId,
      shortCode: input.shortCode,
      guestName: cleanName || undefined,
      voiceNoteUrl: input.localVoiceNoteUrl || undefined,
      mode: input.mode,
      templateName: template.name,
      previewUrl: input.localPreviewUrl,
      wishText: input.wishText || undefined,
      createdAt: Date.now(),
      featured: true,
    });
  }

  // 3. Upload photo + voice note together into Neon Object Storage & sync session in NeonDB.
  try {
    const uploadedAssets: Array<{
      kind: 'COMPOSITE_SOCIAL_WEBP' | 'COMPOSITE_PRINT_300DPI' | 'VOICE_NOTE_AUDIO';
      cloudinaryPublicId: string;
      secureUrl: string;
      format: string;
      width: number;
      height: number;
      byteSize: number;
    }> = [];

    let remoteVoiceNoteUrl: string | null = null;

    if (input.socialBlob) {
      const socialExt = input.socialBlob.type.includes('webp') ? 'webp' : 'jpg';
      const up = await uploadMediaBlob({
        baseUrl,
        eventSlug: DEFAULT_EVENT_SLUG,
        shortCode: input.shortCode,
        guestName: cleanName,
        kind: 'COMPOSITE_SOCIAL_WEBP',
        format: socialExt,
        blob: input.socialBlob,
      });
      uploadedAssets.push({
        kind: 'COMPOSITE_SOCIAL_WEBP',
        cloudinaryPublicId: up.objectKey,
        secureUrl: up.secureUrl,
        format: up.format,
        width: template.format.widthPx,
        height: template.format.heightPx,
        byteSize: up.byteSize,
      });
    }

    if (input.printBlob) {
      const up = await uploadMediaBlob({
        baseUrl,
        eventSlug: DEFAULT_EVENT_SLUG,
        shortCode: input.shortCode,
        guestName: cleanName,
        kind: 'COMPOSITE_PRINT_300DPI',
        format: 'jpg',
        blob: input.printBlob,
      });
      uploadedAssets.push({
        kind: 'COMPOSITE_PRINT_300DPI',
        cloudinaryPublicId: up.objectKey,
        secureUrl: up.secureUrl,
        format: up.format,
        width: template.format.printDuplicateTo4R ? 1200 : template.format.widthPx,
        height: template.format.heightPx,
        byteSize: up.byteSize,
      });
    }

    if (input.voiceNoteBlob) {
      const vnMime = input.voiceNoteMimeType || input.voiceNoteBlob.type || 'audio/webm';
      const vnExt = extensionFromAudioMime(vnMime);
      const up = await uploadMediaBlob({
        baseUrl,
        eventSlug: DEFAULT_EVENT_SLUG,
        shortCode: input.shortCode,
        guestName: cleanName,
        kind: 'VOICE_NOTE_AUDIO',
        format: vnExt,
        blob: input.voiceNoteBlob,
      });
      remoteVoiceNoteUrl = up.previewUrl;
      uploadedAssets.push({
        kind: 'VOICE_NOTE_AUDIO',
        cloudinaryPublicId: up.objectKey,
        secureUrl: up.secureUrl,
        format: up.format,
        width: 0,
        height: 0,
        byteSize: up.byteSize,
      });
    }

    if (uploadedAssets.length > 0) {
      const syncRes = await fetch(`${baseUrl}/v1/guest/sessions/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: input.sessionId,
          eventSlug: DEFAULT_EVENT_SLUG,
          kioskDeviceId: 'mobile-web',
          shortCode: input.shortCode,
          guestName: cleanName || undefined,
          captureMode: input.mode,
          templateId: input.templateId,
          filterId: input.filterId,
          allowLiveWall: input.allowLiveWall,
          printCopiesRequested: input.printCopies,
          printStatus: 'NONE',
          guestWishText: input.wishText || undefined,
          capturedAt: new Date().toISOString(),
          assets: uploadedAssets,
        }),
      });

      if (!syncRes.ok) {
        const errText = await syncRes.text().catch(() => '');
        throw new Error(`Sync failed (${syncRes.status}): ${errText}`);
      }

      const syncJson = (await syncRes.json()) as { publicShareUrl?: string };
      const finalShareUrl = syncJson.publicShareUrl || localShareUrl;
      await updatePhotoSession(input.sessionId, {
        syncStatus: 'SYNCED',
        publicShareUrl: finalShareUrl,
      });
      return {
        synced: true,
        shareUrl: finalShareUrl,
        voiceNoteUrl: remoteVoiceNoteUrl,
      };
    }

    return { synced: false, shareUrl: localShareUrl, voiceNoteUrl: null };
  } catch (err) {
    await updatePhotoSession(input.sessionId, {
      syncStatus: 'LOCAL_ONLY',
    }).catch(() => {});
    return {
      synced: false,
      shareUrl: localShareUrl,
      voiceNoteUrl: input.localVoiceNoteUrl ?? null,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
