import { Waveform } from '@phosphor-icons/react';
import { cn } from '#shared/lib/index.ts';

export interface VoiceNotePlayerPillProps {
  src: string;
  guestName?: string;
  label?: string;
  className?: string;
}

export function VoiceNotePlayerPill({
  src,
  guestName,
  label = 'Voice Note',
  className,
}: VoiceNotePlayerPillProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-1.5 rounded-[10px] border border-brass/30 bg-subtle/85 p-2.5 sm:p-3',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium tracking-[0.12em] text-brass uppercase">
          <Waveform size={14} weight="bold" />
          <span>{label}</span>
        </span>
        {guestName && (
          <span className="truncate font-sans text-[11px] font-medium text-ink-secondary">
            {guestName}
          </span>
        )}
      </div>
      {/* biome-ignore lint/a11y/useMediaCaption: guest voice notes are live personal audio wishes without transcripts */}
      <audio controls preload="metadata" src={src} className="h-9 w-full" />
    </div>
  );
}
