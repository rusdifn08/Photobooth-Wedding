import { create } from 'zustand';
import { type GpuQualityTier, performanceWatchdog } from '#shared/lib/index.ts';

export interface TasteFxState {
  tier: GpuQualityTier;
  manualOverride: GpuQualityTier | null;
  filmGrainEnabled: boolean;
  lightLeakEnabled: boolean;
  halftoneEnabled: boolean;
  setManualOverride: (override: GpuQualityTier | null) => void;
  setFxFlags: (patch: {
    filmGrainEnabled?: boolean;
    lightLeakEnabled?: boolean;
    halftoneEnabled?: boolean;
  }) => void;
  getEffectiveTier: () => GpuQualityTier;
}

export const useTasteFxStore = create<TasteFxState>()((set, get) => ({
  tier: performanceWatchdog.getSnapshot().tier,
  manualOverride: null,
  filmGrainEnabled: true,
  lightLeakEnabled: false,
  halftoneEnabled: false,
  setManualOverride: (manualOverride) => set({ manualOverride }),
  setFxFlags: (patch) => set((state) => ({ ...state, ...patch })),
  getEffectiveTier: () => get().manualOverride ?? get().tier,
}));

export function attachTasteFxWatchdog(): () => void {
  return performanceWatchdog.subscribe((snap) => {
    if (useTasteFxStore.getState().tier !== snap.tier) {
      useTasteFxStore.setState({ tier: snap.tier });
    }
  });
}
