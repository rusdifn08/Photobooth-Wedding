import { z } from 'zod';

export const PrinterStatusSchema = z.enum([
  'READY',
  'PRINTING',
  'PAPER_LOW',
  'PAPER_EMPTY',
  'OFFLINE',
  'ERROR',
]);

export const BridgeHeartbeatSchema = z.object({
  type: z.literal('bridge.heartbeat'),
  payload: z.object({
    printerStatus: PrinterStatusSchema,
    paperRemaining: z.number().int().min(0),
    cameraConnected: z.boolean(),
    bridgeVersion: z.string(),
    timestamp: z.number(),
  }),
});

export const PrintDispatchSchema = z.object({
  type: z.literal('print.dispatch'),
  payload: z.object({
    jobId: z.string().min(1),
    sessionId: z.string().min(1),
    format: z.enum(['4R', '2x6_CUT']),
    copies: z.number().int().min(1).max(8),
    imageDataUrl: z.string().min(1),
  }),
});

export const PrintProgressSchema = z.object({
  type: z.literal('print.progress'),
  payload: z.object({
    jobId: z.string().min(1),
    status: z.enum(['SPOOLING', 'PRINTING', 'CUTTING', 'DONE', 'ERROR']),
    etaSeconds: z.number().min(0),
    errorCode: z.string().optional(),
  }),
});

export const DslrTriggerCaptureSchema = z.object({
  type: z.literal('dslr.triggerCapture'),
  payload: z.object({
    sessionId: z.string().min(1),
    slotIndex: z.number().int().min(0),
    flashSync: z.boolean().default(true),
  }),
});

export const LocalShareRegisterSchema = z.object({
  type: z.literal('localshare.register'),
  payload: z.object({
    sessionId: z.string().min(1),
    shortCode: z.string().min(4),
    localUrl: z.string().optional(),
  }),
});

export const HardwareBridgeMessageSchema = z.discriminatedUnion('type', [
  BridgeHeartbeatSchema,
  PrintDispatchSchema,
  PrintProgressSchema,
  DslrTriggerCaptureSchema,
  LocalShareRegisterSchema,
]);

export type PrinterStatus = z.infer<typeof PrinterStatusSchema>;
export type BridgeHeartbeat = z.infer<typeof BridgeHeartbeatSchema>;
export type PrintDispatch = z.infer<typeof PrintDispatchSchema>;
export type PrintProgress = z.infer<typeof PrintProgressSchema>;
export type DslrTriggerCapture = z.infer<typeof DslrTriggerCaptureSchema>;
export type LocalShareRegister = z.infer<typeof LocalShareRegisterSchema>;
export type HardwareBridgeMessage = z.infer<typeof HardwareBridgeMessageSchema>;
