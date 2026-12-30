import Dexie, { type EntityTable } from 'dexie';
import { STORAGE_LIMITS } from '#shared/config/index.ts';
import type { CaptureMode } from '#shared/contracts/index.ts';

export interface PhotoSessionRecord {
  id: string;
  shortCode: string;
  createdAt: number;
  mode: CaptureMode;
  templateId: string;
  filterId: string;
  guestName?: string;
  hasVoiceNote?: boolean;
  allowLiveWall: boolean;
  guestWishText?: string;
  printCopiesRequested: number;
  printStatus: 'NONE' | 'QUEUED' | 'PRINTING' | 'PRINTED' | 'FAILED';
  syncStatus: 'LOCAL_ONLY' | 'SYNCING' | 'SYNCED' | 'SYNC_FAILED';
  syncRetryCount: number;
  publicShareUrl?: string;
  localHotspotUrl?: string;
}

export type PhotoAssetKind =
  | 'RAW_SLOT'
  | 'COMPOSITE_PRINT_300DPI'
  | 'COMPOSITE_SOCIAL_WEBP'
  | 'BOOMERANG_GIF'
  | 'VIDEO_WEBM'
  | 'VOICE_NOTE_AUDIO'
  | 'SIGNATURE_SVG';

export interface PhotoAssetBlobRecord {
  id: string;
  sessionId: string;
  kind: PhotoAssetKind;
  slotIndex?: number;
  mimeType: string;
  byteSize: number;
  width: number;
  height: number;
  blob: Blob;
  createdAt: number;
}

export interface PrintJobAuditRecord {
  id: string;
  sessionId: string;
  copies: number;
  printerName: string;
  status: 'QUEUED' | 'SENT' | 'COMPLETED' | 'ERROR';
  errorCode?: string;
  requestedAt: number;
  completedAt?: number;
}

export interface SystemTelemetryRecord {
  id?: number;
  timestamp: number;
  level: 'INFO' | 'WARN' | 'ERROR';
  category: 'CAMERA' | 'WEBGL' | 'PRINTER' | 'SYNC' | 'MEMORY' | 'FSM';
  message: string;
  payloadJson?: string;
}

export interface SettingRecord {
  key: string;
  valueJson: string;
  updatedAt: number;
}

export class LuminaAtelierDB extends Dexie {
  sessions!: EntityTable<PhotoSessionRecord, 'id'>;
  assets!: EntityTable<PhotoAssetBlobRecord, 'id'>;
  printJobs!: EntityTable<PrintJobAuditRecord, 'id'>;
  telemetry!: EntityTable<SystemTelemetryRecord, 'id'>;
  settings!: EntityTable<SettingRecord, 'key'>;

  constructor() {
    super('lumina_atelier_rusdi_risa_db');
    this.version(1).stores({
      sessions: 'id, shortCode, createdAt, mode, printStatus, syncStatus, allowLiveWall',
      assets: 'id, sessionId, kind, slotIndex, createdAt',
      printJobs: 'id, sessionId, status, requestedAt',
      telemetry: '++id, timestamp, level, category',
      settings: 'key, updatedAt',
    });
  }
}

export const db = new LuminaAtelierDB();

export async function logTelemetry(
  level: SystemTelemetryRecord['level'],
  category: SystemTelemetryRecord['category'],
  message: string,
  payload?: unknown,
): Promise<void> {
  try {
    await db.telemetry.add({
      timestamp: Date.now(),
      level,
      category,
      message,
      payloadJson: payload !== undefined ? JSON.stringify(payload) : undefined,
    });
    const total = await db.telemetry.count();
    if (total > STORAGE_LIMITS.maxTelemetryRecords) {
      const overflow = total - STORAGE_LIMITS.maxTelemetryRecords;
      const oldestKeys = await db.telemetry.orderBy('id').limit(overflow).primaryKeys();
      await db.telemetry.bulkDelete(oldestKeys);
    }
  } catch {
    // Telemetry failures must never disrupt guest photo sessions.
  }
}

export interface StorageEstimateInfo {
  usageBytes: number;
  quotaBytes: number;
  usageRatio: number;
  warning: boolean;
}

export async function getStorageEstimate(): Promise<StorageEstimateInfo> {
  if (typeof navigator === 'undefined' || !navigator.storage?.estimate) {
    return { usageBytes: 0, quotaBytes: 0, usageRatio: 0, warning: false };
  }
  const estimate = await navigator.storage.estimate();
  const usageBytes = estimate.usage ?? 0;
  const quotaBytes = estimate.quota ?? 0;
  const usageRatio = quotaBytes > 0 ? usageBytes / quotaBytes : 0;
  return {
    usageBytes,
    quotaBytes,
    usageRatio,
    warning: usageRatio >= STORAGE_LIMITS.quotaWarnRatio,
  };
}
