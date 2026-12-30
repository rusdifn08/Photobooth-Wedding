import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { KioskOrchestrator } from '#app/kiosk/KioskOrchestrator.tsx';
import { AppProviders } from '#app/providers/AppProviders.tsx';

describe('KioskOrchestrator end-to-end guest navigation', () => {
  it('navigates smoothly from Attract -> Isi Nama -> Direct Template Gallery (2x6 & others)', () => {
    render(
      <AppProviders>
        <KioskOrchestrator />
      </AppProviders>,
    );

    // 01. Attract with Main QR Code
    expect(screen.getByRole('heading', { name: /Rusdi & Risa/i })).toBeInTheDocument();
    expect(screen.getByText(/SCAN TO START/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Mulai & Isi Nama/i }));

    // 02. Guest Name Input
    expect(screen.getByRole('heading', { name: /Siapa Nama Anda\?/i })).toBeInTheDocument();
    const input = screen.getByLabelText(/Nama Lengkap \/ Panggilan/i);
    fireEvent.change(input, { target: { value: 'Budi Santoso' } });
    fireEvent.click(screen.getByRole('button', { name: /Lanjut Pilih Template/i }));

    // 03. Direct Template Gallery (shows all formats including Strip 2x6)
    expect(
      screen.getByRole('heading', { name: /Pilih Bingkai Pilihan Anda/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Halo, Budi Santoso/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Strip 2×6$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Gunakan Bingkai Ini/i })).toBeInTheDocument();
  });
});
