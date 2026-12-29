import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AppProviders } from '#app/providers/AppProviders.tsx';
import { LiveWallPage } from '#pages/live-wall/index.ts';

describe('LiveWallPage', () => {
  it('renders ceremonial Rusdi & Risa header and graceful empty gallery state', () => {
    render(
      <AppProviders>
        <LiveWallPage />
      </AppProviders>,
    );

    expect(screen.getByRole('heading', { name: /Rusdi & Risa/i })).toBeInTheDocument();
    expect(screen.getByText(/#RusdiRisaForever/i)).toBeInTheDocument();
    expect(screen.getByText(/Galeri Segera Hadir/i)).toBeInTheDocument();
  });
});
