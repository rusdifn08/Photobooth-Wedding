import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { blobManager } from '#shared/lib/index.ts';

describe('blobManager', () => {
  let counter = 0;
  let createSpy: ReturnType<typeof vi.fn>;
  let revokeSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    counter = 0;
    createSpy = vi.fn(() => `blob:mock-${++counter}`);
    revokeSpy = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', { value: createSpy, configurable: true });
    Object.defineProperty(URL, 'revokeObjectURL', { value: revokeSpy, configurable: true });
  });

  afterEach(() => {
    blobManager.revokeAll();
    vi.restoreAllMocks();
  });

  it('tracks URLs per session and revokes 100% of them on session cleanup', () => {
    const blob = new Blob(['photo'], { type: 'image/jpeg' });
    const u1 = blobManager.create(blob, 'session-a');
    const u2 = blobManager.create(blob, 'session-a');
    const u3 = blobManager.create(blob, 'session-b');

    expect(blobManager.getActiveCount()).toBe(3);
    expect(blobManager.getSessionCount('session-a')).toBe(2);

    const revoked = blobManager.revokeSessionUrls('session-a');
    expect(revoked).toBe(2);
    expect(revokeSpy).toHaveBeenCalledWith(u1);
    expect(revokeSpy).toHaveBeenCalledWith(u2);
    expect(revokeSpy).not.toHaveBeenCalledWith(u3);
    expect(blobManager.getSessionCount('session-a')).toBe(0);
    expect(blobManager.getSessionCount('session-b')).toBe(1);
    expect(blobManager.getActiveCount()).toBe(1);
  });
});
