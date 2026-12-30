import { create } from 'zustand';
import type { SignatureStroke } from '#entities/guest-wish/index.ts';
import { DEFAULT_TEMPLATE_ID } from '#entities/photobooth-template/index.ts';
import {
  type BeautyLevel,
  DEFAULT_BEAUTY_LEVEL,
  DEFAULT_FILTER_ID,
} from '#features/webgl-filters/index.ts';
import type { CaptureMode } from '#shared/contracts/index.ts';
import { blobManager } from '#shared/lib/index.ts';

export interface CapturedSlotEntry {
  blob: Blob;
  previewUrl: string;
}

export interface StudioStickerNode {
  id: string;
  kind: string;
  label: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

export type CloudSyncStatus = 'idle' | 'uploading' | 'synced' | 'error';

export interface SessionEditorState {
  sessionId: string | null;
  shortCode: string | null;
  guestName: string;
  mode: CaptureMode;
  templateId: string;
  filterId: string;
  beautyLevel: BeautyLevel;
  timerSeconds: 0 | 3 | 5;
  capturedSlots: Record<number, CapturedSlotEntry>;
  stickers: StudioStickerNode[];
  signatures: SignatureStroke[];
  wishText: string;
  allowLiveWall: boolean;
  printCopies: number;
  compositePrintBlob: Blob | null;
  compositeSocialBlob: Blob | null;
  compositePreviewUrl: string | null;
  voiceNoteBlob: Blob | null;
  voiceNoteUrl: string | null;
  voiceNoteMimeType: string | null;
  voiceNoteDurationMs: number;
  cloudSyncStatus: CloudSyncStatus;
  cloudShareUrl: string | null;
  cloudVoiceNoteUrl: string | null;
  cloudSyncError: string | null;
  boomerangBlob: Blob | null;
  videoBlob: Blob | null;

