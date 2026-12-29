import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '#app/providers/ThemeProvider.tsx';
import { getSessionAssetByKind } from '#entities/photo-asset/index.ts';
import { listLiveWallSessions } from '#entities/photo-session/index.ts';
import { getTemplateById } from '#entities/photobooth-template/index.ts';
import { useWeddingEventStore } from '#entities/wedding-event/index.ts';
import { subscribeLiveWallBroadcast } from '#features/offline-sync-queue/index.ts';
import { useTasteFxStore } from '#features/taste-fx-overlays/index.ts';
import type { LiveWallBroadcastItem } from '#shared/contracts/index.ts';
import { blobManager } from '#shared/lib/index.ts';
import { LiveWallShell, MonogramCrest } from '#shared/ui/index.ts';
import { LiveWallMasonry, LiveWallSpotlightCard } from '#widgets/live-wall-masonry/index.ts';

const WALL_BLOB_SCOPE = 'live-wall-display';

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
      try {
        const sessions = await listLiveWallSessions(18);
        const mapped: LiveWallBroadcastItem[] = [];
        for (const s of sessions) {
          const asset = await getSessionAssetByKind(s.id, 'COMPOSITE_SOCIAL_WEBP');
          const previewUrl = asset ? blobManager.create(asset.blob, WALL_BLOB_SCOPE) : '';
          mapped.push({
            sessionId: s.id,
            shortCode: s.shortCode,
            mode: s.mode,
            templateName: getTemplateById(s.templateId).name,
            previewUrl,
            wishText: s.guestWishText,
            createdAt: s.createdAt,
            featured: mapped.length === 0,
          });
        }
        if (active) setItems(mapped);
      } catch {
        // IndexedDB may be unavailable in restricted preview/test environments.
      }
    };

    void loadInitial();

    const unsubscribe = subscribeLiveWallBroadcast((incoming) => {
      setItems((prev) => {
        if (prev.some((p) => p.sessionId === incoming.sessionId)) return prev;
        return [incoming, ...prev].slice(0, 24);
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
