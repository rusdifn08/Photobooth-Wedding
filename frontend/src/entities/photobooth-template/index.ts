export {
  getTemplateById,
  getTemplatesByCategory,
  getTemplatesByMode,
  TEMPLATE_CATEGORIES,
  TEMPLATE_REGISTRY,
} from './data/registry.ts';
export {
  type DrawablePhotoSource,
  interpolateTemplateText,
  renderTemplateToContext,
  type SignaturePathOverlay,
  type TemplateRenderOptions,
} from './lib/templateCanvasRenderer.ts';
export {
  ArtworkMotifSchema,
  DynamicTextSchema,
  PhotoboothTemplateSchema,
  PhotoSlotSchema,
  type SafeZoneValidationResult,
  SignatureZoneSchema,
  TemplateCategorySchema,
  TemplateFormatTypeSchema,
  validateTemplateSafeZones,
} from './model/template.schema.ts';
export type {
  ArtworkMotif,
  DynamicTextSpec,
  EventTemplateVariables,
  PhotoboothTemplate,
  PhotoSlotSpec,
  SignatureZoneSpec,
  TemplateCategory,
  TemplateFormatType,
} from './model/template.types.ts';
export {
  TemplateArtworkPreview,
  type TemplateArtworkPreviewProps,
} from './ui/TemplateArtworkPreview.tsx';