  initSession: (sessionId: string, shortCode: string) => void;
  setGuestName: (guestName: string) => void;
  setMode: (mode: CaptureMode) => void;
  setTemplateId: (templateId: string, defaultFilterId?: string) => void;
  setFilterId: (filterId: string) => void;
  setBeautyLevel: (level: BeautyLevel) => void;
  setTimerSeconds: (seconds: 0 | 3 | 5) => void;
  setSlotPhoto: (slotIndex: number, blob: Blob) => string;
  swapSlots: (indexA: number, indexB: number) => void;
  addSticker: (sticker: StudioStickerNode) => void;
  updateSticker: (id: string, patch: Partial<StudioStickerNode>) => void;
  removeSticker: (id: string) => void;
  addSignatureStroke: (stroke: SignatureStroke) => void;
  undoSignatureStroke: () => void;
  clearSignatures: () => void;
  setWishText: (wishText: string) => void;
  setAllowLiveWall: (allow: boolean) => void;
  setPrintCopies: (copies: number) => void;
  setRenderedComposites: (payload: {
    printBlob: Blob;
    socialBlob: Blob;
    previewUrl: string;
  }) => void;
  setVoiceNote: (payload: { blob: Blob; mimeType: string; durationMs: number } | null) => void;
  setCloudSyncState: (payload: {
    status: CloudSyncStatus;
    shareUrl?: string | null;
    voiceNoteUrl?: string | null;
    error?: string | null;
  }) => void;
  setBoomerangBlob: (blob: Blob | null) => void;
  setVideoBlob: (blob: Blob | null) => void;
  resetSession: () => void;
}

const EMPTY_STATE = {
  sessionId: null as string | null,
  shortCode: null as string | null,
  guestName: '',
  mode: 'strip_2x6' as CaptureMode,
  templateId: DEFAULT_TEMPLATE_ID,
  filterId: DEFAULT_FILTER_ID,
  beautyLevel: DEFAULT_BEAUTY_LEVEL,
  timerSeconds: 0 as 0 | 3 | 5,
  capturedSlots: {} as Record<number, CapturedSlotEntry>,
  stickers: [] as StudioStickerNode[],
  signatures: [] as SignatureStroke[],
  wishText: '',
  allowLiveWall: true,
  printCopies: 1,
  compositePrintBlob: null as Blob | null,
  compositeSocialBlob: null as Blob | null,
  compositePreviewUrl: null as string | null,
  voiceNoteBlob: null as Blob | null,
  voiceNoteUrl: null as string | null,
  voiceNoteMimeType: null as string | null,
  voiceNoteDurationMs: 0,
  cloudSyncStatus: 'idle' as CloudSyncStatus,
  cloudShareUrl: null as string | null,
  cloudVoiceNoteUrl: null as string | null,
  cloudSyncError: null as string | null,
  boomerangBlob: null as Blob | null,
  videoBlob: null as Blob | null,
};

export const useSessionEditorStore = create<SessionEditorState>()((set, get) => ({
  ...EMPTY_STATE,

  initSession: (sessionId, shortCode) => {
    const prevId = get().sessionId;
    if (prevId) {
      blobManager.revokeSessionUrls(prevId);
    }
    set({ ...EMPTY_STATE, sessionId, shortCode });
  },

  setGuestName: (guestName) => set({ guestName }),
  setMode: (mode) => set({ mode }),

  setTemplateId: (templateId, defaultFilterId) =>
    set((state) => ({
      templateId,
      filterId: defaultFilterId ?? state.filterId,
    })),

  setFilterId: (filterId) => set({ filterId }),
  setBeautyLevel: (beautyLevel) => set({ beautyLevel }),
  setTimerSeconds: (timerSeconds) => set({ timerSeconds }),

  setSlotPhoto: (slotIndex, blob) => {
    const sessionId = get().sessionId ?? 'ephemeral';
    const existing = get().capturedSlots[slotIndex];
    if (existing) {
      blobManager.revokeUrl(existing.previewUrl);
    }
    const previewUrl = blobManager.create(blob, sessionId);
    set((state) => ({
      capturedSlots: {
        ...state.capturedSlots,
        [slotIndex]: { blob, previewUrl },
      },
    }));
    return previewUrl;
  },

  swapSlots: (indexA, indexB) =>
    set((state) => {
      const a = state.capturedSlots[indexA];
      const b = state.capturedSlots[indexB];
      if (!a || !b) return state;
      return {
        capturedSlots: {
          ...state.capturedSlots,
          [indexA]: b,
          [indexB]: a,
        },
      };
    }),

  addSticker: (sticker) => set((state) => ({ stickers: [...state.stickers, sticker] })),
  updateSticker: (id, patch) =>
    set((state) => ({
      stickers: state.stickers.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    })),
  removeSticker: (id) => set((state) => ({ stickers: state.stickers.filter((s) => s.id !== id) })),

  addSignatureStroke: (stroke) => set((state) => ({ signatures: [...state.signatures, stroke] })),
  undoSignatureStroke: () => set((state) => ({ signatures: state.signatures.slice(0, -1) })),
  clearSignatures: () => set({ signatures: [] }),

  setWishText: (wishText) => set({ wishText }),
  setAllowLiveWall: (allowLiveWall) => set({ allowLiveWall }),
  setPrintCopies: (printCopies) => set({ printCopies: Math.max(1, printCopies) }),

  setRenderedComposites: ({ printBlob, socialBlob, previewUrl }) => {
    const prevUrl = get().compositePreviewUrl;
    if (prevUrl && prevUrl !== previewUrl) {
      blobManager.revokeUrl(prevUrl);
    }
    set({
      compositePrintBlob: printBlob,
      compositeSocialBlob: socialBlob,
      compositePreviewUrl: previewUrl,
    });
  },

  setVoiceNote: (payload) => {
    const prevUrl = get().voiceNoteUrl;
    if (prevUrl) {
      blobManager.revokeUrl(prevUrl);
    }
    if (!payload) {
      set({
        voiceNoteBlob: null,
        voiceNoteUrl: null,
        voiceNoteMimeType: null,
        voiceNoteDurationMs: 0,
      });
      return;
    }
    const sessionId = get().sessionId ?? 'ephemeral';
    const voiceNoteUrl = blobManager.create(payload.blob, sessionId);
    set({
      voiceNoteBlob: payload.blob,
      voiceNoteUrl,
      voiceNoteMimeType: payload.mimeType,
      voiceNoteDurationMs: payload.durationMs,
    });
  },

  setCloudSyncState: ({ status, shareUrl, voiceNoteUrl, error }) =>
    set((state) => ({
      cloudSyncStatus: status,
      cloudShareUrl: shareUrl !== undefined ? shareUrl : state.cloudShareUrl,
      cloudVoiceNoteUrl: voiceNoteUrl !== undefined ? voiceNoteUrl : state.cloudVoiceNoteUrl,
      cloudSyncError: error !== undefined ? error : state.cloudSyncError,
    })),

  setBoomerangBlob: (boomerangBlob) => set({ boomerangBlob }),
  setVideoBlob: (videoBlob) => set({ videoBlob }),

  resetSession: () => {
    const sid = get().sessionId;
    if (sid) {
      blobManager.revokeSessionUrls(sid);
    }
    set({ ...EMPTY_STATE });
  },
}));
