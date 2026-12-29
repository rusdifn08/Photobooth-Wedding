import { expose } from 'comlink';
import { zipSync } from 'fflate';

export interface ZipEntryInput {
  path: string;
  data: Uint8Array;
}

const api = {
  async buildArchiveZip(entries: ZipEntryInput[]): Promise<Blob> {
    const record: Record<string, Uint8Array> = {};
    for (const entry of entries) {
      record[entry.path] = entry.data;
    }
    const zipped = zipSync(record, { level: 1 });
    return new Blob([new Uint8Array(zipped)], { type: 'application/zip' });
  },
};

export type ZipArchiveWorkerApi = typeof api;

expose(api);
