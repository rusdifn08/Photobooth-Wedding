import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EditorialButton } from '#shared/ui/index.ts';

describe('EditorialButton', () => {
  it('renders with kiosk touch height and triggers click handler', () => {
    const onClick = vi.fn();
    render(
      <EditorialButton intent="primary" size="lg" onClick={onClick}>
        Mulai Berfoto
      </EditorialButton>,
    );

    const button = screen.getByRole('button', { name: 'Mulai Berfoto' });
    expect(button.className).toContain('min-h-16');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('disables interaction and sets aria-busy when loading', () => {
    const onClick = vi.fn();
    render(
      <EditorialButton loading onClick={onClick}>
        Menyimpan
      </EditorialButton>,
    );

    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});
