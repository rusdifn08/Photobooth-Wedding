import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TouchPinModal } from '#shared/ui/index.ts';

describe('TouchPinModal', () => {
  it('collects 4 digits and invokes onSubmit automatically', () => {
    const onSubmit = vi.fn();
    const onOpenChange = vi.fn();
    render(<TouchPinModal open pinLength={4} onOpenChange={onOpenChange} onSubmit={onSubmit} />);

    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByRole('button', { name: '9' }));
    fireEvent.click(screen.getByRole('button', { name: '1' }));
    fireEvent.click(screen.getByRole('button', { name: '2' }));

    expect(onSubmit).toHaveBeenCalledWith('2912');
  });
});
