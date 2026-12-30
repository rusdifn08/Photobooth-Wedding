import { z } from 'zod';

export const CaptureModeSchema = z.enum([
  'strip_2x6',
  'postcard_4r',
  'boomerang_gif',
  'video_greeting',
]);

export const CloudSyncSessionPayloadSchema = z.object({
  sessionId: z.string().min(1),
  shortCode: z.string().min(4),
  createdAt: z.number(),
  mode: CaptureModeSchema,
  templateId: z.string().min(1),
  filterId: z.string().min(1),
  guestName: z.string().max(120).optional(),
  voiceNoteUrl: z.string().optional(),
  allowLiveWall: z.boolean(),
  guestWishText: z.string().max(240).optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export const MicroGalleryResponseSchema = z.object({
  shortCode: z.string(),
  publicShareUrl: z.string().url(),
  expiresAt: z.number().optional(),
});

export const LiveWallBroadcastItemSchema = z.object({
  sessionId: z.string(),
  shortCode: z.string(),
  guestName: z.string().optional(),
  voiceNoteUrl: z.string().optional(),
  mode: CaptureModeSchema,
  templateName: z.string(),
  previewUrl: z.string(),
  wishText: z.string().optional(),
  createdAt: z.number(),
  featured: z.boolean().default(false),
});

export const DeliveryRequestSchema = z.object({
  sessionId: z.string().min(1),
  shortCode: z.string().min(4),
  channel: z.enum(['whatsapp', 'email']),
  recipient: z.string().min(5),
});

export type CaptureMode = z.infer<typeof CaptureModeSchema>;
export type CloudSyncSessionPayload = z.infer<typeof CloudSyncSessionPayloadSchema>;
export type MicroGalleryResponse = z.infer<typeof MicroGalleryResponseSchema>;
export type LiveWallBroadcastItem = z.infer<typeof LiveWallBroadcastItemSchema>;
export type DeliveryRequest = z.infer<typeof DeliveryRequestSchema>;
