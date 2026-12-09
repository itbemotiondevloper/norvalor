import { SITE_NAME, SITE_URL } from '@/lib/siteConfig';

/* ───────────────────────────── types & constants ───────────────────────────── */

export const SEO_SCHEMA_TYPES = [
  'None',
  'Organization',
  'Product',
  'Article',
  'BlogPosting',
  'FAQ',
  'Service',
  'WebPage',
  'Breadcrumb',
  'LocalBusiness',
  'Custom',
] as const;

export type SeoSchemaType = (typeof SEO_SCHEMA_TYPES)[number];
export type SeoRobotsIndex = 'index' | 'noindex';
export type SeoRobotsFollow = 'follow' | 'nofollow';
export type SeoRobotsTarget = 'all' | 'googlebot' | 'googlebot-news' | 'bingbot';

export const ROBOTS_TARGET_OPTIONS: { value: SeoRobotsTarget; label: string; tag: string; description: string }[] = [
  {
    value: 'all',
    label: 'All Search Engines (robots) — Recommended',
    tag: '<meta name="robots" content="noindex">',
    description: 'Instructs all compliant search engines (Google, Bing, Yahoo, DuckDuckGo) not to index this page.',
  },
  {
    value: 'googlebot',
    label: 'Google Web Search Only (googlebot)',
    tag: '<meta name="googlebot" content="noindex">',
    description: 'Stops Google text/web search from indexing this page while leaving other search engines unaffected.',
  },
  {
    value: 'googlebot-news',
    label: 'Google News Only (googlebot-news)',
    tag: '<meta name="googlebot-news" content="noindex">',
    description: 'Hides this page from Google News results, but allows regular Google Web Search.',
  },
  {
    value: 'bingbot',
    label: 'Bing & Microsoft Copilot (bingbot)',
    tag: '<meta name="bingbot" content="noindex">',
    description: 'Blocks Bing, Yahoo and Microsoft Copilot while leaving Google unaffected.',
  },
];

export type SeoPageType = 'Page' | 'Post' | 'Solution' | 'SitePage';

export const isSeoPageType = (value: string): value is SeoPageType =>
  value === 'Page' || value === 'Post' || value === 'Solution' || value === 'SitePage';

export type SeoSocialCard = { title: string; description: string; image: string };

export type SchemaMarkup = {
  id: string;
  name: string;
  jsonTemplate: string;
  enabled: boolean;
};

/** Structured custom tag or script snippet injected into <head> or <body> */
export type CustomScriptTag = {
  id: string;
  name: string;
  location: 'head' | 'body';
  code: string;
  enabled: boolean;
  createdAt?: string;
};

/** og:type values — 'website' is the default for static pages; 'article' for blog/case-study posts. */
export type SeoOgType = 'website' | 'article' | 'profile' | 'book' | 'music.song' | 'music.album' | 'video.movie' | 'video.episode';

export type SeoForm = {
  title: string;
  description: string;
  keywords: string[];
  canonicalUrl: string;
  robotsIndex: SeoRobotsIndex;
  robotsFollow: SeoRobotsFollow;
  /**
   * Search engine crawler target for indexing directives:
   * - 'all': All Search Engines (<meta name="robots" content="...">)
   * - 'googlebot': Google Text/Web Search (<meta name="googlebot" content="...">)
   * - 'googlebot-news': Google News (<meta name="googlebot-news" content="...">)
   * - 'bingbot': Bing & Microsoft Copilot (<meta name="bingbot" content="...">)
   */
  robotsTarget?: SeoRobotsTarget;
  /** Prevent search engines from serving a cached copy of the page */
  robotsNoArchive?: boolean;
  /** Prevent search engines from showing a text snippet or video preview */
  robotsNoSnippet?: boolean;
  /** Prevent search engines from indexing images found on this page */
  robotsNoImageIndex?: boolean;
  /** og:site_name — The name that represents the overall website/brand in OG metadata. */
  ogSiteName: string;
  /** og:type — Describes the type of content. 'website' for pages, 'article' for posts. */
  ogType: SeoOgType;
  openGraph: SeoSocialCard;
  twitterCard: SeoSocialCard;
  schemaType: SeoSchemaType;
  /** JSON-LD source text. Kept as a string so Firestore never has to model arbitrary schema.org nesting. */
  schemaData: string;
  /** Multi-schema markups with variable templates support. */
  markups: SchemaMarkup[];
  /** Custom scripts & tags injected into <head> for this specific page */
  customHeadScripts?: string;
  /** Custom scripts & tags injected into <body> for this specific page */
  customBodyScripts?: string;
  /** Structured custom script tags for this specific page */
  customTags?: CustomScriptTag[];
};

