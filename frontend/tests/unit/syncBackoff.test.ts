import { describe, expect, it } from 'vitest';
import { computeBackoffMs } from '#features/offline-sync-queue/index.ts';

describe('computeBackoffMs', () => {
  it('follows exponential backoff 2s -> 4s -> 8s -> 16s -> 32s -> max 60s', () => {
    expect(computeBackoffMs(0)).toBe(2_000);
    expect(computeBackoffMs(1)).toBe(4_000);
    expect(computeBackoffMs(2)).toBe(8_000);
    expect(computeBackoffMs(3)).toBe(16_000);
    expect(computeBackoffMs(4)).toBe(32_000);
    expect(computeBackoffMs(5)).toBe(60_000);
    expect(computeBackoffMs(10)).toBe(60_000);
  });
});
