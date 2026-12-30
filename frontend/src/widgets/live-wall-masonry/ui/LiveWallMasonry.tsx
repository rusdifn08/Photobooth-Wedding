import { User } from '@phosphor-icons/react';
import { AnimatePresence, m } from 'motion/react';
import { VoiceNotePlayerPill } from '#features/voice-note/index.ts';
import type { LiveWallBroadcastItem } from '#shared/contracts/index.ts';
import { cn } from '#shared/lib/index.ts';

export interface LiveWallMasonryProps {
  items: LiveWallBroadcastItem[];
  emptyTitle: string;
  emptySubtitle: string;
  className?: string;
}

export function LiveWallMasonry({
  items,
  emptyTitle,
  emptySubtitle,
  className,
}: LiveWallMasonryProps) {
  if (items.length === 0) {
    return (
      <div className="atelier-card flex min-h-[260px] flex-col items-center justify-center rounded-[20px] p-6 text-center sm:min-h-[380px] sm:p-12">
        <p className="font-mono text-xs tracking-[0.22em] text-brass uppercase">
          Rusdi &amp; Risa Gallery
        </p>
        <h2 className="mt-3 font-display text-2xl font-medium text-ink sm:text-4xl">
          {emptyTitle}
        </h2>
        <p className="mt-3 max-w-md font-sans text-sm text-ink-secondary sm:text-base">
          {emptySubtitle}
        </p>
      </div>
    );
  }

  return (
    <div className={cn('grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3', className)}>
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <m.article
            key={item.sessionId}
            layout
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="atelier-card flex flex-col gap-3 overflow-hidden rounded-[14px] p-3"
          >
            <div className="optical-photo-frame aspect-[4/5] bg-subtle">
              {item.previewUrl ? (
                <img
                  src={item.previewUrl}
                  alt={`Guest moment ${item.guestName ?? item.shortCode}`}
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-subtle">
                  <span className="font-display text-2xl italic text-brass">R&amp;R</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 px-1">
              <span className="inline-flex min-w-0 items-center gap-1.5 font-sans text-xs font-semibold text-ink">
                <User size={14} weight="regular" className="shrink-0 text-brass" />
                <span className="truncate">{item.guestName || item.templateName}</span>
              </span>
              <span className="shrink-0 font-mono text-[10px] tracking-wider text-ink-muted uppercase">
                {item.shortCode}
              </span>
            </div>

            {item.voiceNoteUrl && (
              <VoiceNotePlayerPill
                src={item.voiceNoteUrl}
                guestName={item.guestName}
                label="Voice Note"
              />
            )}

            {item.wishText && (
              <p className="line-clamp-2 px-1 font-display text-base italic text-ink-secondary">
                “{item.wishText}”
              </p>
            )}
          </m.article>
        ))}
      </AnimatePresence>
    </div>
  );
}

export interface LiveWallSpotlightCardProps {
  item: LiveWallBroadcastItem | null;
  label: string;
}

export function LiveWallSpotlightCard({ item, label }: LiveWallSpotlightCardProps) {
  if (!item) {
    return null;
  }

  return (
    <AnimatePresence mode="wait">
      <m.div
        key={item.sessionId}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="atelier-card flex flex-col gap-4 rounded-[20px] p-4 sm:gap-5 sm:p-5"
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-brass uppercase">
            {label}
          </span>
          <span className="font-mono text-[11px] tracking-wider text-ink-muted">
            {item.shortCode}
          </span>
        </div>

        <div className="optical-photo-frame aspect-[4/5] w-full bg-subtle">
          {item.previewUrl ? (
            <img
              src={item.previewUrl}
              alt={`Featured moment ${item.guestName ?? item.shortCode}`}
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-subtle">
              <span className="font-display text-5xl italic text-brass">R&amp;R</span>
            </div>
          )}
        </div>

        <div className="text-center">
          <p className="font-display text-2xl font-medium text-ink">
            {item.guestName || item.templateName}
          </p>
          {item.wishText && (
            <p className="mt-1 font-display text-lg italic text-ink-secondary">“{item.wishText}”</p>
          )}
          <p className="mt-1 font-mono text-[11px] tracking-[0.16em] text-ink-muted uppercase">
            Rusdi &amp; Risa • {item.shortCode}
          </p>
        </div>

        {item.voiceNoteUrl && (
          <VoiceNotePlayerPill
            src={item.voiceNoteUrl}
            guestName={item.guestName}
            label="Voice Note Ucapan"
          />
        )}
      </m.div>
    </AnimatePresence>
  );
}
