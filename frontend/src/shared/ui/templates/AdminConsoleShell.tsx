import type { ReactNode } from 'react';
import { cn } from '#shared/lib/index.ts';

export interface AdminNavTab {
  id: string;
  label: string;
  icon?: ReactNode;
}

export interface AdminConsoleShellProps {
  title: string;
  tabs: AdminNavTab[];
  activeTab: string;
  onTabChange: (id: string) => void;
  headerActions?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function AdminConsoleShell({
  title,
  tabs,
  activeTab,
  onTabChange,
  headerActions,
  children,
  className,
}: AdminConsoleShellProps) {
  return (
    <div className={cn('min-h-screen bg-canvas text-ink', className)}>
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline bg-elevated px-6 py-4">
        <div>
          <p className="font-mono text-[11px] tracking-[0.18em] text-brass uppercase">
            Lumina Atelier — Ops
          </p>
          <h1 className="font-display text-2xl font-medium text-ink">{title}</h1>
        </div>
        <div className="flex items-center gap-3">{headerActions}</div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 p-6 lg:grid-cols-12">
        <nav
          aria-label="Admin sections"
          className="flex gap-2 overflow-x-auto lg:col-span-3 lg:flex-col"
        >
          {tabs.map((tab) => {
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onTabChange(tab.id)}
                className={cn(
                  'inline-flex min-h-14 shrink-0 cursor-pointer items-center gap-3 rounded-[8px] border px-4 text-left font-sans text-sm font-medium transition-colors',
                  active
                    ? 'border-brass bg-brass text-on-brass'
                    : 'border-hairline bg-elevated text-ink-secondary hover:border-hairline-strong hover:text-ink',
                )}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <main className="min-w-0 lg:col-span-9">{children}</main>
      </div>
    </div>
  );
}
