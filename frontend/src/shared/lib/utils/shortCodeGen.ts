// Excludes ambiguous characters: 0, O, 1, I, L
const CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

function randomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return bytes;
}

/**
 * Generates a time-sortable UUIDv7-style session identifier.
 */
export function generateSessionId(nowMs = Date.now()): string {
  const timestampHex = Math.floor(nowMs).toString(16).padStart(12, '0');
  const bytes = randomBytes(10);
  const b0 = ((bytes[0] ?? 0) & 0x0f) | 0x70; // version 7
  const b2 = ((bytes[2] ?? 0) & 0x3f) | 0x80; // RFC 4122 variant
  const hex = (n: number) => n.toString(16).padStart(2, '0');

  return [
    timestampHex.slice(0, 8),
    timestampHex.slice(8, 12),
    `${hex(b0)}${hex(bytes[1] ?? 0)}`,
    `${hex(b2)}${hex(bytes[3] ?? 0)}`,
    Array.from(bytes.slice(4), hex).join(''),
  ].join('-');
}

/**
 * Generates a human-readable unambiguous code such as "RR-482A".
 */
export function generateShortCode(prefix = 'RR', suffixLength = 4): string {
  const bytes = randomBytes(suffixLength);
  let suffix = '';
  for (let i = 0; i < suffixLength; i += 1) {
    const byte = bytes[i] ?? 0;
    suffix += CODE_ALPHABET[byte % CODE_ALPHABET.length];
  }
  return `${prefix.toUpperCase()}-${suffix}`;
}
