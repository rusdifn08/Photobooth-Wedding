import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { KioskOrchestrator } from '#app/kiosk/KioskOrchestrator.tsx';
import { AppProviders } from '#app/providers/AppProviders.tsx';

describe('KioskOrchestrator end-to-end guest navigation', () => {
  it('navigates smoothly from Attract -> Mode Select -> Template Gallery', () => {
    render(
      <AppProviders>
        <KioskOrchestrator />
      </AppProviders>,
    );

    // 01. Attract
    expect(screen.getByRole('heading', { name: /Rusdi & Risa/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Sentuh Layar untuk Mulai/i }));

    // 02. Mode Select
    expect(screen.getByRole('heading', { name: /Pilih Gaya Kenangan Anda/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Classic Strip 2×6/i }));

    // 03. Template Gallery
    expect(
      screen.getByRole('heading', { name: /Pilih Bingkai Pilihan Anda/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Gunakan Bingkai Ini/i })).toBeInTheDocument();
  });
});