export const SEO_LIMITS = {
  titleMin: 30,
  titleMax: 60,
  descriptionMin: 80,
  descriptionMax: 160,
} as const;

export const createEmptySeo = (): SeoForm => ({
  title: '',
  description: '',
  keywords: [],
  canonicalUrl: '',
  robotsIndex: 'index',
  robotsFollow: 'follow',
  robotsTarget: 'all',
  robotsNoArchive: false,
  robotsNoSnippet: false,
  robotsNoImageIndex: false,
  ogSiteName: '',
  ogType: 'website',
  openGraph: { title: '', description: '', image: '' },
  twitterCard: { title: '', description: '', image: '' },
  schemaType: 'None',
  schemaData: '',
  markups: [],
  customHeadScripts: '',
  customBodyScripts: '',
  customTags: [],
});

/* ───────────────────────────── normalisation ───────────────────────────── */

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** First non-empty string among the candidates, otherwise the fallback. */
const firstString = (fallback: string, ...candidates: unknown[]): string => {
  for (const c of candidates) if (typeof c === 'string' && c.trim() !== '') return c;
  return fallback;
};

const toKeywords = (v: unknown, fallback: string[]): string[] => {
  if (Array.isArray(v)) return v.filter((k): k is string => typeof k === 'string').map((k) => k.trim()).filter(Boolean);
  if (typeof v === 'string') return v.split(',').map((k) => k.trim()).filter(Boolean);
  return fallback;
};

/** Accepts 'index' | 'noindex' | true | false (site pages store booleans). */
const toIndex = (v: unknown, fallback: SeoRobotsIndex): SeoRobotsIndex => {
  if (v === 'index' || v === true) return 'index';
  if (v === 'noindex' || v === false) return 'noindex';
  return fallback;
};

const toFollow = (v: unknown, fallback: SeoRobotsFollow): SeoRobotsFollow => {
  if (v === 'follow' || v === true) return 'follow';
  if (v === 'nofollow' || v === false) return 'nofollow';
  return fallback;
};

const toTarget = (v: unknown, fallback: SeoRobotsTarget = 'all'): SeoRobotsTarget => {
  if (v === 'all' || v === 'robots') return 'all';
  if (v === 'googlebot') return 'googlebot';
  if (v === 'googlebot-news') return 'googlebot-news';
  if (v === 'bingbot') return 'bingbot';
  return fallback;
};

const toSchemaType = (v: unknown, fallback: SeoSchemaType): SeoSchemaType =>
  typeof v === 'string' && (SEO_SCHEMA_TYPES as readonly string[]).includes(v) ? (v as SeoSchemaType) : fallback;

/** Strips an accidental `<script type="application/ld+json">…</script>` wrapper that some entries have stored. */
const stripScriptTags = (text: string): string => {
  const trimmed = text.trim();
  const scriptOpenRe = /^<script[^>]*>/i;
  const scriptCloseRe = /<\/script\s*>$/i;
  if (scriptOpenRe.test(trimmed)) {
    return trimmed.replace(scriptOpenRe, '').replace(scriptCloseRe, '').trim();
  }
  return trimmed;
};

const toSchemaData = (v: unknown, fallback: string): string => {
  if (typeof v === 'string') return stripScriptTags(v);
  if (isRecord(v) || Array.isArray(v)) return JSON.stringify(v, null, 2);
  return fallback;
};

const toMarkups = (v: unknown, fallback: SchemaMarkup[]): SchemaMarkup[] => {
  if (!Array.isArray(v)) return fallback;
  return v
    .filter((item): item is Record<string, unknown> => isRecord(item))
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `markup-${idx}-${Date.now()}`,
      name: typeof item.name === 'string' && item.name.trim() ? item.name.trim() : `Schema Markup #${idx + 1}`,
      jsonTemplate: typeof item.jsonTemplate === 'string' ? stripScriptTags(item.jsonTemplate) : '',
      enabled: typeof item.enabled === 'boolean' ? item.enabled : true,
    }));
};

const toCustomTags = (v: unknown, fallback: CustomScriptTag[] = []): CustomScriptTag[] => {
  if (!Array.isArray(v)) return fallback;
  return v
    .filter((item): item is Record<string, unknown> => isRecord(item))
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `tag-${idx}-${Date.now()}`,
      name: typeof item.name === 'string' && item.name.trim() ? item.name.trim() : `Custom Script #${idx + 1}`,
      location: item.location === 'body' ? 'body' : 'head',
      code: typeof item.code === 'string' ? item.code : '',
      enabled: typeof item.enabled === 'boolean' ? item.enabled : true,
      createdAt: typeof item.createdAt === 'string' ? item.createdAt : undefined,
    }));
};

