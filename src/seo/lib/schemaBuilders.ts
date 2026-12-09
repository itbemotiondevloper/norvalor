/**
 * schemaBuilders.ts
 *
 * Pure functions that produce JSON-LD structured-data objects for every page type.
 *
 * Industry-standard choices (October 2026):
 *  - Single @graph array per page so crawlers see interconnected entities.
 *  - Stable @id URI anchors so Google Knowledge Graph can identify the same
 *    entity across pages (e.g. #localbusiness, #website).
 *  - LocalBusiness is the primary identity node (subtype of Organization).
 *  - HowTo is intentionally omitted — Google deprecated HowTo rich results.
 *  - FAQPage is included for AI-answer-engine context.
 *  - XSS: callers must escape < before injecting into a script tag.
 *
 * DO NOT add script tags here — callers handle the wrapping.
 */

import { SITE_NAME, SITE_URL } from '@/lib/siteConfig';

/* ─────────────────────── helpers ─────────────────────── */

/** Stable absolute @id URI for named entities on this site. */
const entityId = (anchor: string) => `${SITE_URL}/#${anchor}`;

/** XSS-safe JSON serialiser for use inside `<script type="application/ld+json">` tags. Escapes `<` → `\u003c`. */
export const serializeLd = (data: unknown): string =>
  JSON.stringify(data).replace(/</g, '\\u003c');

/** Absolute page URL from a path segment like /blogs/my-post. */
export const pageUrl = (path: string) =>
  `${SITE_URL}${path === '/' ? '' : path}`;

/* ─────────────────────── shared base entities ─────────────────────── */

