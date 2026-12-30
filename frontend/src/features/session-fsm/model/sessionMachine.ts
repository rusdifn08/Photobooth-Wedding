import { assign, setup } from 'xstate';
import { DEFAULT_TEMPLATE_ID } from '#entities/photobooth-template/index.ts';
import type { CaptureMode } from '#shared/contracts/index.ts';

export interface SessionContext {
  sessionId: string | null;
  shortCode: string | null;
  guestName: string;
  mode: CaptureMode;
  templateId: string;
  totalSlots: number;
  capturedSlotCount: number;
  retakeSlotIndex: number | null;
  errorMessage: string | null;
}

export type SessionEvent =
  | { type: 'START_SESSION'; sessionId: string; shortCode: string }
  | { type: 'SUBMIT_GUEST_NAME'; guestName: string }
  | { type: 'SELECT_MODE'; mode: CaptureMode }
  | { type: 'CONFIRM_TEMPLATE'; templateId: string; totalSlots: number; mode?: CaptureMode }
  | { type: 'BEGIN_CAPTURE' }
  | { type: 'SLOT_CAPTURED' }
  | { type: 'ALL_SLOTS_CAPTURED' }
  | { type: 'RETAKE_SLOT'; slotIndex: number }
  | { type: 'RETAKE_DONE' }
  | { type: 'ENTER_STUDIO' }
  | { type: 'FAST_TRACK_DELIVERY' }
  | { type: 'FINALIZE_STUDIO' }
  | { type: 'RENDER_COMPLETE' }
  | { type: 'RENDER_FAILED'; errorMessage: string }
  | { type: 'FINISH_SESSION' }
  | { type: 'BACK' }
  | { type: 'IDLE_TIMEOUT' }
  | { type: 'RESET' };

const INITIAL_CONTEXT: SessionContext = {
  sessionId: null,
  shortCode: null,
  guestName: '',
  mode: 'strip_2x6',
  templateId: DEFAULT_TEMPLATE_ID,
  totalSlots: 3,
  capturedSlotCount: 0,
  retakeSlotIndex: null,
  errorMessage: null,
};

