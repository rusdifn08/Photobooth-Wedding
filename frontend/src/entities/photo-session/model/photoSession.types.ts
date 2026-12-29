import type { PhotoSessionRecord } from '#shared/lib/index.ts';

export type { PhotoSessionRecord };

export interface SessionSlotTransform {
  slotIndex: number;
  scale: number;
  offsetX: number;
  offsetY: number;
}
