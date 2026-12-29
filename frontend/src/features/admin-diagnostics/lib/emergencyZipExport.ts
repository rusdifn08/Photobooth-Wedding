import { wrap } from 'comlink';
import { zipSync } from 'fflate';
import { db, type PhotoAssetBlobRecord, type PhotoSessionRecord } from '#shared/lib/index.ts';
import type { ZipArchiveWorkerApi, ZipEntryInput } from '#workers/index.ts';

export interface EmergencyArchiveResult {
  blob: Blob;
  fileCount: number;
  totalBytes: number;
}

function getExtension(mimeType: string): string {
  if (mimeType.includes('webp')) return 'webp';
  if (mimeType.includes('png')) return 'png';
  if (mimeType.includes('gif')) return 'gif';
  if (mimeType.includes('webm')) return 'webm';
  if (mimeType.includes('svg')) return 'svg';
  return 'jpg';
}

export async function buildEmergencyArchiveBlob(
  onProgress?: (pct: number) => void,
): Promise<EmergencyArchiveResult> {
  onProgress?.(10);
  let sessions: PhotoSessionRecord[] = [];
  let assets: PhotoAssetBlobRecord[] = [];

  try {
    [sessions, assets] = await Promise.all([db.sessions.toArray(), db.assets.toArray()]);
  } catch {
    sessions = [];
    assets = [];
  }

  const sessionMap = new Map(sessions.map((s) => [s.id, s]));
  const entries: ZipEntryInput[] = [];
  const encoder = new TextEncoder();

  entries.push({
    path: 'manifest.json',
    data: encoder.encode(
      JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          event: 'Rusdi & Risa Wedding — Lumina Atelier Booth',
          sessionCount: sessions.length,
          assetCount: assets.length,
          sessions,
        },
        null,
        2,
      ),
    ),
  });

  for (let i = 0; i < assets.length; i += 1) {
    const asset = assets[i];
    if (!asset) continue;
    const shortCode = sessionMap.get(asset.sessionId)?.shortCode ?? asset.sessionId.slice(0, 8);
    const slotSuffix = asset.slotIndex !== undefined ? `_${asset.slotIndex + 1}` : '';
    const ext = getExtension(asset.mimeType);
    const buf = new Uint8Array(await asset.blob.arrayBuffer());
    entries.push({
      path: `sessions/${shortCode}/${asset.kind.toLowerCase()}${slotSuffix}.${ext}`,
      data: buf,
    });
    onProgress?.(10 + Math.round(((i + 1) / Math.max(1, assets.length)) * 75));
  }

  let blob: Blob;
  if (typeof Worker !== 'undefined') {
    const worker = new Worker(new URL('../../../workers/zipArchive.worker.ts', import.meta.url), {
      type: 'module',
    });
    try {
      const proxy = wrap<ZipArchiveWorkerApi>(worker);
      blob = await proxy.buildArchiveZip(entries);
    } catch {
      const rec: Record<string, Uint8Array> = {};
      for (const e of entries) rec[e.path] = e.data;
      blob = new Blob([new Uint8Array(zipSync(rec, { level: 1 }))], { type: 'application/zip' });
    } finally {
      worker.terminate();
    }
  } else {
    const rec: Record<string, Uint8Array> = {};
    for (const e of entries) rec[e.path] = e.data;
    blob = new Blob([new Uint8Array(zipSync(rec, { level: 1 }))], { type: 'application/zip' });
  }

  onProgress?.(100);
  return {
    blob,
    fileCount: entries.length,
    totalBytes: blob.size,
  };
}

export function triggerBrowserDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