const localBusinessNode = () => ({
  '@type': 'LocalBusiness',
  '@id': entityId('localbusiness'),
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/icon.png`,
  image: `${SITE_URL}/icon.png`,
  telephone: '+91-98765-43210',
  email: 'info@aqentiss.com',
  priceRange: '$$$',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Surat, Gujarat',
    addressLocality: 'Surat',
    addressRegion: 'Gujarat',
    postalCode: '395007',
    addressCountry: 'IN',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 21.1959,
    longitude: 72.7933,
  },
  areaServed: [
    { '@type': 'Country', name: 'India' },
    { '@type': 'Country', name: 'United States' },
  ],
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '09:00',
      closes: '18:00',
    },
  ],
  sameAs: [
    'https://www.linkedin.com/company/aqentiss',
    'https://www.facebook.com/aqentiss',
    'https://twitter.com/aqentiss',
  ],
});

const webSiteNode = () => ({
  '@type': 'WebSite',
  '@id': entityId('website'),
  url: SITE_URL,
  name: SITE_NAME,
  description: 'Enterprise AI & Custom Software Development Company',
  inLanguage: 'en-US',
  publisher: { '@id': entityId('localbusiness') },
});

/* ─────────────────────── HOME PAGE ─────────────────────── */

export interface SchemaFaqItem {
  question: string;
  answer: string;
}

/**
 * Home page @graph: WebSite + LocalBusiness + WebPage + (optional) FAQPage.
 * Pass faqs only when the Home page FAQ section is enabled and has items.
 */
export function buildHomeSchema(faqs?: SchemaFaqItem[]) {
  const webPageNode = {
    '@type': 'WebPage',
    '@id': `${SITE_URL}/#webpage`,
    url: SITE_URL,
    name: `${SITE_NAME} - Enterprise AI & Custom Software Development`,
    description:
      'Enterprise IT Services & AI agency providing custom software development, AI solutions, and digital transformation.',
    inLanguage: 'en-US',
    isPartOf: { '@id': entityId('website') },
    about: { '@id': entityId('localbusiness') },
  };

  const graph: unknown[] = [webSiteNode(), localBusinessNode(), webPageNode];

  if (faqs && faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${SITE_URL}/#faq`,
      isPartOf: { '@id': `${SITE_URL}/#webpage` },
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

/* ─────────────────────── SERVICE / INDUSTRY PAGE ─────────────────────── */

export interface ServiceSchemaOptions {
  name: string;
  description: string;
  path: string;
  breadcrumbTrail: { name: string; path: string }[];
  faqs?: SchemaFaqItem[];
  image?: string;
}

/**
 * Service / Industry page @graph: BreadcrumbList + WebPage + Service + (optional) FAQPage.
 * Breadcrumbs always prepend Home.
 */
export function buildServiceSchema(opts: ServiceSchemaOptions) {
  const url = pageUrl(opts.path);
  const allCrumbs = [{ name: 'Home', path: '' }, ...opts.breadcrumbTrail];
  const breadcrumbId = `${url}#breadcrumb`;
  const webPageId = `${url}#webpage`;

  const breadcrumbNode = {
    '@type': 'BreadcrumbList',
    '@id': breadcrumbId,
    itemListElement: allCrumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: pageUrl(c.path),
    })),
  };

  const webPageNode = {
    '@type': 'WebPage',
    '@id': webPageId,
    url,
    name: opts.name,
    description: opts.description,
    inLanguage: 'en-US',
    isPartOf: { '@id': entityId('website') },
    breadcrumb: { '@id': breadcrumbId },
    ...(opts.image ? { image: opts.image } : {}),
  };

  const serviceNode = {
    '@type': 'Service',
    '@id': `${url}#service`,
    name: opts.name,
    description: opts.description,
    provider: { '@id': entityId('localbusiness') },
    serviceType: opts.name,
    areaServed: [
      { '@type': 'Country', name: 'India' },
      { '@type': 'Country', name: 'United States' },
    ],
    url,
    ...(opts.image ? { image: opts.image } : {}),
  };

  const graph: unknown[] = [breadcrumbNode, webPageNode, serviceNode];

  if (opts.faqs && opts.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      isPartOf: { '@id': webPageId },
      mainEntity: opts.faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

/* ─────────────────────── BLOG DETAIL PAGE ─────────────────────── */

export interface BlogSchemaOptions {
  title: string;
  excerpt?: string;
  publishedAt?: string;
  updatedAt?: string;
  featuredImage?: string;
  path: string;
  author?: {
    name: string;
    url?: string;
    image?: string;
  };
  faqs?: SchemaFaqItem[];
}

/**
 * Blog post @graph: BreadcrumbList + BlogPosting + (optional) FAQPage.
 * Uses BlogPosting (subtype of Article) — most specific type for editorial
 * blog content per Google documentation.
 */
export function buildBlogSchema(opts: BlogSchemaOptions) {
  const url = pageUrl(opts.path);
  const breadcrumbId = `${url}#breadcrumb`;
  const articleId = `${url}#article`;

  const breadcrumbNode = {
    '@type': 'BreadcrumbList',
    '@id': breadcrumbId,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Blogs', item: pageUrl('/blogs') },
      { '@type': 'ListItem', position: 3, name: opts.title, item: url },
    ],
  };

  const publisher = {
    '@type': 'Organization',
    '@id': entityId('localbusiness'),
    name: SITE_NAME,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/icon.png`,
    },
  };

  const author = opts.author
    ? {
        '@type': 'Person',
        name: opts.author.name,
        ...(opts.author.url ? { url: opts.author.url } : {}),
        ...(opts.author.image ? { image: opts.author.image } : {}),
      }
    : publisher;

  const articleNode: Record<string, unknown> = {
    '@type': 'BlogPosting',
    '@id': articleId,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    headline: opts.title,
    description: opts.excerpt || '',
    url,
    inLanguage: 'en-US',
    author,
    publisher,
    isPartOf: { '@id': entityId('website') },
  };

  if (opts.featuredImage) {
    articleNode.image = { '@type': 'ImageObject', url: opts.featuredImage };
  }
  if (opts.publishedAt) articleNode.datePublished = opts.publishedAt;
  if (opts.updatedAt) articleNode.dateModified = opts.updatedAt;

  const graph: unknown[] = [breadcrumbNode, articleNode];

  if (opts.faqs && opts.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      isPartOf: { '@id': articleId },
      mainEntity: opts.faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

/* ─────────────────────── variable interpolation & multi-schema engine ─────────────────────── */

export type MarkupContext = {
  pageTitle: string;
  pageDescription: string;
  pageUrl: string;
  siteName: string;
  siteUrl: string;
  primaryImage: string;
  keywords: string;
  authorName: string;
  authorUrl: string;
  datePublished: string;
  dateModified: string;
  locale: string;
  businessName: string;
  businessDescription: string;
  logoUrl: string;
  businessAddress: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  businessPhone: string;
  businessEmail: string;
  questionName: string;
  questionAnswer: string;
  /** Every real on-page FAQ; lets a single Question template expand into one entry per FAQ. */
  faqs?: SchemaFaqItem[];
};

export type ResolveMarkupContextOptions = {
  path: string;
  seo?: {
    title?: string;
    description?: string;
    canonicalUrl?: string;
    keywords?: string[];
    openGraph?: { image?: string };
    twitterCard?: { image?: string };
  } | null;
  post?: {
    title?: string;
    excerpt?: string;
    content?: string;
    featuredImage?: string;
    author?: { name?: string; website?: string; url?: string; image?: string; bio?: string };
    publishedAt?: string;
    updatedAt?: string;
    createdAt?: string;
    faqs?: { question: string; answer: string }[];
  } | null;
  extra?: Partial<MarkupContext>;
};

/**
 * Builds the comprehensive variable context map for token replacement.
 */
export function resolveMarkupContext(opts: ResolveMarkupContextOptions): MarkupContext {
  const pUrl = opts.seo?.canonicalUrl || pageUrl(opts.path);
  const pTitle = opts.seo?.title || opts.post?.title || SITE_NAME;
  const pDesc = opts.seo?.description || opts.post?.excerpt || '';
  const pImage = opts.seo?.openGraph?.image || opts.seo?.twitterCard?.image || opts.post?.featuredImage || `${SITE_URL}/icon.png`;
  const pKeywords = Array.isArray(opts.seo?.keywords) ? opts.seo.keywords.join(', ') : '';
  const pAuthor = opts.post?.author?.name || SITE_NAME;
  const pAuthorUrl = opts.post?.author?.url || opts.post?.author?.website || `${SITE_URL}/#author`;
  const pPub = opts.post?.publishedAt || opts.post?.createdAt || new Date().toISOString();
  const pMod = opts.post?.updatedAt || opts.post?.publishedAt || pPub;
  const defaultLogo = `${SITE_URL}/icon.png`;
  const firstFaq = Array.isArray(opts.post?.faqs) && opts.post.faqs.length > 0 ? opts.post.faqs[0] : null;

  return {
    pageTitle: pTitle,
    pageDescription: pDesc,
    pageUrl: pUrl,
    siteName: SITE_NAME,
    siteUrl: SITE_URL,
    primaryImage: pImage.startsWith('http') ? pImage : `${SITE_URL}${pImage.startsWith('/') ? '' : '/'}${pImage}`,
    keywords: pKeywords,
    authorName: pAuthor,
    authorUrl: pAuthorUrl,
    datePublished: pPub,
    dateModified: pMod,
    locale: 'en-US',
    businessName: SITE_NAME,
    businessDescription: 'Leading web design, software development, and AI solutions agency.',
    logoUrl: defaultLogo,
    businessAddress: 'Surat, Gujarat',
    city: 'Surat',
    state: 'Gujarat',
    postalCode: '395007',
    country: 'IN',
    businessPhone: '+91-83201-18036',
    businessEmail: 'info@aqentiss.com',
    // Only real, on-page FAQ content — never invented placeholder Q&A.
    questionName: firstFaq?.question || '',
    questionAnswer: firstFaq?.answer || '',
    faqs: Array.isArray(opts.post?.faqs) ? opts.post.faqs : [],
    ...opts.extra,
  };
}


type SchemaNode = Record<string, unknown>;

const isNode = (v: unknown): v is SchemaNode => !!v && typeof v === 'object' && !Array.isArray(v);

/** Any {{Question name}} / {{Question acceptedAnswer}} style token (all aliases). */
const QUESTION_TOKEN = /\{\{\s*question[\s._]?(name|answer|acceptedAnswer|accepted_answer)\s*\}\}/i;

/** Replaces every {{token}} (and alias) in a JSON text with its JSON-safe value. */
function replaceTokens(jsonText: string, context: MarkupContext): string {
  const { faqs: _faqs, ...scalars } = context;
  // Token aliases for client-friendly matching (dot notation, space separated, and camelCase)
  const tokenMap: Record<string, string> = {
    ...Object.fromEntries(Object.entries(scalars).map(([k, v]) => [k, String(v ?? '')])),
    'author.url': context.authorUrl,
    author_url: context.authorUrl,
    'Question name': context.questionName,
    'Question.name': context.questionName,
    question_name: context.questionName,
    'Question acceptedAnswer': context.questionAnswer,
    'Question.acceptedAnswer': context.questionAnswer,
    questionAcceptedAnswer: context.questionAnswer,
    question_accepted_answer: context.questionAnswer,
    Country: context.country,
    City: context.city,
    State: context.state,
    'Business name': context.businessName,
    'Business.name': context.businessName,
    business_name: context.businessName,
    'Business Description': context.businessDescription,
    'Business.description': context.businessDescription,
    business_description: context.businessDescription,
    'Logo URL': context.logoUrl,
    'logo.url': context.logoUrl,
    logo_url: context.logoUrl,
  };

  let text = jsonText;
  for (const [key, val] of Object.entries(tokenMap)) {
    const jsonEscaped = JSON.stringify(val).slice(1, -1);
    const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // "{{key}}" -> "value" (whole JSON string), then {{key}} embedded inside a longer string
    text = text.replace(new RegExp(`"\\{\\{\\s*${escapedKey}\\s*\\}\\}"`, 'gi'), () => JSON.stringify(val));
    text = text.replace(new RegExp(`\\{\\{\\s*${escapedKey}\\s*\\}\\}`, 'gi'), () => jsonEscaped);
  }
  return text;
}

/**
 * A Question template (an object using {{Question …}} tokens) describes ONE FAQ. Expand it into one
 * entry per real FAQ so every question shows in the schema, not the first one repeated. With no FAQs
 * the entry is removed (Google rejects empty questions).
 */
function expandQuestionTemplates(node: unknown, context: MarkupContext): unknown {
  const faqs = context.faqs ?? [];
  const usesTokens = (v: unknown) => QUESTION_TOKEN.test(JSON.stringify(v));
  const instantiate = (tpl: SchemaNode) =>
    faqs.map(
      (f) =>
        JSON.parse(
          replaceTokens(JSON.stringify(tpl), { ...context, questionName: f.question, questionAnswer: f.answer })
        ) as SchemaNode
    );

  if (Array.isArray(node)) {
    return node.flatMap((item) =>
      isNode(item) && usesTokens(item) ? instantiate(item) : [expandQuestionTemplates(item, context)]
    );
  }
  if (isNode(node)) {
    const out: SchemaNode = {};
    for (const [k, v] of Object.entries(node)) {
      if (isNode(v) && usesTokens(v)) {
        const items = instantiate(v);
        if (items.length === 1) out[k] = items[0];
        else if (items.length > 1) out[k] = items;
      } else {
        out[k] = expandQuestionTemplates(v, context);
      }
    }
    return out;
  }
  return node;
}

/**
 * Replaces {{variableName}} tokens in a template string and parses to an object / array.
 * Safe against injection: string values are properly escaped if inside JSON string literals.
 * Supports dot-notation, spaced names, and camelCase aliases. A Question template is expanded
 * to one entry per on-page FAQ.
 */
export function interpolateMarkup(
  jsonTemplate: string,
  context: MarkupContext
): Record<string, unknown> | Record<string, unknown>[] | null {
  if (!jsonTemplate || !jsonTemplate.trim()) return null;

  let text = jsonTemplate.trim();
  // Strip script tags if present
  text = text.replace(/^<script[^>]*>/i, '').replace(/<\/script\s*>$/i, '').trim();

  try {
    if (QUESTION_TOKEN.test(text)) {
      // Tokens sit inside JSON strings, so the raw template still parses
      text = JSON.stringify(expandQuestionTemplates(JSON.parse(text), context));
    }
    const parsed = JSON.parse(replaceTokens(text, context));
    return parsed && typeof parsed === 'object' ? (parsed as SchemaNode | SchemaNode[]) : null;
  } catch (err) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn('[interpolateMarkup] JSON parse error after token substitution:', err);
    }
    return null;
  }
}

