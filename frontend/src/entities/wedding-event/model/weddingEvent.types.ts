import type { CaptureMode } from '#shared/contracts/index.ts';

export interface WeddingEventConfig {
  coupleNames: string;
  shortMonogram: string;
  shortCodePrefix: string;
  dateIso: string;
  dateFormattedId: string;
  dateFormattedEn: string;
  city: string;
  hashtag: string;
  adminPin: string;
  maxPrintCopiesPerSession: number;
  paperRemaining: number;
  enabledModes: Record<CaptureMode, boolean>;
  disabledTemplateIds: string[];
  defaultFilterId: string;
  defaultTimerSeconds: 0 | 3 | 5;
  printGammaLift: number;
}
