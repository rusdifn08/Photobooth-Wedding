import '@fontsource-variable/cormorant-garamond';
import '@fontsource-variable/instrument-sans';
import '@fontsource-variable/jetbrains-mono';
import '#app/styles/index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '#app/App.tsx';
import { KioskErrorBoundary } from '#app/components/KioskErrorBoundary.tsx';
import { AppProviders } from '#app/providers/AppProviders.tsx';

const container = document.getElementById('root');
if (!container) {
  throw new Error('Root mount element #root not found.');
}

createRoot(container).render(
  <StrictMode>
    <KioskErrorBoundary>
      <AppProviders>
        <App />
      </AppProviders>
    </KioskErrorBoundary>
  </StrictMode>,
);
