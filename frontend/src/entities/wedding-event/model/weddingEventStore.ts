import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { STORAGE_LIMITS, WEDDING_EVENT_DEFAULTS } from '#shared/config/index.ts';
import type { CaptureMode } from '#shared/contracts/index.ts';
import type { WeddingEventConfig } from './weddingEvent.types.ts';

export interface WeddingEventStoreState {
  config: WeddingEventConfig;
  updateConfig: (patch: Partial<WeddingEventConfig>) => void;
  setModeEnabled: (mode: CaptureMode, enabled: boolean) => void;
  toggleTemplateEnabled: (templateId: string) => void;
  isTemplateEnabled: (templateId: string) => boolean;
  decrementPaper: (copies: number) => void;
  resetPaperRoll: (count?: number) => void;
  verifyPin: (pin: string) => boolean;
}

const DEFAULT_CONFIG: WeddingEventConfig = {
  coupleNames: WEDDING_EVENT_DEFAULTS.coupleNames,
  shortMonogram: WEDDING_EVENT_DEFAULTS.shortMonogram,
  shortCodePrefix: WEDDING_EVENT_DEFAULTS.shortCodePrefix,
  dateIso: WEDDING_EVENT_DEFAULTS.dateIso,
  dateFormattedId: WEDDING_EVENT_DEFAULTS.dateFormattedId,
  dateFormattedEn: WEDDING_EVENT_DEFAULTS.dateFormattedEn,
  city: WEDDING_EVENT_DEFAULTS.city,
  hashtag: WEDDING_EVENT_DEFAULTS.hashtag,
  adminPin: WEDDING_EVENT_DEFAULTS.defaultAdminPin,
  maxPrintCopiesPerSession: 4,
  paperRemaining: STORAGE_LIMITS.defaultRollCapacity,
  enabledModes: {
    strip_2x6: true,
    postcard_4r: true,
    boomerang_gif: true,
    video_greeting: true,
  },
  disabledTemplateIds: [],
  defaultFilterId: 'natural-true',
  defaultTimerSeconds: 3,
  printGammaLift: 0.04,
};

export const useWeddingEventStore = create<WeddingEventStoreState>()(
  persist(
    (set, get) => ({
      config: DEFAULT_CONFIG,
      updateConfig: (patch) =>
        set((state) => ({
          config: { ...state.config, ...patch },
        })),
      setModeEnabled: (mode, enabled) =>
        set((state) => ({
          config: {
            ...state.config,
            enabledModes: {
              ...state.config.enabledModes,
              [mode]: enabled,
            },
          },
        })),
      toggleTemplateEnabled: (templateId) =>
        set((state) => {
          const exists = state.config.disabledTemplateIds.includes(templateId);
          return {
            config: {
              ...state.config,
              disabledTemplateIds: exists
                ? state.config.disabledTemplateIds.filter((id) => id !== templateId)
                : [...state.config.disabledTemplateIds, templateId],
            },
          };
        }),
      isTemplateEnabled: (templateId) => !get().config.disabledTemplateIds.includes(templateId),
      decrementPaper: (copies) =>
        set((state) => ({
          config: {
            ...state.config,
            paperRemaining: Math.max(0, state.config.paperRemaining - Math.max(0, copies)),
          },
        })),
      resetPaperRoll: (count = STORAGE_LIMITS.defaultRollCapacity) =>
        set((state) => ({
          config: {
            ...state.config,
            paperRemaining: Math.max(0, count),
          },
        })),
      verifyPin: (pin) => get().config.adminPin === pin,
    }),
    {
      name: 'lumina-atelier:event-config',
    },
  ),
);
