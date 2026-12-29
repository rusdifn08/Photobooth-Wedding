import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { StickerPickerGrid } from '#features/sticker-props/index.ts';

describe('StickerPickerGrid', () => {
  it('renders all 8 curated wedding stickers and emits selection callback', () => {
    const onAddSticker = vi.fn();
    render(<StickerPickerGrid onAddSticker={onAddSticker} />);

    expect(screen.getAllByRole('button')).toHaveLength(8);
    fireEvent.click(screen.getByRole('button', { name: /Team Rusdi/i }));
    expect(onAddSticker).toHaveBeenCalledTimes(1);
    expect(onAddSticker.mock.calls[0]?.[0]?.id).toBe('team-rusdi');
  });
});
