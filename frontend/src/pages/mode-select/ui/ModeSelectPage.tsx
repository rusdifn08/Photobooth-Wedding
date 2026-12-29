import { FilmStrip, FrameCorners, Sparkle, VideoCamera } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { useWeddingEventStore } from '#entities/wedding-event/index.ts';
import type { CaptureMode } from '#shared/contracts/index.ts';
import { soundEngine } from '#shared/lib/index.ts';
import { EditorialHeading, EditorialModeCard, KioskAtelierShell } from '#shared/ui/index.ts';
import { KioskSessionHeader } from '#widgets/kiosk-header/index.ts';

export interface ModeSelectPageProps {
  onSelectMode: (mode: CaptureMode) => void;
  onBack: () => void;
  onSecretAdminTap?: () => void;
}

export function ModeSelectPage({ onSelectMode, onBack, onSecretAdminTap }: ModeSelectPageProps) {
  const { t } = useTranslation();
  const enabledModes = useWeddingEventStore((s) => s.config.enabledModes);

  const modes: Array<{
    id: CaptureMode;
    title: string;
    meta: string;
    description: string;
    icon: React.ReactNode;
    glyph: React.ReactNode;
  }> = [
    {
      id: 'strip_2x6',
      title: t('mode.strip.title'),
      meta: t('mode.strip.meta'),
      description: t('mode.strip.desc'),
      icon: <FilmStrip size={26} weight="light" />,
      glyph: (
        <div className="flex gap-1 opacity-55">
          <span className="h-12 w-4 rounded-[2px] border border-brass" />
          <span className="h-12 w-4 rounded-[2px] border border-brass" />
        </div>
      ),
    },
    {
      id: 'postcard_4r',
      title: t('mode.postcard.title'),
      meta: t('mode.postcard.meta'),
      description: t('mode.postcard.desc'),
      icon: <FrameCorners size={26} weight="light" />,
      glyph: <span className="h-12 w-9 rounded-[3px] border border-brass opacity-55" />,
    },
    {
      id: 'boomerang_gif',
      title: t('mode.boomerang.title'),
      meta: t('mode.boomerang.meta'),
      description: t('mode.boomerang.desc'),
      icon: <Sparkle size={26} weight="light" />,
      glyph: (
        <span className="h-10 w-10 rounded-full border border-dashed border-brass opacity-60" />
      ),
    },
    {
      id: 'video_greeting',
      title: t('mode.video.title'),
      meta: t('mode.video.meta'),
      description: t('mode.video.desc'),
      icon: <VideoCamera size={26} weight="light" />,
      glyph: <span className="h-8 w-12 rounded-[4px] border border-brass opacity-55" />,
    },
  ];

  return (
    <KioskAtelierShell
      header={
        <KioskSessionHeader
          step={{ current: 1, total: 5, label: t('mode.step') }}
          onBack={onBack}
          onSecretAdminTap={onSecretAdminTap}
        />
      }
    >
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-6 sm:gap-10">
        <EditorialHeading
          align="center"
          scale="screen"
          eyebrow="Rusdi & Risa"
          title={t('mode.heading')}
          subtitle={t('mode.subtitle')}
        />

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-5">
          {modes.map((mode) => (
            <EditorialModeCard
              key={mode.id}
              title={mode.title}
              meta={mode.meta}
              description={mode.description}
              icon={mode.icon}
              previewGlyph={mode.glyph}
              disabled={!enabledModes[mode.id]}
              onSelect={() => {
                soundEngine.playTap();
                onSelectMode(mode.id);
              }}
            />
          ))}
        </div>
      </div>
    </KioskAtelierShell>
  );
}
