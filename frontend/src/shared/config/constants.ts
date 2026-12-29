export const WEDDING_EVENT_DEFAULTS = {
  coupleNames: 'Rusdi & Risa',
  shortMonogram: 'R&R',
  shortCodePrefix: 'RR',
  dateIso: '2026-12-29',
  dateFormattedId: '29 Desember 2026',
  dateFormattedEn: '29 December 2026',
  city: 'Jakarta',
  hashtag: '#RusdiRisaForever',
  defaultAdminPin: '2912',
} as const;

export const PRINT_DPI = 300;
export const BLEED_PX = 18;
export const SAFE_MARGIN_PX = 36;

export const PRINT_DIMENSIONS = {
  strip2x6Single: { widthPx: 600, heightPx: 1800, inchesW: 2, inchesH: 6 },
  strip2x6Dual4R: { widthPx: 1200, heightPx: 1800, inchesW: 4, inchesH: 6 },
  postcard4RPortrait: { widthPx: 1200, heightPx: 1800, inchesW: 4, inchesH: 6 },
  postcard4RLandscape: { widthPx: 1800, heightPx: 1200, inchesW: 6, inchesH: 4 },
} as const;

export const TOUCH_TARGETS = {
  minInteractivePx: 56,
  primaryCtaPx: 64,
  heroCtaPx: 76,
  shutterPx: 88,
  minGutterPx: 12,
} as const;

export const IDLE_TIMEOUTS_MS = {
  selectPhase: 45_000,
  selectWarning: 10_000,
  cameraPhase: 60_000,
  cameraWarning: 15_000,
  studioPhase: 60_000,
  studioWarning: 15_000,
  deliveryPhase: 45_000,
  thankYouDuration: 4_000,
} as const;

export const STORAGE_LIMITS = {
  maxTelemetryRecords: 2_000,
  quotaWarnRatio: 0.85,
  defaultRollCapacity: 700,
  paperWarnThreshold: 30,
  paperCriticalThreshold: 10,
} as const;

export const FPS_THRESHOLDS = {
  highCraft: 55,
  balanced: 45,
} as const;
