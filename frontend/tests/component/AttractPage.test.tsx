import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppProviders } from '#app/providers/AppProviders.tsx';
import { AttractPage } from '#pages/attract/index.ts';

describe('AttractPage', () => {
  it('displays Rusdi & Risa editorial lockup and triggers start session on tap', () => {
    const onStart = vi.fn();
    render(
      <AppProviders>
        <AttractPage onStart={onStart} />
      </AppProviders>,
    );

    expect(screen.getByRole('heading', { name: /Rusdi & Risa/i })).toBeInTheDocument();
    expect(screen.getByText(/SCAN TO START/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Mulai & Isi Nama/i }));
    expect(onStart).toHaveBeenCalledTimes(1);
  });
});
