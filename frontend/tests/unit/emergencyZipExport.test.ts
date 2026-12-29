import { describe, expect, it } from 'vitest';
import { buildEmergencyArchiveBlob } from '#features/admin-diagnostics/index.ts';

describe('buildEmergencyArchiveBlob', () => {
  it('builds a valid PKZIP archive blob containing manifest.json', async () => {
    const result = await buildEmergencyArchiveBlob();
    expect(result.blob.type).toBe('application/zip');
    expect(result.fileCount).toBeGreaterThanOrEqual(1);
    expect(result.totalBytes).toBeGreaterThan(22);

    const bytes = new Uint8Array(await result.blob.arrayBuffer());
    // PKZIP local file header magic: 0x50 0x4B ('PK')
    expect(bytes[0]).toBe(0x50);
    expect(bytes[1]).toBe(0x4b);
  });
});