export const sessionMachine = setup({
  types: {
    context: {} as SessionContext,
    events: {} as SessionEvent,
  },
  guards: {
    allSlotsCaptured: ({ context }) => context.capturedSlotCount >= context.totalSlots,
    isDirectDigitalMode: ({ context }) =>
      context.mode === 'boomerang_gif' || context.mode === 'video_greeting',
  },
  actions: {
    resetContext: assign(() => ({ ...INITIAL_CONTEXT })),
    startNewSession: assign(({ event }) => {
      if (event.type !== 'START_SESSION') return {};
      return {
        ...INITIAL_CONTEXT,
        sessionId: event.sessionId,
        shortCode: event.shortCode,
      };
    }),
    setGuestName: assign(({ event }) =>
      event.type === 'SUBMIT_GUEST_NAME' ? { guestName: event.guestName.trim() } : {},
    ),
    setMode: assign(({ event }) => (event.type === 'SELECT_MODE' ? { mode: event.mode } : {})),
    setTemplate: assign(({ event, context }) =>
      event.type === 'CONFIRM_TEMPLATE'
        ? {
            templateId: event.templateId,
            totalSlots: Math.max(1, event.totalSlots),
            mode: event.mode ?? context.mode,
          }
        : {},
    ),
    incrementCapturedSlot: assign(({ context }) => ({
      capturedSlotCount: Math.min(context.totalSlots, context.capturedSlotCount + 1),
    })),
    setRetakeSlot: assign(({ event }) =>
      event.type === 'RETAKE_SLOT' ? { retakeSlotIndex: event.slotIndex } : {},
    ),
    clearRetakeSlot: assign(() => ({ retakeSlotIndex: null })),
    setError: assign(({ event }) =>
      event.type === 'RENDER_FAILED' ? { errorMessage: event.errorMessage } : {},
    ),
    clearError: assign(() => ({ errorMessage: null })),
  },
}).createMachine({
  id: 'luminaAtelierSession',
  initial: 'ATTRACT_IDLE',
  context: INITIAL_CONTEXT,
  states: {
    ATTRACT_IDLE: {
      entry: 'resetContext',
      on: {
        START_SESSION: {
          target: 'GUEST_NAME_INPUT',
          actions: 'startNewSession',
        },
      },
    },
    GUEST_NAME_INPUT: {
      on: {
        SUBMIT_GUEST_NAME: {
          target: 'TEMPLATE_SELECT',
          actions: 'setGuestName',
        },
        BACK: 'ATTRACT_IDLE',
        IDLE_TIMEOUT: 'ATTRACT_IDLE',
      },
    },
    MODE_SELECT: {
      on: {
        SELECT_MODE: [
          {
            guard: ({ event }) => event.mode === 'boomerang_gif' || event.mode === 'video_greeting',
            target: 'CAMERA_PREPARE',
            actions: ['setMode', assign(() => ({ totalSlots: 1, capturedSlotCount: 0 }))],
          },
          {
            target: 'TEMPLATE_SELECT',
            actions: 'setMode',
          },
        ],
        BACK: 'GUEST_NAME_INPUT',
        IDLE_TIMEOUT: 'ATTRACT_IDLE',
      },
    },
    TEMPLATE_SELECT: {
      on: {
        CONFIRM_TEMPLATE: {
          target: 'CAMERA_PREPARE',
          actions: 'setTemplate',
        },
        BACK: 'GUEST_NAME_INPUT',
        IDLE_TIMEOUT: 'ATTRACT_IDLE',
      },
    },
    CAMERA_PREPARE: {
      on: {
        BEGIN_CAPTURE: {
          target: 'CAPTURE_LOOP',
          actions: assign(() => ({ capturedSlotCount: 0, errorMessage: null })),
        },
        BACK: [
          { guard: 'isDirectDigitalMode', target: 'GUEST_NAME_INPUT' },
          { target: 'TEMPLATE_SELECT' },
        ],
        IDLE_TIMEOUT: 'ATTRACT_IDLE',
      },
    },
    CAPTURE_LOOP: {
      on: {
        SLOT_CAPTURED: [
          {
            guard: ({ context }) => context.capturedSlotCount + 1 >= context.totalSlots,
            target: 'SLOT_REVIEW',
            actions: 'incrementCapturedSlot',
          },
          {
            actions: 'incrementCapturedSlot',
          },
        ],
        ALL_SLOTS_CAPTURED: 'SLOT_REVIEW',
        IDLE_TIMEOUT: 'ATTRACT_IDLE',
      },
    },
    SLOT_REVIEW: {
      on: {
        RETAKE_SLOT: {
          target: 'RETAKE_SINGLE_SLOT',
          actions: 'setRetakeSlot',
        },
        ENTER_STUDIO: 'CREATIVE_STUDIO',
        FAST_TRACK_DELIVERY: 'RENDERING_300DPI',
        BACK: 'CAMERA_PREPARE',
        IDLE_TIMEOUT: 'RENDERING_300DPI',
      },
    },
    RETAKE_SINGLE_SLOT: {
      on: {
        RETAKE_DONE: {
          target: 'SLOT_REVIEW',
          actions: 'clearRetakeSlot',
        },
        BACK: {
          target: 'SLOT_REVIEW',
          actions: 'clearRetakeSlot',
        },
        IDLE_TIMEOUT: 'RENDERING_300DPI',
      },
    },
    CREATIVE_STUDIO: {
      on: {
        FINALIZE_STUDIO: 'RENDERING_300DPI',
        BACK: 'SLOT_REVIEW',
        IDLE_TIMEOUT: 'RENDERING_300DPI',
      },
    },
    RENDERING_300DPI: {
      on: {
        RENDER_COMPLETE: {
          target: 'DELIVERY_HUB',
          actions: 'clearError',
        },
        RENDER_FAILED: {
          target: 'SLOT_REVIEW',
          actions: 'setError',
        },
      },
    },
    DELIVERY_HUB: {
      on: {
        FINISH_SESSION: 'THANK_YOU_CLEANUP',
        IDLE_TIMEOUT: 'THANK_YOU_CLEANUP',
      },
    },
    THANK_YOU_CLEANUP: {
      on: {
        RESET: 'ATTRACT_IDLE',
      },
    },
  },
});
