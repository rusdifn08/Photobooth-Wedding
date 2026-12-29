import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { QrMonogramCard } from '#shared/ui/index.ts';

describe('QrMonogramCard', () => {
  it('renders an inline SVG QR path with R&R monogram and session code', () => {
    const { container } = render(
      <QrMonogramCard
        value="https://rusdirisa.local/p/RR-482A"
        shortCode="RR-482A"
        caption="Pindai untuk mengunduh"
      />,
    );

    expect(screen.getByRole('img', { name: /RR-482A/i })).toBeInTheDocument();
    expect(screen.getByText('RR-482A')).toBeInTheDocument();
    expect(screen.getByText('Pindai untuk mengunduh')).toBeInTheDocument();

    const path = container.querySelector('svg path');
    expect(path).not.toBeNull();
    expect(path?.getAttribute('d')?.length ?? 0).toBeGreaterThan(50);
  });
});
