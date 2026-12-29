import { beforeEach, describe, expect, it } from 'vitest';
import { useWeddingEventStore } from '#entities/wedding-event/index.ts';

describe('useWeddingEventStore', () => {
  beforeEach(() => {
    useWeddingEventStore.getState().resetPaperRoll(700);
    useWeddingEventStore.getState().updateConfig({ disabledTemplateIds: [] });
  });

  it('verifies operator PIN correctly', () => {
    expect(useWeddingEventStore.getState().verifyPin('2912')).toBe(true);
    expect(useWeddingEventStore.getState().verifyPin('0000')).toBe(false);
  });

  it('decrements paper counter safely and resets roll back to 700', () => {
    useWeddingEventStore.getState().decrementPaper(5);
    expect(useWeddingEventStore.getState().config.paperRemaining).toBe(695);

    useWeddingEventStore.getState().decrementPaper(9999);
    expect(useWeddingEventStore.getState().config.paperRemaining).toBe(0);

    useWeddingEventStore.getState().resetPaperRoll();
    expect(useWeddingEventStore.getState().config.paperRemaining).toBe(700);
  });

  it('toggles template availability on and off', () => {
    const id = 'rr-ivory-gold-strip-01';
    expect(useWeddingEventStore.getState().isTemplateEnabled(id)).toBe(true);
    useWeddingEventStore.getState().toggleTemplateEnabled(id);
    expect(useWeddingEventStore.getState().isTemplateEnabled(id)).toBe(false);
    useWeddingEventStore.getState().toggleTemplateEnabled(id);
    expect(useWeddingEventStore.getState().isTemplateEnabled(id)).toBe(true);
  });
});
