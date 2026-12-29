import type { ReactNode } from 'react';
import { HardwareProvider } from './HardwareProvider.tsx';
import { I18nProvider } from './I18nProvider.tsx';
import { MotionProvider } from './MotionProvider.tsx';
import { QueryProvider } from './QueryProvider.tsx';
import { TelemetryProvider } from './TelemetryProvider.tsx';
import { ThemeProvider } from './ThemeProvider.tsx';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <I18nProvider>
        <QueryProvider>
          <MotionProvider>
            <TelemetryProvider>
              <HardwareProvider>{children}</HardwareProvider>
            </TelemetryProvider>
          </MotionProvider>
        </QueryProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
