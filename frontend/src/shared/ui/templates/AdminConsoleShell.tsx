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
    <div className={cn('min-h-dvh bg-canvas text-ink', className)}>
      <header className="pt-safe flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-elevated px-4 py-3 sm:gap-4 sm:px-6 sm:py-4">
        <div className="min-w-0">
          <p className="font-mono text-[10px] tracking-[0.18em] text-brass uppercase sm:text-[11px]">
            Lumina Atelier — Ops
          </p>
          <h1 className="truncate font-display text-xl font-medium text-ink sm:text-2xl">
            {title}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">{headerActions}</div>
      </header>

      <div className="pb-safe mx-auto grid max-w-7xl gap-4 p-4 sm:gap-6 sm:p-6 lg:grid-cols-12">
        <nav
          aria-label="Admin sections"
          className="scrollbar-none sticky top-0 z-10 -mx-4 flex gap-2 overflow-x-auto bg-canvas/95 px-4 py-2 backdrop-blur-md lg:static lg:col-span-3 lg:mx-0 lg:flex-col lg:bg-transparent lg:p-0 lg:backdrop-blur-none"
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
                  'inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2.5 rounded-[8px] border px-3.5 text-left font-sans text-xs font-medium transition-colors sm:text-sm lg:min-h-14 lg:gap-3 lg:px-4',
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
