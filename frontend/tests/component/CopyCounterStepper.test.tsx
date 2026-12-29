import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CopyCounterStepper } from '#shared/ui/index.ts';

describe('CopyCounterStepper', () => {
  it('disables decrement at min=1 and increments within max bound', () => {
    const onChange = vi.fn();
    render(<CopyCounterStepper value={1} max={4} onChange={onChange} />);

    expect(screen.getByRole('button', { name: 'Decrease copies' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Increase copies' }));
    expect(onChange).toHaveBeenCalledWith(2);
  });

  it('clamps increment when paperRemaining is lower than max', () => {
    const onChange = vi.fn();
    render(<CopyCounterStepper value={2} max={4} paperRemaining={2} onChange={onChange} />);

    expect(screen.getByRole('button', { name: 'Increase copies' })).toBeDisabled();
  });
});
