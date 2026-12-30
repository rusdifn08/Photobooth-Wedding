import { describe, expect, it } from 'vitest';
import { createActor } from 'xstate';
import { sessionMachine } from '#features/session-fsm/index.ts';

describe('sessionMachine (QR -> Guest Name -> Direct Template -> Studio -> Delivery)', () => {
  it('completes full journey with guest name input and selective single-slot retake', () => {
    const actor = createActor(sessionMachine);
    actor.start();
    expect(actor.getSnapshot().value).toBe('ATTRACT_IDLE');

    actor.send({ type: 'START_SESSION', sessionId: 'sid-1', shortCode: 'RR-482A' });
    expect(actor.getSnapshot().value).toBe('GUEST_NAME_INPUT');

    actor.send({ type: 'SUBMIT_GUEST_NAME', guestName: 'Budi Santoso' });
    expect(actor.getSnapshot().value).toBe('TEMPLATE_SELECT');
    expect(actor.getSnapshot().context.guestName).toBe('Budi Santoso');

    actor.send({
      type: 'CONFIRM_TEMPLATE',
      templateId: 'rr-sage-mauve-strip-3',
      totalSlots: 3,
      mode: 'strip_2x6',
    });
    expect(actor.getSnapshot().value).toBe('CAMERA_PREPARE');
    expect(actor.getSnapshot().context.mode).toBe('strip_2x6');

    actor.send({ type: 'BEGIN_CAPTURE' });
    expect(actor.getSnapshot().value).toBe('CAPTURE_LOOP');

    actor.send({ type: 'SLOT_CAPTURED' });
    expect(actor.getSnapshot().value).toBe('CAPTURE_LOOP');
    actor.send({ type: 'SLOT_CAPTURED' });
    expect(actor.getSnapshot().value).toBe('CAPTURE_LOOP');
    actor.send({ type: 'SLOT_CAPTURED' });
    expect(actor.getSnapshot().value).toBe('SLOT_REVIEW');

    actor.send({ type: 'RETAKE_SLOT', slotIndex: 1 });
    expect(actor.getSnapshot().value).toBe('RETAKE_SINGLE_SLOT');
    expect(actor.getSnapshot().context.retakeSlotIndex).toBe(1);

    actor.send({ type: 'RETAKE_DONE' });
    expect(actor.getSnapshot().value).toBe('SLOT_REVIEW');
    expect(actor.getSnapshot().context.retakeSlotIndex).toBeNull();

    actor.send({ type: 'ENTER_STUDIO' });
    expect(actor.getSnapshot().value).toBe('CREATIVE_STUDIO');

    actor.send({ type: 'FINALIZE_STUDIO' });
    expect(actor.getSnapshot().value).toBe('RENDERING_300DPI');

    actor.send({ type: 'RENDER_COMPLETE' });
    expect(actor.getSnapshot().value).toBe('DELIVERY_HUB');

    actor.send({ type: 'FINISH_SESSION' });
    expect(actor.getSnapshot().value).toBe('THANK_YOU_CLEANUP');

    actor.send({ type: 'RESET' });
    expect(actor.getSnapshot().value).toBe('ATTRACT_IDLE');
    expect(actor.getSnapshot().context.sessionId).toBeNull();
    expect(actor.getSnapshot().context.guestName).toBe('');
  });

  it('supports Fast-Track bypass directly from SLOT_REVIEW to RENDERING_300DPI', () => {
    const actor = createActor(sessionMachine);
    actor.start();
    actor.send({ type: 'START_SESSION', sessionId: 'sid-2', shortCode: 'RR-777B' });
    actor.send({ type: 'SUBMIT_GUEST_NAME', guestName: 'Rina' });
    actor.send({
      type: 'CONFIRM_TEMPLATE',
      templateId: 'rr-sage-mauve-portrait-1',
      totalSlots: 1,
      mode: 'postcard_4r',
    });
    actor.send({ type: 'BEGIN_CAPTURE' });
    actor.send({ type: 'SLOT_CAPTURED' });
    expect(actor.getSnapshot().value).toBe('SLOT_REVIEW');

    actor.send({ type: 'FAST_TRACK_DELIVERY' });
    expect(actor.getSnapshot().value).toBe('RENDERING_300DPI');
  });

  it('auto-saves captured photos via RENDERING_300DPI on IDLE_TIMEOUT in studio', () => {
    const actor = createActor(sessionMachine);
    actor.start();
    actor.send({ type: 'START_SESSION', sessionId: 'sid-3', shortCode: 'RR-999C' });
    actor.send({ type: 'SUBMIT_GUEST_NAME', guestName: 'Andi' });
    actor.send({
      type: 'CONFIRM_TEMPLATE',
      templateId: 'rr-blush-sky-portrait-1',
      totalSlots: 1,
      mode: 'postcard_4r',
    });
    actor.send({ type: 'BEGIN_CAPTURE' });
    actor.send({ type: 'SLOT_CAPTURED' });
    actor.send({ type: 'ENTER_STUDIO' });
    actor.send({ type: 'IDLE_TIMEOUT' });
    expect(actor.getSnapshot().value).toBe('RENDERING_300DPI');
  });

  it('allows stepping back cleanly from TEMPLATE_SELECT to GUEST_NAME_INPUT', () => {
    const actor = createActor(sessionMachine);
    actor.start();
    actor.send({ type: 'START_SESSION', sessionId: 'sid-4', shortCode: 'RR-555D' });
    actor.send({ type: 'SUBMIT_GUEST_NAME', guestName: 'Dewi' });
    expect(actor.getSnapshot().value).toBe('TEMPLATE_SELECT');
    actor.send({ type: 'BACK' });
    expect(actor.getSnapshot().value).toBe('GUEST_NAME_INPUT');
    actor.send({ type: 'BACK' });
    expect(actor.getSnapshot().value).toBe('ATTRACT_IDLE');
  });
});
