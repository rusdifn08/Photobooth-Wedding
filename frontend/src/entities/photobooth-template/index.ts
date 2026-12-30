export {
  DEFAULT_TEMPLATE_ID,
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
  DynamicTextSchema,
  PhotoboothTemplateSchema,
  PhotoSlotSchema,
  type SafeZoneValidationResult,
  SignatureZoneSchema,
  TemplateAssetsSchema,
  TemplateCategorySchema,
  TemplateFormatTypeSchema,
  validateTemplateSafeZones,
} from './model/template.schema.ts';
export type {
  DynamicTextSpec,
  EventTemplateVariables,
  PhotoboothTemplate,
  PhotoSlotSpec,
  SignatureZoneSpec,
  TemplateAssets,
  TemplateCategory,
  TemplateFormatType,
} from './model/template.types.ts';
export {
  TemplateArtworkPreview,
  type TemplateArtworkPreviewProps,
} from './ui/TemplateArtworkPreview.tsx';