/* ─────────────────────── graph merge ─────────────────────── */

const typesOf = (n: SchemaNode): string[] => {
  const t = n['@type'];
  return typeof t === 'string' ? [t] : Array.isArray(t) ? t.filter((x): x is string => typeof x === 'string') : [];
};

const ARTICLE_TYPES = ['BlogPosting', 'Article', 'NewsArticle', 'TechArticle', 'Blog'];

/** One-per-page entity families. Two nodes of the same family describe the same entity and are merged. */
function familyOf(n: SchemaNode): string | null {
  const t = typesOf(n);
  if (t.some((x) => ARTICLE_TYPES.includes(x))) return 'article';
  if (t.includes('FAQPage')) return 'faq';
  if (t.includes('BreadcrumbList')) return 'breadcrumb';
  if (t.includes('WebSite')) return 'website';
  if (t.includes('Service')) return 'service';
  if (t.includes('WebPage')) return 'webpage';
  return null;
}

const isEmptyValue = (v: unknown) =>
  v === null ||
  v === undefined ||
  (typeof v === 'string' && v.trim() === '') ||
  (Array.isArray(v) && v.length === 0) ||
  (isNode(v) && Object.keys(v).length === 0);

/** Recursively drops empty values so blank tokens never emit invalid properties. */
function prune(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(prune).filter((x) => !isEmptyValue(x));
  if (isNode(v)) {
    const out: SchemaNode = {};
    for (const [k, val] of Object.entries(v)) {
      const cleaned = prune(val);
      if (!isEmptyValue(cleaned)) out[k] = cleaned;
    }
    return out;
  }
  return v;
}

