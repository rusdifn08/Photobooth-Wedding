export function sanitizeGuestWish(input: string, maxLength = 180): string {
  return input.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

export function normalizeIndonesianWhatsApp(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 9 || digits.length > 15) {
    return null;
  }
  if (digits.startsWith('62')) {
    return digits;
  }
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export function validateEmailAddress(raw: string): string | null {
  const cleaned = raw.trim().toLowerCase();
  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleaned);
  return isValid ? cleaned : null;
}
