import { ArrowLeft, DownloadSimple, User } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getSessionAssetByKind } from '#entities/photo-asset/index.ts';
import { findSessionByShortCode } from '#entities/photo-session/index.ts';
import {
  buildGuestDownloadFilename,
  triggerPhotoDownload,
  VoiceNotePlayerPill,
} from '#features/voice-note/index.ts';
import { appEnv } from '#shared/config/index.ts';
import { blobManager, soundEngine } from '#shared/lib/index.ts';
import { EditorialButton, KioskAtelierShell, ProgressRing } from '#shared/ui/index.ts';

export interface GuestKeepsakePageProps {
  shortCode: string;
  onBackHome: () => void;
}

interface LoadedKeepsake {
  shortCode: string;
  guestName?: string;
  photoUrl: string;
  downloadUrl?: string;
  photoBlob?: Blob;
  voiceNoteUrl?: string;
  wishText?: string;
}

interface RemoteGalleryResponse {
  shortCode: string;
  guestName?: string | null;
  voiceNoteUrl?: string | null;
  guestWishText?: string | null;
  assets: Array<{
    kind: string;
    secureUrl: string;
    wallThumbUrl: string;
    downloadUrl: string;
    format: string;
  }>;
}

export function GuestKeepsakePage({ shortCode, onBackHome }: GuestKeepsakePageProps) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [keepsake, setKeepsake] = useState<LoadedKeepsake | null>(null);

  useEffect(() => {
    let active = true;
    const scope = `keepsake-${shortCode}`;

    const load = async () => {
      setLoading(true);
      const baseUrl = appEnv.VITE_CLOUD_API_URL.replace(/\/+$/, '');

      // 1. Try cloud backend (NeonDB + Neon Object Storage presigned URLs)
      try {
        const res = await fetch(`${baseUrl}/v1/gallery/${encodeURIComponent(shortCode)}`);
        if (res.ok) {
          const data = (await res.json()) as RemoteGalleryResponse;
          const photoAsset =
            data.assets.find((a) => a.kind === 'COMPOSITE_SOCIAL_WEBP') ??
            data.assets.find((a) => a.kind === 'COMPOSITE_PRINT_300DPI') ??
            data.assets.find((a) => a.kind !== 'VOICE_NOTE_AUDIO');
          const printAsset = data.assets.find((a) => a.kind === 'COMPOSITE_PRINT_300DPI');
          if (photoAsset && active) {
            setKeepsake({
              shortCode: data.shortCode,
              guestName: data.guestName ?? undefined,
              photoUrl: photoAsset.wallThumbUrl || photoAsset.secureUrl,
              downloadUrl: printAsset?.downloadUrl ?? photoAsset.downloadUrl,
              voiceNoteUrl: data.voiceNoteUrl ?? undefined,
              wishText: data.guestWishText ?? undefined,
            });
            setLoading(false);
            return;
          }
        }
      } catch {
        // Fallback to local Dexie storage below
      }

      // 2. Offline / local kiosk fallback from Dexie
      try {
        const session = await findSessionByShortCode(shortCode);
        if (session) {
          const [social, print, voice] = await Promise.all([
            getSessionAssetByKind(session.id, 'COMPOSITE_SOCIAL_WEBP'),
            getSessionAssetByKind(session.id, 'COMPOSITE_PRINT_300DPI'),
            getSessionAssetByKind(session.id, 'VOICE_NOTE_AUDIO'),
          ]);
          const chosenPhoto = social ?? print;
          if (chosenPhoto && active) {
            setKeepsake({
              shortCode: session.shortCode,
              guestName: session.guestName,
              photoUrl: blobManager.create(chosenPhoto.blob, scope),
              photoBlob: (print ?? social)?.blob,
              voiceNoteUrl: voice ? blobManager.create(voice.blob, scope) : undefined,
              wishText: session.guestWishText,
            });
            setLoading(false);
            return;
          }
        }
      } catch {
        // IndexedDB unavailable
      }

      if (active) {
        setKeepsake(null);
        setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
      blobManager.revokeSessionUrls(scope);
    };
  }, [shortCode]);

  const handleDownload = () => {
    if (!keepsake) return;
    soundEngine.playTap();
    if (keepsake.photoBlob) {
      triggerPhotoDownload(keepsake.photoBlob, keepsake.guestName ?? '', keepsake.shortCode);
      return;
    }
    if (keepsake.downloadUrl) {
      const a = document.createElement('a');
      a.href = keepsake.downloadUrl;
      a.download = buildGuestDownloadFilename(keepsake.guestName ?? '', keepsake.shortCode);
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  return (
    <KioskAtelierShell
      header={
        <header className="pt-safe border-b border-hairline bg-canvas/85 px-4 py-3 backdrop-blur-md">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-[8px] border border-hairline bg-elevated px-3 font-sans text-xs font-semibold text-ink hover:border-hairline-strong"
            >
              <ArrowLeft size={16} weight="light" />
              <span>{t('keepsake.backHome')}</span>
            </button>
            <span className="font-mono text-xs tracking-[0.14em] text-brass uppercase">
              {shortCode}
            </span>
          </div>
        </header>
      }
    >
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center gap-5 py-4">
        {loading ? (
          <div className="flex flex-col items-center gap-3 py-16">
            <ProgressRing
              size={56}
              progress={0.68}
              indicatorClassName="stroke-brass animate-spin"
            />
            <p className="font-sans text-sm text-ink-secondary">{t('keepsake.loading')}</p>
          </div>
        ) : !keepsake ? (
          <div className="atelier-card flex w-full flex-col items-center gap-4 rounded-[16px] p-8 text-center">
            <p className="font-display text-2xl font-medium text-ink">{t('keepsake.notFound')}</p>
            <EditorialButton intent="primary" size="md" onClick={onBackHome}>
              {t('keepsake.backHome')}
            </EditorialButton>
          </div>
        ) : (
          <article className="atelier-card flex w-full flex-col gap-4 rounded-[18px] p-4 sm:p-6">
            <div className="text-center">
              <p className="font-mono text-[10px] tracking-[0.18em] text-brass uppercase">
                {t('keepsake.eyebrow')}
              </p>
              <h1 className="mt-1 inline-flex items-center justify-center gap-2 font-display text-2xl font-medium text-ink sm:text-3xl">
                <User size={22} weight="light" className="text-brass" />
                <span>{keepsake.guestName || 'Tamu Spesial'}</span>
              </h1>
            </div>

            <div className="optical-photo-frame mx-auto w-full max-w-[340px] rounded-[10px] bg-subtle">
              <img
                src={keepsake.photoUrl}
                alt={`Foto ${keepsake.guestName ?? keepsake.shortCode}`}
                className="h-full w-full object-contain"
              />
            </div>

            {keepsake.voiceNoteUrl ? (
              <VoiceNotePlayerPill
                src={keepsake.voiceNoteUrl}
                guestName={keepsake.guestName}
                label={t('keepsake.voiceTitle')}
              />
            ) : (
              <p className="rounded-[10px] border border-hairline bg-subtle/60 px-3 py-2 text-center font-sans text-xs text-ink-muted">
                {t('keepsake.noVoice')}
              </p>
            )}

            {keepsake.wishText && (
              <p className="text-center font-display text-lg italic text-ink-secondary">
                “{keepsake.wishText}”
              </p>
            )}

            <EditorialButton
              intent="primary"
              size="lg"
              leftIcon={<DownloadSimple size={20} weight="regular" />}
              onClick={handleDownload}
              className="w-full"
            >
              {t('keepsake.download')}
            </EditorialButton>
          </article>
        )}
      </div>
    </KioskAtelierShell>
  );
}