/** An @type must be a short identifier; answer text that leaked into @type is moved to `text`. */
const isValidTypeName = (t: unknown) => typeof t === 'string' && /^[A-Za-z][A-Za-z0-9]*$/.test(t) && t.length <= 60;

function sanitizeFaq(node: SchemaNode): SchemaNode | null {
  const raw = node.mainEntity;
  const entities = (Array.isArray(raw) ? raw : raw ? [raw] : []).filter(isNode);

  const questions = entities
    .map((q) => {
      let answer = q.acceptedAnswer;
      if (typeof answer === 'string') answer = { '@type': 'Answer', text: answer };
      if (isNode(answer) && !isValidTypeName(answer['@type'])) {
        const leaked = typeof answer['@type'] === 'string' ? answer['@type'] : '';
        // The leaked value is the real (token-filled) answer; any sibling `text` is template placeholder copy.
        answer = { ...answer, '@type': 'Answer', text: leaked || answer.text };
      }
      return { ...q, '@type': 'Question', acceptedAnswer: answer } as SchemaNode;
    })
    .filter((q) => typeof q.name === 'string' && q.name.trim() && isNode(q.acceptedAnswer) && q.acceptedAnswer.text);

  return questions.length > 0 ? { ...node, mainEntity: questions } : null;
}

