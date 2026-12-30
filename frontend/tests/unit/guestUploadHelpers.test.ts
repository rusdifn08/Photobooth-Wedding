import { describe, expect, it } from 'vitest';
import {
  buildGuestDownloadFilename,
  extensionFromAudioMime,
  slugifyGuestName,
} from '#features/voice-note/index.ts';

describe('guest upload & voice note naming helpers', () => {
  it('slugifies guest names safely for Neon Object Storage paths', () => {
    expect(slugifyGuestName('Budi Santoso')).toBe('budi-santoso');
    expect(slugifyGuestName('  Siti  Rahma_Wati! ')).toBe('siti-rahma-wati');
    expect(slugifyGuestName('***')).toBe('');
  });

  it('builds consistent download filenames pairing guest name with short code', () => {
    expect(buildGuestDownloadFilename('Budi Santoso', 'RR-482A', 'jpg')).toBe(
      'Rusdi-Risa-budi-santoso-RR-482A.jpg',
    );
    expect(buildGuestDownloadFilename('', 'RR-482A', 'webp')).toBe('Rusdi-Risa-RR-482A.webp');
  });

  it('maps recorded browser audio MIME types to clean extensions', () => {
    expect(extensionFromAudioMime('audio/webm;codecs=opus')).toBe('webm');
    expect(extensionFromAudioMime('audio/mp4')).toBe('m4a');
    expect(extensionFromAudioMime('audio/ogg;codecs=opus')).toBe('ogg');
  });
});
