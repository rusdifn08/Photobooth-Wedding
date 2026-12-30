import { CheckCircle } from '@phosphor-icons/react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  getTemplateById,
  getTemplatesByMode,
  type PhotoboothTemplate,
  TEMPLATE_CATEGORIES,
  TEMPLATE_REGISTRY,
  TemplateArtworkPreview,
  type TemplateCategory,
  type TemplateFormatType,
} from '#entities/photobooth-template/index.ts';
import type { CaptureMode } from '#shared/contracts/index.ts';
import { cn, soundEngine } from '#shared/lib/index.ts';
import {
  FannedTemplateDeck,
  TemplateCategoryBar,
  type TemplateGalleryViewMode,
} from '#shared/ui/index.ts';

export interface FannedTemplateGalleryProps {
  mode: CaptureMode;
  showAllByDefault?: boolean;
  selectedTemplateId: string;
  disabledTemplateIds: string[];
  coupleNames: string;
  onSelectTemplate: (templateId: string) => void;
}

const FORMAT_TABS: Array<'all' | TemplateFormatType> = [
  'all',
  'strip_2x6',
  'duo_portrait',
  'postcard_4r_portrait',
];

function getFormatShortLabel(type: PhotoboothTemplate['format']['type']): string {
  if (type === 'strip_2x6') return '2×6 Strip';
  if (type === 'duo_portrait') return 'Duo 1:2';
  return 'Portrait 3:4';
}

