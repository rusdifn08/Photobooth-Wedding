import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  getTemplateById,
  getTemplatesByMode,
  TEMPLATE_CATEGORIES,
  TemplateArtworkPreview,
  type TemplateCategory,
} from '#entities/photobooth-template/index.ts';
import type { CaptureMode } from '#shared/contracts/index.ts';
import { soundEngine } from '#shared/lib/index.ts';
import {
  FannedTemplateDeck,
  TemplateCategoryBar,
  type TemplateGalleryViewMode,
} from '#shared/ui/index.ts';

export interface FannedTemplateGalleryProps {
  mode: CaptureMode;
  selectedTemplateId: string;
  disabledTemplateIds: string[];
  coupleNames: string;
  onSelectTemplate: (templateId: string) => void;
}

export function FannedTemplateGallery({
  mode,
  selectedTemplateId,
  disabledTemplateIds,
  coupleNames,
  onSelectTemplate,
}: FannedTemplateGalleryProps) {
  const { t } = useTranslation();
  const [category, setCategory] = useState<'all' | TemplateCategory>('all');
  const [viewMode, setViewMode] = useState<TemplateGalleryViewMode>('grid');

  const templates = useMemo(() => {
    const byMode = getTemplatesByMode(mode).filter(
      (tpl) => tpl.enabled && !disabledTemplateIds.includes(tpl.id),
    );
    if (category === 'all') return byMode;
    return byMode.filter((tpl) => tpl.category === category);
  }, [mode, category, disabledTemplateIds]);

  const activeTemplate = getTemplateById(
    templates.some((tpl) => tpl.id === selectedTemplateId)
      ? selectedTemplateId
      : (templates[0]?.id ?? selectedTemplateId),
  );

  return (
    <div className="mx-auto grid w-full max-w-7xl flex-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-8">
      {/* Left 58%: Live Editorial Template Preview */}
      <section className="atelier-card flex flex-col items-center justify-center rounded-[14px] p-4 sm:p-6 lg:col-span-6">
        <div
          className="optical-photo-frame w-full max-w-[260px] sm:max-w-[340px]"
          style={{
            aspectRatio: `${activeTemplate.format.widthPx} / ${activeTemplate.format.heightPx}`,
            maxHeight: activeTemplate.format.type === 'postcard_4r_landscape' ? '260px' : '440px',
          }}
        >
          <TemplateArtworkPreview template={activeTemplate} coupleNames={coupleNames} />
        </div>

        <div className="mt-5 text-center">
          <p className="font-mono text-[11px] tracking-[0.16em] text-brass uppercase">
            {activeTemplate.format.type === 'strip_2x6'
              ? '2×6 Strip (Dual Cut)'
              : '4R Studio Print'}{' '}
            • {activeTemplate.layers.photoSlots.length} Pose
          </p>
          <h2 className="mt-1 font-display text-2xl font-medium text-ink sm:text-3xl">
            {activeTemplate.name}
          </h2>
          <p className="mt-1 font-mono text-xs text-ink-muted">
            {activeTemplate.format.widthPx}×{activeTemplate.format.heightPx} px •{' '}
            {activeTemplate.format.dpi} DPI
          </p>
        </div>
      </section>

      {/* Right 42%: Category Tabs & Fanned Deck / Grid */}
      <section className="flex flex-col gap-5 lg:col-span-6">
        <TemplateCategoryBar
          categories={TEMPLATE_CATEGORIES.map((c) => ({ id: c.id, label: t(c.labelKey) }))}
          activeCategory={category}
          onCategoryChange={(next) => {
            soundEngine.playTap();
            setCategory(next as 'all' | TemplateCategory);
          }}
          viewMode={viewMode}
          onViewModeChange={(next) => {
            soundEngine.playTap();
            setViewMode(next);
          }}
          deckLabel={t('template.viewDeck')}
          gridLabel={t('template.viewGrid')}
        />

        {templates.length > 0 ? (
          <FannedTemplateDeck
            viewMode={viewMode}
            activeId={activeTemplate.id}
            onSelect={(id) => {
              soundEngine.playTap();
              onSelectTemplate(id);
            }}
            className={viewMode === 'deck' ? 'min-h-[360px]' : undefined}
            items={templates.map((tpl) => ({
              id: tpl.id,
              name: tpl.name,
              meta: `${tpl.format.type === 'strip_2x6' ? '2×6' : '4R'} • ${tpl.layers.photoSlots.length} Pose`,
              aspectRatio: `${tpl.format.widthPx} / ${tpl.format.heightPx}`,
              preview: <TemplateArtworkPreview template={tpl} coupleNames={coupleNames} />,
            }))}
          />
        ) : (
          <div className="atelier-card rounded-[12px] p-10 text-center">
            <p className="font-sans text-sm text-ink-secondary">{t('template.subtitle')}</p>
          </div>
        )}
      </section>
    </div>
  );
}
