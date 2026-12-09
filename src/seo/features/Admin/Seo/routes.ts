import type { SeoPageType } from '@/lib/seo';

/** Admin SEO routes in one place so links never drift from the app folder structure. */
export const SEO_ADMIN_ROUTES = {
  pages: '/admin/seo/pages',
  templates: '/admin/seo/templates',
  audit: '/admin/seo/audit',
  editorBase: '/admin/seo/editor',
} as const;

export const seoEditorHref = (pageType: SeoPageType, pageId: string): string =>
  `${SEO_ADMIN_ROUTES.editorBase}/${pageType}/${encodeURIComponent(pageId)}`;