export function FannedTemplateGallery({
  mode,
  showAllByDefault = true,
  selectedTemplateId,
  disabledTemplateIds,
  coupleNames,
  onSelectTemplate,
}: FannedTemplateGalleryProps) {
  const { t } = useTranslation();
  const [category, setCategory] = useState<'all' | TemplateCategory>('all');
  const [formatFilter, setFormatFilter] = useState<'all' | TemplateFormatType>('all');
  const [viewMode, setViewMode] = useState<TemplateGalleryViewMode>('grid');

  const templates = useMemo(() => {
    const base = showAllByDefault ? [...TEMPLATE_REGISTRY] : getTemplatesByMode(mode);
    const enabled = base.filter((tpl) => tpl.enabled && !disabledTemplateIds.includes(tpl.id));
    const byFormat =
      formatFilter === 'all' ? enabled : enabled.filter((tpl) => tpl.format.type === formatFilter);
    if (category === 'all') return byFormat;
    return byFormat.filter((tpl) => tpl.category === category);
  }, [mode, showAllByDefault, formatFilter, category, disabledTemplateIds]);

  const activeTemplate = getTemplateById(
    templates.some((tpl) => tpl.id === selectedTemplateId)
      ? selectedTemplateId
      : (templates[0]?.id ?? selectedTemplateId),
  );

  const handleSelect = (id: string) => {
    soundEngine.playTap();
    onSelectTemplate(id);
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-3.5 lg:grid lg:grid-cols-12 lg:items-start lg:gap-7">
      {/* Live Preview Stage (compact hero on mobile, sticky left column on desktop) */}
      <section className="atelier-card flex flex-col items-center justify-center rounded-[16px] bg-[radial-gradient(circle_at_50%_20%,rgba(212,180,122,0.16),transparent_68%)] p-3.5 sm:p-5 lg:sticky lg:top-6 lg:col-span-5 lg:p-6">
        <div className="flex h-[34dvh] max-h-[330px] w-full items-center justify-center sm:h-[40dvh] sm:max-h-[420px] lg:h-[500px] lg:max-h-[520px]">
          <TemplateArtworkPreview
            template={activeTemplate}
            coupleNames={coupleNames}
            className="h-full w-auto max-w-full rounded-[6px] shadow-[var(--ambient-penumbra)] ring-1 ring-hairline"
          />
        </div>

        <div className="mt-3 flex flex-col items-center gap-1 text-center sm:mt-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brass/35 bg-brass/10 px-3 py-1 font-mono text-[10px] font-medium tracking-[0.14em] text-brass uppercase">
            {activeTemplate.layers.photoSlots.length} Pose •{' '}
            {getFormatShortLabel(activeTemplate.format.type)} • {activeTemplate.collectionLabel}
          </span>
          <h2 className="font-display text-xl font-medium text-ink sm:text-2xl lg:text-[1.75rem]">
            {activeTemplate.name}
          </h2>
          <p className="hidden font-mono text-[11px] text-ink-muted sm:block">
            {activeTemplate.format.widthPx}×{activeTemplate.format.heightPx} px •{' '}
            {activeTemplate.format.dpi} DPI
          </p>
        </div>
      </section>

      {/* Template Picker (horizontal thumb rail on mobile, 2-3 col grid / deck on desktop) */}
      <section className="flex min-w-0 flex-col gap-3 sm:gap-4 lg:col-span-7">
        <div className="flex flex-col gap-2">
          {/* Format tabs: Semua, Strip 2×6, Duo 2 Pose, Portrait 1 Pose */}
          <div className="scrollbar-none flex gap-1.5 overflow-x-auto pb-0.5 sm:gap-2">
            {FORMAT_TABS.map((fmt) => {
              const active = formatFilter === fmt;
              return (
                <button
                  key={fmt}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    soundEngine.playTap();
                    setFormatFilter(fmt);
                  }}
                  className={cn(
                    'inline-flex min-h-9 shrink-0 cursor-pointer items-center rounded-full border px-3.5 font-sans text-xs font-semibold transition-colors active:scale-[0.97]',
                    active
                      ? 'border-ink bg-ink text-elevated'
                      : 'border-hairline bg-elevated text-ink-secondary hover:border-hairline-strong hover:text-ink',
                  )}
                >
                  {t(`template.formats.${fmt}`)}
                </button>
              );
            })}
          </div>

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

          <p className="font-mono text-[10px] tracking-[0.14em] text-ink-muted uppercase">
            {templates.length} Bingkai Tersedia
          </p>
        </div>

        {templates.length > 0 ? (
          <>
            {/* Mobile: Native-feeling horizontal snap-scroll thumbnail rail */}
            <div className="scrollbar-none -mx-1 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-1 pb-2 lg:hidden">
              {templates.map((tpl) => {
                const selected = tpl.id === activeTemplate.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleSelect(tpl.id)}
                    className={cn(
                      'flex w-[114px] shrink-0 snap-start cursor-pointer flex-col gap-2 rounded-[12px] border bg-elevated p-2 text-left transition-[border-color,transform,box-shadow] active:scale-[0.97]',
                      selected
                        ? 'border-2 border-brass shadow-[var(--ambient-penumbra)]'
                        : 'border-hairline hover:border-hairline-strong',
                    )}
                  >
                    <div className="relative flex h-[130px] w-full items-center justify-center overflow-hidden rounded-[8px] bg-subtle p-1.5">
                      <TemplateArtworkPreview
                        template={tpl}
                        useThumbnail
                        className="h-full w-auto max-w-full rounded-[3px] shadow-xs"
                      />
                      <span className="absolute top-1.5 left-1.5 rounded-full bg-darkroom/80 px-1.5 py-0.5 font-mono text-[9px] font-medium text-[#FDFBF7]">
                        {tpl.layers.photoSlots.length}P
                      </span>
                      {selected && (
                        <span className="absolute top-1.5 right-1.5 rounded-full bg-elevated text-brass shadow-xs">
                          <CheckCircle size={18} weight="fill" />
                        </span>
                      )}
                    </div>
                    <div className="px-0.5">
                      <p className="truncate font-sans text-[11px] font-semibold text-ink">
                        {tpl.collectionLabel}
                      </p>
                      <p className="truncate font-mono text-[9px] tracking-[0.08em] text-ink-muted uppercase">
                        {getFormatShortLabel(tpl.format.type)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Desktop / Kiosk: Uniform-height editorial grid or fanned deck */}
            <div className="hidden lg:block">
              <FannedTemplateDeck
                viewMode={viewMode}
                activeId={activeTemplate.id}
                onSelect={handleSelect}
                className={viewMode === 'deck' ? 'min-h-[380px]' : 'grid-cols-2 xl:grid-cols-3'}
                items={templates.map((tpl) => ({
                  id: tpl.id,
                  name: tpl.name,
                  meta: `${getFormatShortLabel(tpl.format.type)} • ${tpl.layers.photoSlots.length} Pose`,
                  aspectRatio: `${tpl.format.widthPx} / ${tpl.format.heightPx}`,
                  preview: (
                    <TemplateArtworkPreview
                      template={tpl}
                      coupleNames={coupleNames}
                      useThumbnail
                      className="h-full w-auto max-w-full rounded-[4px] shadow-xs"
                    />
                  ),
                }))}
              />
            </div>
          </>
        ) : (
          <div className="atelier-card rounded-[12px] p-8 text-center">
            <p className="font-sans text-sm text-ink-secondary">{t('template.subtitle')}</p>
          </div>
        )}
      </section>
    </div>
  );
}
