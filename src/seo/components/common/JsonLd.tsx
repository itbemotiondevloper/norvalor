import { serializeJsonLd, type SchemaMarkup } from '@/lib/seo';
import { getPageSeo } from '@/lib/seoServer';
import {
  interpolateMarkup,
  mergeSchemaGraph,
  resolveMarkupContext,
  serializeLd,
  type MarkupContext,
} from '@/lib/schemaBuilders';
import { PageCustomScripts } from '@/components/common/CustomScriptsInjector';

/** Renders saved JSON-LD (string) as a structured-data script; renders nothing when blank or invalid. */
export function JsonLd({ data }: { data?: string | null }) {
  const json = serializeJsonLd(data);
  if (!json) return null;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

export type MultiSchemaJsonLdProps = {
  builderGraph?: Record<string, unknown> | null;
  markups?: SchemaMarkup[] | null;
  context: MarkupContext;
  legacySchemaData?: string | null;
  legacySchemaType?: string | null;
};

/**
 * Universal multi-schema server component.
 * Interpolates all enabled admin markups against context variables and merges them with
 * any builder baseline graph into a single interconnected @graph JSON-LD script tag.
 */
export function MultiSchemaJsonLd({
  builderGraph,
  markups,
  context,
  legacySchemaData,
  legacySchemaType,
}: MultiSchemaJsonLdProps) {
  const resolvedList: (Record<string, unknown> | Record<string, unknown>[])[] = [];

  // 1. Process active markups
  if (Array.isArray(markups) && markups.length > 0) {
    for (const m of markups) {
      if (m.enabled && m.jsonTemplate && m.jsonTemplate.trim()) {
        const interpolated = interpolateMarkup(m.jsonTemplate, context);
        if (interpolated) {
          resolvedList.push(interpolated);
        }
      }
    }
  }

  // 2. Fallback to legacy schemaData if no markups exist but legacy schema is configured
  if (resolvedList.length === 0 && legacySchemaType && legacySchemaType !== 'None' && legacySchemaData) {
    const legacyParsed = interpolateMarkup(legacySchemaData, context);
    if (legacyParsed) {
      resolvedList.push(legacyParsed);
    }
  }

  // If there is nothing to render (no builder, no markups, no legacy), output null
  if (!builderGraph && resolvedList.length === 0) {
    return null;
  }

  const merged = mergeSchemaGraph({
    builderGraph,
    resolvedMarkups: resolvedList,
  });

  if (!Array.isArray(merged['@graph']) || merged['@graph'].length === 0) return null;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeLd(merged) }}
    />
  );
}

/** Structured data for a static route, from the schema saved in Admin → SEO → Pages. */
export async function PageJsonLd({ pageKey, path }: { pageKey: string; path?: string }) {
  const seo = await getPageSeo(pageKey);
  if (!seo) return null;

  const targetPath = path || (pageKey === 'home' ? '/' : `/${pageKey}`);
  const context = resolveMarkupContext({
    path: targetPath,
    seo,
  });

  return (
    <>
      <MultiSchemaJsonLd
        builderGraph={null}
        markups={seo.markups}
        context={context}
        legacySchemaData={seo.schemaData}
        legacySchemaType={seo.schemaType}
      />
      <PageCustomScripts seo={seo} />
    </>
  );
}