const toCard = (v: unknown, base: SeoSocialCard, imageAlias?: unknown): SeoSocialCard => {
  const c = isRecord(v) ? v : {};
  return {
    title: firstString(base.title, c.title),
    description: firstString(base.description, c.description),
    image: firstString(base.image, c.image, imageAlias),
  };
};

/**
 * Maps any stored SEO shape (`/seo` docs, `posts.seo`, `sitePages.seo`, or a pasted JSON payload) onto a
 * complete `SeoForm`. Fields missing from `raw` keep the value from `base`, so it doubles as a safe merge.
 */
export function normalizeSeo(raw: unknown, base: SeoForm = createEmptySeo()): SeoForm {
  const r = isRecord(raw) ? raw : {};

  const rawOgType = r.ogType;
  const validOgTypes: SeoOgType[] = ['website', 'article', 'profile', 'book', 'music.song', 'music.album', 'video.movie', 'video.episode'];
  const ogType: SeoOgType = (typeof rawOgType === 'string' && validOgTypes.includes(rawOgType as SeoOgType))
    ? (rawOgType as SeoOgType)
    : base.ogType;

  return {
    title: firstString(base.title, r.title, r.metaTitle),
    description: firstString(base.description, r.description, r.metaDescription),
    keywords: toKeywords(r.keywords, base.keywords),
    canonicalUrl: firstString(base.canonicalUrl, r.canonicalUrl),
    robotsIndex: toIndex(r.robotsIndex, base.robotsIndex),
    robotsFollow: toFollow(r.robotsFollow, base.robotsFollow),
    robotsTarget: toTarget(r.robotsTarget, base.robotsTarget || 'all'),
    robotsNoArchive: Boolean(r.robotsNoArchive ?? base.robotsNoArchive),
    robotsNoSnippet: Boolean(r.robotsNoSnippet ?? base.robotsNoSnippet),
    robotsNoImageIndex: Boolean(r.robotsNoImageIndex ?? base.robotsNoImageIndex),
    ogSiteName: firstString(base.ogSiteName, r.ogSiteName),
    ogType,
    openGraph: toCard(r.openGraph, base.openGraph, r.ogImage),
    twitterCard: toCard(r.twitterCard, base.twitterCard),
    schemaType: toSchemaType(r.schemaType, base.schemaType),
    schemaData: toSchemaData(r.schemaData, base.schemaData),
    markups: toMarkups(r.markups, base.markups),
    customHeadScripts: firstString(base.customHeadScripts || '', r.customHeadScripts),
    customBodyScripts: firstString(base.customBodyScripts || '', r.customBodyScripts),
    customTags: toCustomTags(r.customTags, base.customTags || []),
  };
}

/* ───────────────────────────── JSON handling ───────────────────────────── */

/** Parses JSON-LD text; returns null when it is blank, malformed, or not an object / array of objects. */
export function parseSchemaData(text: string): Record<string, unknown> | Record<string, unknown>[] | null {
  const trimmed = stripScriptTags(text);
  if (!trimmed) return null;
  try {
    const parsed: unknown = JSON.parse(trimmed);
    if (isRecord(parsed)) return parsed;
    if (Array.isArray(parsed) && parsed.length > 0 && parsed.every(isRecord)) return parsed as Record<string, unknown>[];
    return null;
  } catch {
    return null;
  }
}

/** Serialises JSON-LD for an inline <script>; `<` is escaped so content can never close the tag. */
export function serializeJsonLd(text: string | null | undefined): string | null {
  const parsed = text ? parseSchemaData(text) : null;
  return parsed ? JSON.stringify(parsed).replace(/</g, '\\u003c') : null;
}

export type SeoInjectionResult = { ok: true; seo: SeoForm; applied: string[] } | { ok: false; error: string };

/**
 * Applies a pasted JSON payload on top of the current form. Accepts either the SEO field shape or a bare
 * schema.org JSON-LD object (anything with `@type`), which is routed into the schema fields.
 */
