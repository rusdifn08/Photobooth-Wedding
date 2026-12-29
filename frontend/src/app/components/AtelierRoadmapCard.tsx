import { CheckCircle, Circle } from '@phosphor-icons/react';

interface RoadmapSession {
  id: number;
  title: string;
  scope: string;
  done: boolean;
}

const SESSION_ROADMAP: RoadmapSession[] = [
  {
    id: 1,
    title: 'Foundation & Tokens',
    scope: 'Bun + Vite 8 + Tailwind v4.3 + 3-Tier Tokens + Dexie + Audio + Contracts',
    done: true,
  },
  {
    id: 2,
    title: 'Atomic UI & Taste-FX',
    scope: 'Atoms, Molecules, Organisms, Templates, FlutedGlass, SilkFolds, FannedDeck',
    done: true,
  },
  {
    id: 3,
    title: 'Entities & 17 Templates',
    scope: 'Zod v4 Registry, 17 Declarative Presets & 300 DPI Artwork Engine',
    done: true,
  },
  {
    id: 4,
    title: 'Features & Web Workers',
    scope: 'XState v5 FSM, WebRTC Camera, 10 WebGL2 Filters, OffscreenCanvas 300 DPI',
    done: true,
  },
  {
    id: 5,
    title: 'Widgets & Kiosk Pages',
    scope: 'Konva Studio, Signature Pad, TanStack Router, Screens 01â€“09',
    done: true,
  },
  {
    id: 6,
    title: 'Live Wall & Admin Ops',
    scope: '4K Masonry Wall, PIN Admin Console, Emergency ZIP Export & Audit',
    done: true,
  },
];

export function AtelierRoadmapCard({ title }: { title: string }) {
  const completedCount = SESSION_ROADMAP.filter((s) => s.done).length;

  return (
    <aside className="atelier-card rounded-[14px] p-6">
      <div className="flex items-center justify-between border-b border-hairline pb-4">
        <h2 className="font-display text-2xl font-medium text-ink">{title}</h2>
        <span className="font-mono text-xs tracking-wider text-brass tabular-nums">
          {completedCount} / {SESSION_ROADMAP.length}
        </span>
      </div>
      <ul className="mt-4 divide-y divide-hairline">
        {SESSION_ROADMAP.map((item) => (
          <li key={item.id} className="flex items-start gap-3 py-3">
            {item.done ? (
              <CheckCircle size={19} weight="fill" className="mt-0.5 shrink-0 text-ready" />
            ) : (
              <Circle size={19} weight="light" className="mt-0.5 shrink-0 text-ink-muted" />
            )}
            <div>
              <p className="font-sans text-sm font-semibold text-ink">
                <span className="mr-2 font-mono text-xs text-brass">0{item.id}</span>
                {item.title}
              </p>
              <p className="mt-0.5 font-sans text-xs leading-relaxed text-ink-secondary">
                {item.scope}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </aside>
  );
}
