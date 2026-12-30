import {
  ArrowCounterClockwise,
  CheckCircle,
  CloudArrowUp,
  Microphone,
  StopCircle,
  WarningCircle,
} from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn, soundEngine } from '#shared/lib/index.ts';
import { EditorialButton } from '#shared/ui/index.ts';
import { createVoiceNoteRecorder, type VoiceNoteRecorderHandle } from '../lib/voiceNoteRecorder.ts';
import { VoiceNotePlayerPill } from './VoiceNotePlayerPill.tsx';

export interface VoiceNoteRecorderCardProps {
  guestName: string;
  voiceNoteUrl: string | null;
  syncStatus: 'idle' | 'uploading' | 'synced' | 'error';
  syncError?: string | null;
  onRecordingChange?: (recording: boolean) => void;
  onRecorded: (payload: { blob: Blob; mimeType: string; durationMs: number } | null) => void;
  onUploadCombined: () => void;
  className?: string;
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function VoiceNoteRecorderCard({
  guestName,
  voiceNoteUrl,
  syncStatus,
  syncError,
  onRecordingChange,
  onRecorded,
  onUploadCombined,
  className,
}: VoiceNoteRecorderCardProps) {
  const { t } = useTranslation();
  const recorderRef = useRef<VoiceNoteRecorderHandle | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      recorderRef.current?.cancel();
    };
  }, []);

  const handleStart = async () => {
    setMicError(null);
    soundEngine.playTap();
    const handle = createVoiceNoteRecorder((sec) => setElapsedSeconds(sec), 60);
    recorderRef.current = handle;
    try {
      await handle.start();
      setIsRecording(true);
      onRecordingChange?.(true);
    } catch {
      setMicError(t('delivery.voiceNote.micError'));
      setIsRecording(false);
      onRecordingChange?.(false);
    }
  };

  const handleStop = async () => {
    soundEngine.playTap();
    const result = await recorderRef.current?.stop();
    setIsRecording(false);
    onRecordingChange?.(false);
    if (result) {
      onRecorded(result);
    }
  };

  return (
    <section
      className={cn('atelier-card flex flex-col gap-3.5 rounded-[14px] p-4 sm:p-5', className)}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-xl font-medium text-ink sm:text-2xl">
            {t('delivery.voiceNote.title')}
          </h3>
          <p className="mt-0.5 font-sans text-xs leading-relaxed text-ink-secondary sm:text-sm">
            {t('delivery.voiceNote.subtitle')}
          </p>
        </div>
        {isRecording && (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-danger/12 px-2.5 py-1 font-mono text-[11px] font-semibold text-danger tabular-nums">
            <span className="h-2 w-2 animate-pulse rounded-full bg-danger" />
            {formatTimer(elapsedSeconds)}
          </span>
        )}
      </div>

      {!voiceNoteUrl ? (
        <EditorialButton
          intent={isRecording ? 'destructive' : 'secondary'}
          size="md"
          leftIcon={
            isRecording ? (
              <StopCircle size={20} weight="fill" />
            ) : (
              <Microphone size={20} weight="regular" className="text-brass" />
            )
          }
          onClick={() => {
            if (isRecording) {
              void handleStop();
            } else {
              void handleStart();
            }
          }}
          className="w-full"
        >
          {isRecording
            ? `${t('delivery.voiceNote.stop')} (${formatTimer(elapsedSeconds)} / 01:00)`
            : t('delivery.voiceNote.record')}
        </EditorialButton>
      ) : (
        <div className="flex flex-col gap-2.5">
          <VoiceNotePlayerPill
            src={voiceNoteUrl}
            guestName={guestName}
            label={t('keepsake.voiceTitle')}
          />
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onRecorded(null);
              setElapsedSeconds(0);
            }}
            className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] border border-hairline bg-elevated px-3 font-sans text-xs font-medium text-ink-secondary transition-colors hover:border-hairline-strong hover:text-ink"
          >
            <ArrowCounterClockwise size={14} weight="regular" />
            <span>{t('delivery.voiceNote.rerecord')}</span>
          </button>
        </div>
      )}

      {micError && (
        <p className="flex items-center gap-1.5 font-sans text-xs text-danger">
          <WarningCircle size={15} weight="fill" />
          <span>{micError}</span>
        </p>
      )}

      <EditorialButton
        intent="primary"
        size="md"
        loading={syncStatus === 'uploading'}
        disabled={isRecording}
        leftIcon={<CloudArrowUp size={20} weight="regular" />}
        onClick={() => {
          soundEngine.playTap();
          onUploadCombined();
        }}
        className="w-full"
      >
        {syncStatus === 'uploading'
          ? t('delivery.voiceNote.uploading')
          : t('delivery.voiceNote.upload')}
      </EditorialButton>

      {syncStatus === 'synced' && (
        <p className="flex items-center justify-center gap-1.5 font-sans text-xs font-medium text-ready">
          <CheckCircle size={16} weight="fill" />
          <span>{t('delivery.voiceNote.synced')}</span>
        </p>
      )}
      {syncStatus === 'error' && (
        <p className="text-center font-sans text-[11px] text-warning">
          {t('delivery.voiceNote.offline')}
          {syncError ? ` (${syncError})` : ''}
        </p>
      )}
    </section>
  );
}