export function injectSeoJson(text: string, current: SeoForm): SeoInjectionResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (err) {
    return { ok: false, error: `Invalid JSON: ${err instanceof Error ? err.message : 'syntax error'}` };
  }
  if (!isRecord(parsed)) return { ok: false, error: 'JSON must be an object, e.g. { "title": "…" }.' };

  const payload: Record<string, unknown> =
    '@type' in parsed || '@graph' in parsed
      ? { schemaType: current.schemaType === 'None' ? 'Custom' : current.schemaType, schemaData: parsed }
      : parsed;

  if (payload.schemaType !== undefined && toSchemaType(payload.schemaType, 'None') === 'None' && payload.schemaType !== 'None') {
    return { ok: false, error: `Unknown schemaType. Use one of: ${SEO_SCHEMA_TYPES.join(', ')}.` };
  }
  if (isRecord(payload.schemaData) || Array.isArray(payload.schemaData)) {
    // keep schemaType in step with injected JSON-LD so it is not silently ignored
    if (payload.schemaType === undefined && current.schemaType === 'None') payload.schemaType = 'Custom';
  }

  const next = normalizeSeo(payload, current);
  const applied = (Object.keys(next) as (keyof SeoForm)[]).filter((k) => JSON.stringify(next[k]) !== JSON.stringify(current[k]));
  if (applied.length === 0) return { ok: false, error: 'No recognised SEO fields found in this JSON.' };
  return { ok: true, seo: next, applied: applied as string[] };
}

/* ───────────────────────────── validation & scoring ───────────────────────────── */

