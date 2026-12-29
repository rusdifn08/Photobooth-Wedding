import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '#app/providers/AppProviders.tsx';
import { useWeddingEventStore } from '#entities/wedding-event/index.ts';
import { AdminConsolePage } from '#pages/admin-console/index.ts';

describe('AdminConsolePage', () => {
  it('switches tabs, resets paper roll, and toggles venue theme live', () => {
    useWeddingEventStore.getState().decrementPaper(100);
    render(
      <AppProviders>
        <AdminConsolePage />
      </AppProviders>,
    );

    // Printer & Paper tab
    fireEvent.click(screen.getByRole('button', { name: /Printer & Kertas/i }));
    fireEvent.click(screen.getByRole('button', { name: /Reset Gulungan/i }));
    expect(useWeddingEventStore.getState().config.paperRemaining).toBe(700);

    // Theme & Frames tab
    fireEvent.click(screen.getByRole('button', { name: /Tema & Bingkai/i }));
    fireEvent.click(screen.getByRole('button', { name: /Ballroom Nocturne/i }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('ballroom-nocturne');

    // Sync & Export tab
    fireEvent.click(screen.getByRole('button', { name: /Sync & Ekspor/i }));
    expect(screen.getByRole('button', { name: /Unduh Semua Arsip/i })).toBeInTheDocument();
  });
});
