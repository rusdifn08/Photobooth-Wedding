import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '#app/providers/ThemeProvider.tsx';
import { getSessionAssetByKind } from '#entities/photo-asset/index.ts';
import { listLiveWallSessions } from '#entities/photo-session/index.ts';
import { getTemplateById } from '#entities/photobooth-template/index.ts';
import { useWeddingEventStore } from '#entities/wedding-event/index.ts';
import { subscribeLiveWallBroadcast } from '#features/offline-sync-queue/index.ts';
import { useTasteFxStore } from '#features/taste-fx-overlays/index.ts';
import { DEFAULT_EVENT_SLUG } from '#features/voice-note/index.ts';
import { appEnv } from '#shared/config/index.ts';
import type { LiveWallBroadcastItem } from '#shared/contracts/index.ts';
import { blobManager } from '#shared/lib/index.ts';
import { LiveWallShell, MonogramCrest } from '#shared/ui/index.ts';
import { LiveWallMasonry, LiveWallSpotlightCard } from '#widgets/live-wall-masonry/index.ts';

const WALL_BLOB_SCOPE = 'live-wall-display';

interface RemoteSnapshotResponse {
  items: Array<{
    sessionId: string;
    shortCode: string;
    guestName?: string | null;
    thumbUrl: string;
    voiceNoteUrl?: string | null;
    guestWishText?: string | null;
    capturedAt: string;
  }>;
}

export function LiveWallPage() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const config = useWeddingEventStore((s) => s.config);
  const qualityTier = useTasteFxStore((s) => s.getEffectiveTier());

  const [items, setItems] = useState<LiveWallBroadcastItem[]>([]);
  const [spotlightIdx, setSpotlightIdx] = useState(0);

  useEffect(() => {
    let active = true;

    const loadInitial = async () => {
      const merged = new Map<string, LiveWallBroadcastItem>();

      // 1. Load local Dexie sessions (photo + guest name + voice note)
      try {
        const sessions = await listLiveWallSessions(18);
        for (const s of sessions) {
          const [asset, voiceAsset] = await Promise.all([
            getSessionAssetByKind(s.id, 'COMPOSITE_SOCIAL_WEBP'),
            getSessionAssetByKind(s.id, 'VOICE_NOTE_AUDIO'),
          ]);
          const previewUrl = asset ? blobManager.create(asset.blob, WALL_BLOB_SCOPE) : '';
          const voiceNoteUrl = voiceAsset
            ? blobManager.create(voiceAsset.blob, WALL_BLOB_SCOPE)
            : undefined;
          merged.set(s.shortCode, {
            sessionId: s.id,
            shortCode: s.shortCode,
            guestName: s.guestName,
            voiceNoteUrl,
            mode: s.mode,
            templateName: getTemplateById(s.templateId).name,
            previewUrl,
            wishText: s.guestWishText,
            createdAt: s.createdAt,
            featured: merged.size === 0,
          });
        }
      } catch {
        // IndexedDB may be unavailable in restricted preview/test environments.
      }

      // 2. Merge live cloud snapshot from NeonDB + Neon Object Storage
      try {
        const baseUrl = appEnv.VITE_CLOUD_API_URL.replace(/\/+$/, '');
        const res = await fetch(`${baseUrl}/v1/events/${DEFAULT_EVENT_SLUG}/live-wall/snapshot`);
        if (res.ok) {
          const data = (await res.json()) as RemoteSnapshotResponse;
          for (const remote of data.items) {
            merged.set(remote.shortCode, {
              sessionId: remote.sessionId,
              shortCode: remote.shortCode,
              guestName: remote.guestName ?? undefined,
              voiceNoteUrl: remote.voiceNoteUrl ?? undefined,
              mode: 'strip_2x6',
              templateName: remote.guestName ? `Kenangan ${remote.guestName}` : 'Studio Keepsake',
              previewUrl: remote.thumbUrl,
              wishText: remote.guestWishText ?? undefined,
              createdAt: Date.parse(remote.capturedAt) || Date.now(),
              featured: false,
            });
          }
        }
      } catch {
        // Backend offline — local Dexie items still render cleanly
      }

      const sorted = Array.from(merged.values())
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, 24);
      if (sorted[0]) sorted[0].featured = true;
      if (active) setItems(sorted);
    };

    void loadInitial();

    const unsubscribe = subscribeLiveWallBroadcast((incoming) => {
      setItems((prev) => {
        const rest = prev.filter((p) => p.shortCode !== incoming.shortCode);
        return [incoming, ...rest].slice(0, 24);
      });
      setSpotlightIdx(0);
    });

    return () => {
      active = false;
      unsubscribe();
      blobManager.revokeSessionUrls(WALL_BLOB_SCOPE);
    };
  }, []);

  useEffect(() => {
    if (items.length <= 1) return;
    const id = window.setInterval(() => {
      setSpotlightIdx((prev) => (prev + 1) % items.length);
    }, 12_000);
    return () => window.clearInterval(id);
  }, [items.length]);

  const spotlightItem = items[spotlightIdx] ?? items[0] ?? null;

  return (
    <LiveWallShell
      theme={theme}
      qualityTier={qualityTier}
      topRibbon={
        <>
          <div className="flex items-center gap-3 sm:gap-5">
            <MonogramCrest size="md" />
            <div className="min-w-0">
              <h1 className="truncate font-display text-2xl leading-none font-medium text-ink sm:text-4xl">
                {config.coupleNames}
              </h1>
              <p className="mt-1 font-mono text-[10px] tracking-[0.16em] text-brass uppercase sm:text-xs sm:tracking-[0.2em]">
                {config.hashtag} • {t('liveWall.subtitle')}
              </p>
            </div>
          </div>

          <p className="hidden rounded-full border border-hairline bg-elevated/75 px-5 py-2.5 font-sans text-sm text-ink-secondary md:block">
            {t('liveWall.scanHint')}
          </p>
        </>
      }
      masonry={
        <LiveWallMasonry
          items={items}
          emptyTitle={t('liveWall.emptyTitle')}
          emptySubtitle={t('liveWall.emptySubtitle')}
        />
      }
      spotlight={
        spotlightItem ? (
          <LiveWallSpotlightCard item={spotlightItem} label={t('liveWall.featuredLabel')} />
        ) : undefined
      }
    />
  );
}