const isHttpUrl = (v: string): boolean => {
  try {
    const u = new URL(v);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
};

/** Checks if JSON or JSON template with {{variables}} is valid syntax when placeholders are mock-resolved. */
export function validateJsonTemplate(templateText: string): boolean {
  const stripped = stripScriptTags(templateText).trim();
  if (!stripped) return false;
  // Replace {{token}} or {{ token.name }} or {{ token name }} with mock string to validate structural JSON
  const mockResolved = stripped
    .replace(/"\{\{\s*[\w.\s]+\s*\}\}"/g, '"mock_val"')
    .replace(/\{\{\s*[\w.\s]+\s*\}\}/g, '"mock_val"');
  return Boolean(parseSchemaData(mockResolved));
}

/** Blocking errors only (things that would store broken data); advisory checks live in `getSeoChecks`. */
export function validateSeo(seo: SeoForm): string | null {
  if (seo.canonicalUrl && !isHttpUrl(seo.canonicalUrl)) return 'Canonical URL must be a full http(s) URL.';
  for (const [label, image] of [['Open Graph', seo.openGraph.image], ['Twitter', seo.twitterCard.image]] as const) {
    if (image && !isHttpUrl(image) && !image.startsWith('/')) return `${label} image must be a full URL or a /path.`;
  }
  if (seo.schemaType !== 'None' && seo.schemaData.trim() && !parseSchemaData(seo.schemaData)) {
    return 'Schema JSON-LD must be valid JSON (an object, or an array of objects).';
  }
  if (Array.isArray(seo.markups)) {
    for (const m of seo.markups) {
      if (m.enabled && m.jsonTemplate.trim() && !validateJsonTemplate(m.jsonTemplate)) {
        return `Schema Markup "${m.name || 'Untitled'}" contains invalid JSON syntax.`;
      }
    }
  }
  return null;
}

export type SeoCheck = { id: string; label: string; severity: 'error' | 'warning'; weight: number; passed: boolean };

/** Advisory on-page checks; the score is the weight of the passed checks (0–100). */
export function getSeoChecks(seo: SeoForm): SeoCheck[] {
  const t = seo.title.trim().length;
  const d = seo.description.trim().length;
  const legacySchemaOk = seo.schemaType === 'None' || Boolean(parseSchemaData(seo.schemaData));
  const markupsOk = !seo.markups || seo.markups.every((m) => !m.enabled || !m.jsonTemplate.trim() || validateJsonTemplate(m.jsonTemplate));
  const schemaOk = legacySchemaOk && markupsOk;
  const checks: SeoCheck[] = [
    { id: 'title-missing', label: 'Meta title is missing', severity: 'error', weight: 20, passed: t > 0 },
    { id: 'title-length', label: `Title length should be ${SEO_LIMITS.titleMin}–${SEO_LIMITS.titleMax} characters`, severity: 'warning', weight: 10, passed: t === 0 || (t >= SEO_LIMITS.titleMin && t <= SEO_LIMITS.titleMax) },
    { id: 'desc-missing', label: 'Meta description is missing', severity: 'error', weight: 20, passed: d > 0 },
    { id: 'desc-length', label: `Description length should be ${SEO_LIMITS.descriptionMin}–${SEO_LIMITS.descriptionMax} characters`, severity: 'warning', weight: 10, passed: d === 0 || (d >= SEO_LIMITS.descriptionMin && d <= SEO_LIMITS.descriptionMax) },
    { id: 'keywords', label: 'Keywords are not set', severity: 'warning', weight: 5, passed: seo.keywords.length > 0 },
    { id: 'canonical', label: 'Canonical URL is not set', severity: 'warning', weight: 10, passed: Boolean(seo.canonicalUrl) },
    { id: 'og-image', label: 'No social share image (Open Graph / Twitter)', severity: 'warning', weight: 10, passed: Boolean(seo.openGraph.image || seo.twitterCard.image) },
    { id: 'schema', label: 'Schema JSON-LD is not valid JSON', severity: 'error', weight: 10, passed: schemaOk },
    { id: 'indexable', label: 'Page is blocked from search engines (noindex)', severity: 'warning', weight: 5, passed: seo.robotsIndex === 'index' },
  ];
  return checks;
}

export const getSeoScore = (checks: SeoCheck[]): number => checks.reduce((sum, c) => sum + (c.passed ? c.weight : 0), 0);

/* ───────────────────────────── generators ───────────────────────────── */

export const slugify = (text: string): string =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

type SchemaContext = { name: string; path: string; seo: SeoForm };

/** Starter JSON-LD for a schema type, pre-filled from the page so editors only adjust it. */
export function buildSchemaTemplate(type: SeoSchemaType, { name, path, seo }: SchemaContext): string {
  if (type === 'None') return '';
  const url = `${SITE_URL}${path === '/' ? '' : path}`;
  const headline = seo.title || name;
  const description = seo.description;
  const image = seo.openGraph.image || seo.twitterCard.image || undefined;
  const publisher = { '@type': 'Organization', name: SITE_NAME, url: SITE_URL };

  const templates: Record<Exclude<SeoSchemaType, 'None'>, Record<string, unknown>> = {
    Organization: {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      description,
      logo: `${SITE_URL}/icon.png`,
      sameAs: ['https://www.linkedin.com/company/aqentiss', 'https://www.facebook.com/aqentiss'],
    },
    Product: { '@context': 'https://schema.org', '@type': 'Product', name: headline, description, image, url, brand: { '@type': 'Brand', name: SITE_NAME } },
    Article: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline,
      description,
      image,
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      author: publisher,
      publisher,
      datePublished: new Date().toISOString().split('T')[0],
      dateModified: new Date().toISOString().split('T')[0],
    },
    BlogPosting: {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline,
      description,
      image,
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      author: { '@type': 'Person', name: 'Author Name' },
      publisher,
      datePublished: new Date().toISOString().split('T')[0],
      dateModified: new Date().toISOString().split('T')[0],
    },
    FAQ: {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [{ '@type': 'Question', name: 'Question goes here?', acceptedAnswer: { '@type': 'Answer', text: 'Answer goes here.' } }],
    },
    Service: {
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': `${url}#service`,
      name: headline,
      description,
      provider: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
      serviceType: name,
      areaServed: [{ '@type': 'Country', name: 'India' }, { '@type': 'Country', name: 'United States' }],
      url,
    },
    WebPage: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: headline,
      description,
      inLanguage: 'en-US',
      isPartOf: { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: SITE_NAME, url: SITE_URL },
      breadcrumb: {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name, item: url },
        ],
      },
    },
    Breadcrumb: {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name, item: url },
      ],
    },
    LocalBusiness: {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      '@id': `${SITE_URL}/#localbusiness`,
      name: SITE_NAME,
      url: SITE_URL,
      description,
      image,
      telephone: '+91-98765-43210',
      email: 'info@aqentiss.com',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Surat, Gujarat',
        addressLocality: 'Surat',
        addressRegion: 'Gujarat',
        postalCode: '395007',
        addressCountry: 'IN',
      },
      openingHoursSpecification: [{
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '18:00',
      }],
      sameAs: ['https://www.linkedin.com/company/aqentiss', 'https://www.facebook.com/aqentiss'],
    },
    Custom: { '@context': 'https://schema.org', '@type': 'WebPage', name: headline, description, url },
  };
  return JSON.stringify(templates[type], null, 2);
}

/** Fills only the blanks (never overwrites editor input) from the page name and path. */
export function autoGenerateSeo(seo: SeoForm, { name, path }: { name: string; path: string }): SeoForm {
  const title = seo.title || `${name} | ${SITE_NAME}`;
  return {
    ...seo,
    title,
    canonicalUrl: seo.canonicalUrl || `${SITE_URL}${path === '/' ? '' : path}`,
    openGraph: { ...seo.openGraph, title: seo.openGraph.title || title, description: seo.openGraph.description || seo.description },
    twitterCard: { ...seo.twitterCard, title: seo.twitterCard.title || title, description: seo.twitterCard.description || seo.description },
  };
}