/**
 * Merges a hardcoded builder's @graph with dynamically resolved admin markups into one @graph.
 *  - Same-family nodes (BlogPosting/Article/Blog, FAQPage, BreadcrumbList, WebPage …) are merged into
 *    the single builder node so a page never carries two competing Articles or FAQPages.
 *  - Nodes of DIFFERENT types are never merged, even if they share an @id (the @id is made unique).
 *  - Empty values are pruned and FAQPages without valid questions are dropped.
 */
export function mergeSchemaGraph({
  builderGraph,
  resolvedMarkups,
}: {
  builderGraph?: Record<string, unknown> | null;
  resolvedMarkups: (Record<string, unknown> | Record<string, unknown>[])[];
}): Record<string, unknown> {
  const merged: SchemaNode[] = [];
  const stripContext = (n: SchemaNode): SchemaNode => {
    const { '@context': _ctx, ...rest } = n;
    return rest;
  };
  const flatten = (m: unknown): SchemaNode[] => {
    if (Array.isArray(m)) return m.flatMap(flatten);
    if (isNode(m)) return Array.isArray(m['@graph']) ? flatten(m['@graph']) : [stripContext(m)];
    return [];
  };

  if (builderGraph) merged.push(...flatten(builderGraph));

  for (const node of resolvedMarkups.flatMap(flatten)) {
    const family = familyOf(node);
    const id = typeof node['@id'] === 'string' ? node['@id'] : null;
    const sameFamily = family ? merged.findIndex((n) => familyOf(n) === family) : -1;
    const sameId = id ? merged.findIndex((n) => n['@id'] === id) : -1;

    if (sameFamily !== -1) {
      const base = merged[sameFamily];
      // Keep the builder's identity (@id/@type) so internal references still resolve; admin fields win.
      const { '@id': _id, '@type': _type, ...fields } = node;
      merged[sameFamily] = family === 'faq' ? { ...base, ...fields } : { ...base, ...(prune(fields) as SchemaNode) };
    } else if (sameId !== -1) {
      // Same @id but a different entity: never fuse them — give the newcomer its own id.
      const suffix = (typesOf(node)[0] || 'node').toLowerCase();
      merged.push({ ...node, '@id': `${id}-${suffix}` });
    } else {
      merged.push(node);
    }
  }

  const graph = merged
    .map((n) => prune(n) as SchemaNode)
    .map((n) => (familyOf(n) === 'faq' ? sanitizeFaq(n) : n))
    .filter((n): n is SchemaNode => !!n);

  return { '@context': 'https://schema.org', '@graph': graph };
}
