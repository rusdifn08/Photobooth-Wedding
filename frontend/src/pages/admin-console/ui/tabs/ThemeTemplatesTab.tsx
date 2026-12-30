import { Moon, Sun } from '@phosphor-icons/react';
import { useTheme } from '#app/providers/ThemeProvider.tsx';
import { TEMPLATE_REGISTRY, TemplateArtworkPreview } from '#entities/photobooth-template/index.ts';
import { useWeddingEventStore } from '#entities/wedding-event/index.ts';
import type { CaptureMode } from '#shared/contracts/index.ts';

const MODE_LABELS: Record<CaptureMode, string> = {
  strip_2x6: 'Classic Strip 2×6',
  postcard_4r: 'Signature Portrait',
  boomerang_gif: 'Boomerang GIF',
  video_greeting: '15s Video Wish',
};

export function ThemeTemplatesTab() {
  const { theme, setTheme } = useTheme();
  const config = useWeddingEventStore((s) => s.config);
  const setModeEnabled = useWeddingEventStore((s) => s.setModeEnabled);
  const toggleTemplateEnabled = useWeddingEventStore((s) => s.toggleTemplateEnabled);

  return (
    <div className="flex flex-col gap-5">
      <section className="atelier-card rounded-[12px] p-5">
        <h3 className="font-sans text-sm font-semibold text-ink">Kalibrasi Tema Venue (Live)</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            aria-pressed={theme === 'ivory-atelier'}
            onClick={() => setTheme('ivory-atelier')}
            className={`flex min-h-16 cursor-pointer items-center justify-center gap-3 rounded-[10px] border px-5 font-sans text-sm font-semibold transition-colors ${
              theme === 'ivory-atelier'
                ? 'border-brass bg-brass text-on-brass'
                : 'border-hairline bg-elevated text-ink'
            }`}
          >
            <Sun size={20} weight="light" />
            <span>Ivory Atelier (Akad / Siang)</span>
          </button>

          <button
            type="button"
            aria-pressed={theme === 'ballroom-nocturne'}
            onClick={() => setTheme('ballroom-nocturne')}
            className={`flex min-h-16 cursor-pointer items-center justify-center gap-3 rounded-[10px] border px-5 font-sans text-sm font-semibold transition-colors ${
              theme === 'ballroom-nocturne'
                ? 'border-brass bg-brass text-on-brass'
                : 'border-hairline bg-elevated text-ink'
            }`}
          >
            <Moon size={20} weight="light" />
            <span>Ballroom Nocturne (Malam)</span>
          </button>
        </div>
      </section>

      <section className="atelier-card rounded-[12px] p-5">
        <h3 className="font-sans text-sm font-semibold text-ink">Mode Pengalaman Tamu</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {(Object.keys(MODE_LABELS) as CaptureMode[]).map((mode) => {
            const active = config.enabledModes[mode];
            return (
              <button
                key={mode}
                type="button"
                aria-pressed={active}
                onClick={() => setModeEnabled(mode, !active)}
                className={`flex min-h-14 cursor-pointer items-center justify-between rounded-[8px] border px-4 font-sans text-sm font-medium ${
                  active
                    ? 'border-brass bg-brass/12 text-ink'
                    : 'border-hairline bg-subtle text-ink-muted'
                }`}
              >
                <span>{MODE_LABELS[mode]}</span>
                <span className="font-mono text-xs uppercase">{active ? 'ON' : 'OFF'}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="atelier-card rounded-[12px] p-4 sm:p-5">
        <h3 className="font-sans text-sm font-semibold text-ink">
          Koleksi {TEMPLATE_REGISTRY.length} Template Rusdi &amp; Risa
        </h3>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {TEMPLATE_REGISTRY.map((tpl) => {
            const enabled = !config.disabledTemplateIds.includes(tpl.id);
            return (
              <button
                key={tpl.id}
                type="button"
                aria-pressed={enabled}
                onClick={() => toggleTemplateEnabled(tpl.id)}
                className={`flex min-h-16 cursor-pointer items-center justify-between gap-3 rounded-[10px] border px-3 py-2 text-left transition-colors ${
                  enabled
                    ? 'border-hairline-strong bg-elevated text-ink'
                    : 'border-hairline bg-subtle text-ink-muted opacity-65'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-12 w-10 shrink-0 items-center justify-center rounded-[4px] bg-subtle p-0.5">
                    <TemplateArtworkPreview
                      template={tpl}
                      useThumbnail
                      className="h-full w-auto max-w-full rounded-[2px]"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-sans text-sm font-semibold">{tpl.name}</p>
                    <p className="font-mono text-[10px] tracking-wider uppercase">
                      {tpl.collectionLabel} • {tpl.layers.photoSlots.length} Pose
                    </p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-[11px] font-semibold text-brass">
                  {enabled ? 'AKTIF' : 'NONAKTIF'}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
