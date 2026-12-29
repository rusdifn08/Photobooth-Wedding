import { normalizeIndonesianWhatsApp, validateEmailAddress } from '#shared/lib/index.ts';

export function resolveShareUrl(shortCode: string, publicShareUrl?: string): string {
  if (publicShareUrl) return publicShareUrl;
  return `https://rusdirisa.local/p/${encodeURIComponent(shortCode)}`;
}

export interface DeliveryQueueEntry {
  sessionId: string;
  shortCode: string;
  channel: 'whatsapp' | 'email';
  recipient: string;
  queuedAt: number;
}

const pendingDeliveries: DeliveryQueueEntry[] = [];

export function queueGuestDelivery(
  sessionId: string,
  shortCode: string,
  channel: 'whatsapp' | 'email',
  rawRecipient: string,
): { ok: boolean; error?: string } {
  const normalized =
    channel === 'whatsapp'
      ? normalizeIndonesianWhatsApp(rawRecipient)
      : validateEmailAddress(rawRecipient);

  if (!normalized) {
    return {
      ok: false,
      error: channel === 'whatsapp' ? 'Invalid WhatsApp number' : 'Invalid email address',
    };
  }

  pendingDeliveries.push({
    sessionId,
    shortCode,
    channel,
    recipient: normalized,
    queuedAt: Date.now(),
  });
  return { ok: true };
}

export function clearEphemeralDeliveryQueue(): void {
  pendingDeliveries.length = 0;
}

export function getPendingDeliveryCount(): number {
  return pendingDeliveries.length;
}
