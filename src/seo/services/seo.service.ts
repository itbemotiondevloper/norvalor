import {
  collection,
  getDocs,
  getDoc,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  type DocumentData,
} from 'firebase/firestore';
import { clearSessionCache, SESSION_CACHE_KEYS } from '@/lib/sessionCache';
import { auth, db } from '@/lib/firebase/config';
import { isSeoPageType, normalizeSeo, type SeoForm, type SeoPageType, type SeoRobotsIndex, type SeoRobotsTarget } from '@/lib/seo';
import { stripUndefined } from '@/lib/stripUndefined';

export type RedirectRule = {
  id: string;
  sourceUrl: string;
  destinationUrl: string;
  type: 301 | 302;
  status: 'active' | 'inactive';
  notes?: string;
  hits?: number;
  createdAt?: string;
  updatedAt?: string;
};

export type { SeoForm };

export { isSeoPageType, type SeoPageType };

/** One row of the SEO pages list, whichever collection it comes from. */
export type SeoEntry = {
  _id: string;
  id: string;
  pageType: SeoPageType;
  name: string;
  url: string;
  slug: string;
  status: string;
  seo: SeoForm | null;
  updatedAt: string;
};

const DEFAULT_WEBSITE_PAGES: Array<{ id: string; name: string; url: string; pageType: 'Page'; slug: string }> = [
  { id: 'home', name: 'Home Page', url: '/', pageType: 'Page', slug: '' },
  { id: 'blogs-main', name: 'Blogs & Insights', url: '/blogs', pageType: 'Page', slug: 'blogs' },
  { id: 'case-studies', name: 'Case Studies', url: '/case-studies', pageType: 'Page', slug: 'case-studies' },
  { id: 'contact', name: 'Contact Us', url: '/contact', pageType: 'Page', slug: 'contact' },
  { id: 'testimonials', name: 'Testimonials', url: '/testimonials', pageType: 'Page', slug: 'testimonials' },
  { id: 'careers', name: 'Careers', url: '/careers', pageType: 'Page', slug: 'careers' },
  { id: 'privacy', name: 'Privacy Policy', url: '/privacy', pageType: 'Page', slug: 'privacy' },
  { id: 'terms', name: 'Terms of Service', url: '/terms', pageType: 'Page', slug: 'terms' },
];

/** The 5 sitemaps the site publishes: a top-level index plus one urlset per content category. */
export type SitemapKind = 'index' | 'pages' | 'posts' | 'case-studies' | 'categories';

export const SITEMAP_DOC_IDS: Record<SitemapKind, string> = {
  index: 'sitemapIndex',
  pages: 'sitemapPages',
  posts: 'sitemapPosts',
  'case-studies': 'sitemapCaseStudies',
  categories: 'sitemapCategories',
};

export const SITEMAP_FILENAMES: Record<Exclude<SitemapKind, 'index'>, string> = {
  pages: 'pages-sitemap.xml',
  posts: 'posts-sitemap.xml',
  'case-studies': 'case-studies-sitemap.xml',
  categories: 'categories-sitemap.xml',
};

export const EMPTY_URLSET = '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>';
export const EMPTY_SITEMAP_INDEX = '<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></sitemapindex>';

type FirestoreData = DocumentData;

const toIso = (value: unknown): string => {
  if (typeof value === 'string' && value) return value;
  if (value && typeof (value as { toDate?: unknown }).toDate === 'function') return (value as { toDate: () => Date }).toDate().toISOString();
  return new Date().toISOString();
};

/** A saved record only counts as "has SEO" once it carries content or a custom indexing directive. */
const toSeoOrNull = (raw: unknown): SeoForm | null => {
  if (!raw) return null;
  const seo = normalizeSeo(raw);
  return seo.title || seo.description || seo.openGraph.title || seo.schemaData || seo.robotsIndex === 'noindex' ? seo : null;
};

const mapStaticPage = (def: (typeof DEFAULT_WEBSITE_PAGES)[number], existing?: FirestoreData): SeoEntry => ({
  _id: def.id,
  id: def.id,
  pageType: 'Page',
  name: existing?.name || def.name,
  url: existing?.url || def.url,
  slug: def.slug,
  status: 'Published',
  seo: toSeoOrNull(existing?.seo),
  updatedAt: toIso(existing?.updatedAt),
});

const mapCustomPage = (id: string, data: FirestoreData): SeoEntry => ({
  _id: id,
  id,
  pageType: 'Page',
  name: data.name || 'Custom Page',
  url: data.url || '',
  slug: data.slug || '',
  status: data.status || 'Published',
  seo: toSeoOrNull(data.seo),
  updatedAt: toIso(data.updatedAt),
});

const mapSolution = (id: string, data: FirestoreData, seoDoc?: FirestoreData): SeoEntry => ({
  _id: id,
  id,
  pageType: 'Solution',
  name: data.title || data.name || 'Service',
  url: `/services/${data.slug}`,
  slug: data.slug || '',
  status: 'Published',
  seo: toSeoOrNull(seoDoc?.seo),
  updatedAt: toIso(data.updatedAt),
});

const mapSitePage = (id: string, data: FirestoreData): SeoEntry => ({
  _id: id,
  id,
  pageType: 'SitePage',
  name: data.title || 'Site Page',
  url: `/${data.slug}`,
  slug: data.slug || '',
  status: data.status || 'Draft',
  seo: toSeoOrNull(data.seo),
  updatedAt: toIso(data.updatedAt),
});

const mapPost = (id: string, data: FirestoreData): SeoEntry => ({
  _id: id,
  id,
  pageType: 'Post',
  name: data.title || 'Blog Post',
  url: `/${data.slug}`,
  slug: data.slug || '',
  status: data.status || 'Draft',
  seo: toSeoOrNull(data.seo),
  updatedAt: toIso(data.updatedAt),
});

export type SchemaTemplate = {
  id: string;
  name: string;
  description?: string;
  jsonTemplate: string;
  applicableTo?: string[];
  createdAt?: string;
  updatedAt?: string;
};

const seoBlock = (seo: SeoForm) => ({
  keywords: seo.keywords,
  canonicalUrl: seo.canonicalUrl,
  robotsTarget: seo.robotsTarget || 'all',
  robotsNoArchive: Boolean(seo.robotsNoArchive),
  robotsNoSnippet: Boolean(seo.robotsNoSnippet),
  robotsNoImageIndex: Boolean(seo.robotsNoImageIndex),
  ogSiteName: seo.ogSiteName || '',
  ogType: seo.ogType || 'website',
  openGraph: seo.openGraph,
  twitterCard: seo.twitterCard,
  schemaType: seo.schemaType,
  schemaData: seo.schemaData,
  markups: seo.markups || [],
  customHeadScripts: seo.customHeadScripts || '',
  customBodyScripts: seo.customBodyScripts || '',
  customTags: seo.customTags || [],
});

export const seoService = {
  // Aggregate all SEO entries from /seo, /solutions, /sitePages and /posts
  async getSeoEntries(): Promise<SeoEntry[]> {
    let seoList: FirestoreData[] = [];
    try {
      const seoSnap = await getDocs(collection(db, 'seo'));
      seoList = seoSnap.docs.map(d => ({ _id: d.id, ...d.data() }));
    } catch (err) {
      console.warn('Could not fetch /seo collection, using defaults:', err);
    }

    // Static website pages, merging saved SEO records with defaults
    const staticPages = DEFAULT_WEBSITE_PAGES.map(def =>
      mapStaticPage(def, seoList.find(s => s._id === def.id || s.url === def.url))
    );

    // Additional custom static pages saved in /seo that are not defaults
    const additionalPages = seoList
      .filter(s => s.pageType === 'Page' && !DEFAULT_WEBSITE_PAGES.some(def => def.id === s._id || def.url === s.url))
      .map(s => mapCustomPage(s._id, s));

    // Solutions (legacy) and database-driven site pages
    let solList: SeoEntry[] = [];
    try {
      const solSnap = await getDocs(collection(db, 'solutions'));
      const solutions = solSnap.docs.map(d => mapSolution(d.id, d.data(), seoList.find(s => s._id === d.id)));
      const spSnap = await getDocs(collection(db, 'sitePages'));
      const sitePages = spSnap.docs.map(d => mapSitePage(d.id, d.data()));
      solList = [...solutions, ...sitePages];
    } catch (err) {
      console.warn('Could not fetch /solutions or /sitePages collection:', err);
    }

    // Blogs from /posts
    let postsList: SeoEntry[] = [];
    try {
      const postsSnap = await getDocs(collection(db, 'posts'));
      postsList = postsSnap.docs.map(d => mapPost(d.id, d.data()));
    } catch (err) {
      console.warn('Could not fetch /posts collection:', err);
    }

    return [...staticPages, ...additionalPages, ...solList, ...postsList];
  },

  // One entry for the SEO editor (targeted reads, not the whole aggregate)
  async getSeoEntry(pageType: SeoPageType, pageId: string): Promise<SeoEntry | null> {
    if (pageType === 'Post' || pageType === 'SitePage') {
      const snap = await getDoc(doc(db, pageType === 'Post' ? 'posts' : 'sitePages', pageId));
      if (!snap.exists()) return null;
      return pageType === 'Post' ? mapPost(snap.id, snap.data()) : mapSitePage(snap.id, snap.data());
    }

    const seoSnap = await getDoc(doc(db, 'seo', pageId));
    const seoDoc: FirestoreData | undefined = seoSnap.exists() ? { _id: seoSnap.id, ...seoSnap.data() } : undefined;

    if (pageType === 'Solution') {
      const solSnap = await getDoc(doc(db, 'solutions', pageId));
      return solSnap.exists() ? mapSolution(solSnap.id, solSnap.data(), seoDoc) : null;
    }

    const def = DEFAULT_WEBSITE_PAGES.find(p => p.id === pageId);
    if (def) return mapStaticPage(def, seoDoc);
    return seoDoc && seoDoc.pageType === 'Page' ? mapCustomPage(pageId, seoDoc) : null;
  },

  // Save/Update SEO entries
  async saveSeo(payload: SeoForm & { pageId: string; pageType: SeoPageType; name?: string; url?: string }) {
    const { pageId, pageType, name, url, ...seoForm } = payload;

    if (pageType === 'Post') {
      const docRef = doc(db, 'posts', pageId);
      const existing = (await getDoc(docRef)).data()?.seo ?? {};

      // Posts keep their own metaTitle/metaDescription (used by the blog form) alongside the shared fields.
      return updateDoc(docRef, stripUndefined({
        seo: {
          ...existing,
          metaTitle: seoForm.title,
          metaDescription: seoForm.description,
          title: seoForm.title,
          description: seoForm.description,
          robotsIndex: seoForm.robotsIndex,
          robotsFollow: seoForm.robotsFollow,
          ...seoBlock(seoForm),
        },
        updatedAt: new Date().toISOString(),
      }));
    }

    if (pageType === 'SitePage') {
      const docRef = doc(db, 'sitePages', pageId);
      const existing = (await getDoc(docRef)).data()?.seo ?? {};

      // Site pages store robots as booleans and the share image as `ogImage`.
      return updateDoc(docRef, stripUndefined({
        seo: {
          ...existing,
          metaTitle: seoForm.title,
          metaDescription: seoForm.description,
          robotsIndex: seoForm.robotsIndex === 'index',
          robotsFollow: seoForm.robotsFollow === 'follow',
          ...seoBlock(seoForm),
          // `ogImage` is the single source of truth for the share image (the site page form edits it too)
          ogImage: seoForm.openGraph.image,
          openGraph: { title: seoForm.openGraph.title, description: seoForm.openGraph.description },
        },
        updatedAt: serverTimestamp(),
      }));
    }

    const docRef = doc(db, 'seo', pageId);
    const existing = (await getDoc(docRef)).data() ?? {};
    return setDoc(docRef, stripUndefined({
      pageType,
      name: name || existing.name || (pageType === 'Solution' ? 'Solution' : 'Page'),
      url: url || existing.url || '',
      seo: seoForm,
      updatedAt: new Date().toISOString(),
    }), { merge: true });
  },

  /**
   * Quick 1-click toggle for Index / No Index directly from the Pages List table,
   * supporting bot crawler target options ('all' | 'googlebot' | 'googlebot-news' | 'bingbot').
   */
  async toggleIndexStatus(
    pageId: string,
    pageType: SeoPageType,
    newIndex: SeoRobotsIndex,
    newTarget?: SeoRobotsTarget,
    url?: string
  ): Promise<void> {
    if (pageType === 'Post') {
      const docRef = doc(db, 'posts', pageId);
      const updates: Record<string, unknown> = {
        'seo.robotsIndex': newIndex,
        updatedAt: new Date().toISOString(),
      };
      if (newTarget) updates['seo.robotsTarget'] = newTarget;
      await updateDoc(docRef, updates);
      if (url) void this.revalidateLive(url);
      return;
    }

    if (pageType === 'SitePage') {
      const docRef = doc(db, 'sitePages', pageId);
      const updates: Record<string, unknown> = {
        'seo.robotsIndex': newIndex === 'index',
        updatedAt: serverTimestamp(),
      };
      if (newTarget) updates['seo.robotsTarget'] = newTarget;
      await updateDoc(docRef, updates);
      if (url) void this.revalidateLive(url);
      return;
    }

    const docRef = doc(db, 'seo', pageId);
    const existing = (await getDoc(docRef)).data() ?? {};
    const updatedSeo = {
      ...(existing.seo || {}),
      robotsIndex: newIndex,
      ...(newTarget ? { robotsTarget: newTarget } : {}),
    };
    await setDoc(docRef, {
      pageType,
      ...existing,
      seo: updatedSeo,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
    if (url) void this.revalidateLive(url);
  },

  /** Best-effort: clears the cached public page so saved SEO/schema is live now, not after the ISR window. */
  async revalidateLive(path?: string): Promise<void> {
    clearSessionCache(SESSION_CACHE_KEYS.menuPages, SESSION_CACHE_KEYS.settings, SESSION_CACHE_KEYS.announcement);
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) return;
      await fetch('/api/admin/revalidate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ path }),
      });
    } catch (err) {
      console.warn('Could not refresh the live page cache:', err);
    }
  },

  // Helper for Next.js generateMetadata (key = doc id or url)
  async fetchPageMetadata(pageIdOrUrl: string): Promise<SeoForm | null> {
    try {
      // First try by ID
      const snap = await getDoc(doc(db, 'seo', pageIdOrUrl));
      if (snap.exists() && snap.data().seo) {
        return normalizeSeo(snap.data().seo);
      }

      // If not found, try by URL
      const querySnap = await getDocs(query(collection(db, 'seo'), where('url', '==', pageIdOrUrl)));
      if (!querySnap.empty && querySnap.docs[0].data().seo) {
        return normalizeSeo(querySnap.docs[0].data().seo);
      }
    } catch (error) {
      console.warn(`Could not fetch metadata for ${pageIdOrUrl}:`, error);
    }
    return null;
  },

  // Analytics calculator
  calculateAnalytics(pages: any[]) {
    if (pages.length === 0) return { score: 100, missingTitle: 0, missingDesc: 0, noIndex: 0 };

    let totalScore = 0;
    let missingTitle = 0;
    let missingDesc = 0;
    let noIndex = 0;

    pages.forEach(p => {
      const seo = p.seo;
      if (!seo) {
        missingTitle++;
        missingDesc++;
        return;
      }

      let score = 0;
      if (seo.title) score += 40;
      else missingTitle++;

      if (seo.description) score += 35;
      else missingDesc++;

      if (seo.keywords && seo.keywords.length > 0) score += 15;
      if (seo.openGraph?.title || seo.openGraph?.description) score += 10;

      totalScore += score;
      if (seo.robotsIndex === 'noindex') noIndex++;
    });

    return {
      score: Math.round(totalScore / pages.length),
      missingTitle,
      missingDesc,
      noIndex
    };
  },

  // Robots logic
  async getRobots() {
    const docRef = doc(db, 'seoConfig', 'robots');
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data().content || '';
    }
    return "User-agent: *\nAllow: /\nSitemap: https://aqentiss.com/sitemap.xml";
  },

  async saveRobots(content: string) {
    const docRef = doc(db, 'seoConfig', 'robots');
    return setDoc(docRef, {
      content,
      updatedAt: serverTimestamp()
    });
  },

  // LLM.txt logic
  async getLlmTxt() {
    const docRef = doc(db, 'seoConfig', 'llmTxt');
    const snap = await getDoc(docRef);
    if (snap.exists() && snap.data().content) {
      return snap.data().content;
    }
    return `# Aqentiss - LLM Information File

# Overview
Aqentiss is a premier IT Services & Software Development company specializing in Mobile App Development, Web Application Development, ERP Systems, Database Management, and Custom Software Solutions.

## Core Capabilities
- Mobile App Development (iOS, Android, React Native, Flutter)
- Web Application & Portal Development
- Custom ERP & CRM Solutions
- Database Design & Management
- IT Consulting & Digital Transformation

## Key Pages & Resources
- Home: https://aqentiss.com/
- Blogs & Insights: https://aqentiss.com/blogs
- Case Studies: https://aqentiss.com/case-studies
- Contact: https://aqentiss.com/contact
`;
  },

  async saveLlmTxt(content: string) {
    const docRef = doc(db, 'seoConfig', 'llmTxt');
    return setDoc(docRef, {
      content,
      updatedAt: serverTimestamp()
    });
  },

  async generateDefaultLlmTxt() {
    // 1. Fetch published solutions
    const solRef = collection(db, 'solutions');
    const solSnap = await getDocs(solRef);
    const solutions = solSnap.docs.map(d => d.data());

    // 2. Fetch published posts
    const postsRef = collection(db, 'posts');
    const postsSnap = await getDocs(query(postsRef, where('status', '==', 'Published')));
    const posts = postsSnap.docs.map(d => d.data());

    // 3. Fetch published industries
    const indRef = collection(db, 'industries');
    const indSnap = await getDocs(indRef);
    const industries = indSnap.docs.map(d => d.data());

    const baseUrl = 'https://aqentiss.com';

    let markdown = `# Aqentiss - IT Services & Software Development

> Aqentiss is a premier IT Services & Software Development company.

## System Overview
- **Primary Domain**: ${baseUrl}
- **Tech Stack**: Next.js (App Router), React, TypeScript, Tailwind CSS, Firebase

## Key Services & Capabilities
`;

    solutions.forEach(s => {
      if (s.title && s.slug) {
        markdown += `- [${s.title}](${baseUrl}/services/${s.slug}): ${s.headline || s.description || 'Custom Engineered Digital Asset Solution'}\n`;
      }
    });

    if (industries.length > 0) {
      markdown += `\n## Industries We Serve\n`;
      industries.forEach(ind => {
        if (ind.title && ind.slug) {
          markdown += `- [${ind.title}](${baseUrl}/industries/${ind.slug})\n`;
        }
      });
    }

    if (posts.length > 0) {
      markdown += `\n## Recent Articles & Insights\n`;
      posts.forEach(p => {
        if (p.title && p.slug) {
          const prefix = p.contentType === 'case-study' ? '/case-studies' : '/blogs';
          markdown += `- [${p.title}](${baseUrl}${prefix}/${p.slug})\n`;
        }
      });
    }

    markdown += `\n## Key Site Pages\n`;
    markdown += `- [Home](${baseUrl}/)\n`;
    markdown += `- [Case Studies](${baseUrl}/case-studies)\n`;
    markdown += `- [Resources & Blog](${baseUrl}/blogs)\n`;
    markdown += `- [Contact Us](${baseUrl}/contact)\n`;

    await this.saveLlmTxt(markdown);
    return markdown;
  },

  // Sitemap Dynamic Info — aggregate counters plus a per-sitemap breakdown for the admin screen
  async getSitemapInfo() {
    const docRef = doc(db, 'seoConfig', 'sitemapIndex');
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data();
      return {
        urlsCount: data.urlsCount || 0,
        lastGenerated: data.lastGenerated ? (data.lastGenerated.toDate ? data.lastGenerated.toDate().toISOString() : data.lastGenerated) : null,
        breakdown: data.breakdown || null,
      };
    }
    return null;
  },

  /** Serves one of the stored sitemap files; regenerates everything once if the stored set is missing or from the old single-file format. */
  async getSitemapXml(kind: SitemapKind = 'index') {
    const docRef = doc(db, 'seoConfig', 'sitemap');
    const read = async () => {
      const snap = await getDoc(doc(db, 'seoConfig', SITEMAP_DOC_IDS[kind]));
      const content = snap.exists() ? snap.data().content : null;

      return typeof content === 'string' && content ? content : null;
    };
    const stored = await read();
    if (stored) return stored;
    try {
      await this.generateSitemap();
      const fresh = await read();
      if (fresh) return fresh;
    } catch (e) {
      console.warn(`Could not read cached sitemap (${kind}), computing fresh instead:`, e);
    }
    try {
      const built = await this.buildSitemaps();
      return kind === 'index' ? built.indexXml : built[kind].xml;
    } catch (e) {
      console.warn(`Computing sitemap (${kind}) failed, returning fallback:`, e);
    }
    return kind === 'index' ? EMPTY_SITEMAP_INDEX : EMPTY_URLSET;
  },

  /**
   * Pure computation of all 5 sitemaps from live Firestore data — no writes, so it works for any
   * caller (public reads and the authenticated admin regenerate button alike).
   * Industry-standard shape — only <loc> + <lastmod> per URL, no deprecated priority/changefreq,
   * no self-referencing hreflang alternates (this is a single-locale site).
   */
  async buildSitemaps(): Promise<{
    pages: { xml: string; count: number };
    posts: { xml: string; count: number };
    'case-studies': { xml: string; count: number };
    categories: { xml: string; count: number };
    indexXml: string;
    breakdown: Record<string, number>;
    urlsCount: number;
  }> {
    const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://aqentiss.com').replace(/\/$/, '');

    // 1. Custom /seo "Page" records (so admin-edited static pages carry their real lastmod)
    const seoSnap = await getDocs(collection(db, 'seo'));
    const seoDocs: (FirestoreData & { _id: string })[] = seoSnap.docs.map(d => ({ _id: d.id, ...(d.data() as FirestoreData) }));

    // 2. Published posts (blogs + case studies), split by contentType
    const postsSnap = await getDocs(query(collection(db, 'posts'), where('status', '==', 'Published')));
    const allPosts = postsSnap.docs.map(d => d.data());
    const blogPosts = allPosts.filter(p => (p.contentType || 'blog') !== 'case-study');
    const caseStudyPosts = allPosts.filter(p => p.contentType === 'case-study');

    // 3. Published service / industry pages created in Admin (sitePages)
    const spSnap = await getDocs(query(collection(db, 'sitePages'), where('status', '==', 'Published')));
    const sitePages = spSnap.docs.map(d => d.data());

    // 4. Blog categories — only ones with at least one published blog post (no thin/empty archive pages)
    const catSnap = await getDocs(collection(db, 'categories'));
    const categories: (FirestoreData & { _id: string })[] = catSnap.docs.map(d => ({ _id: d.id, ...(d.data() as FirestoreData) }));
    const usedCategoryIds = new Set(blogPosts.map(p => p.categoryId).filter(Boolean));
    const liveCategories = categories.filter(c => c.slug && usedCategoryIds.has(c._id));

    // 5. Build each urlset (de-duped per sitemap, XML-escaped)
    const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const toLastmod = (value: unknown) => toIso(value).slice(0, 10); // W3C date (YYYY-MM-DD) is the common, widely-supported form
    const buildUrlset = (items: { path: string; lastmod: string }[]) => {
      const seen = new Set<string>();
      let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
      let count = 0;
      for (const { path, lastmod } of items) {
        const loc = `${baseUrl}${path}`;
        if (seen.has(loc)) continue;
        seen.add(loc);
        count++;
        xml += `  <url>\n    <loc>${esc(loc)}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>\n`;
      }
      xml += '</urlset>';
      return { xml, count };
    };

    // Helper: checks if a page is marked noindex for all or googlebot
    const isExcludedByNoindex = (seo?: any) => {
      if (!seo) return false;
      const idx = seo.robotsIndex;
      const target = seo.robotsTarget || 'all';
      // Exclude if noindex targets all or googlebot
      return (idx === 'noindex' || idx === false) && (target === 'all' || target === 'googlebot');
    };

    // Pages sitemap: the fixed static pages + any custom /seo "Page" entries + published sitePages
    const staticPageItems = DEFAULT_WEBSITE_PAGES
      .map(def => {
        const found = seoDocs.find(s => s._id === def.id || s.url === def.url);
        return {
          path: def.url,
          lastmod: toLastmod(found?.updatedAt),
          excluded: isExcludedByNoindex(found?.seo),
        };
      })
      .filter(item => !item.excluded)
      .map(({ path, lastmod }) => ({ path, lastmod }));

    const customPageItems = seoDocs
      .filter(s => s.pageType === 'Page' && s.url && !isExcludedByNoindex(s.seo) && !DEFAULT_WEBSITE_PAGES.some(def => def.id === s._id || def.url === s.url))
      .map(s => ({ path: s.url as string, lastmod: toLastmod(s.updatedAt) }));

    const sitePageItems = sitePages
      .filter(sp => sp.slug && !isExcludedByNoindex(sp.seo))
      .map(sp => ({ path: `/${sp.slug}`, lastmod: toLastmod(sp.updatedAt) }));

    const pagesResult = buildUrlset([...staticPageItems, ...customPageItems, ...sitePageItems]);

    // Posts sitemap: published blog articles only (excluding noindex)
    const postsResult = buildUrlset(
      blogPosts
        .filter(p => p.slug && !isExcludedByNoindex(p.seo))
        .map(p => ({ path: `/${p.slug}`, lastmod: toLastmod(p.updatedAt || p.createdAt) }))
    );

    // Case studies sitemap: published case studies only (excluding noindex)
    const caseStudiesResult = buildUrlset(
      caseStudyPosts
        .filter(p => p.slug && !isExcludedByNoindex(p.seo))
        .map(p => ({ path: `/${p.slug}`, lastmod: toLastmod(p.updatedAt || p.createdAt) }))
    );

    // Categories sitemap: public blog-category archive pages
    const categoriesResult = buildUrlset(
      liveCategories.map(c => ({ path: `/blogs/category/${c.slug}`, lastmod: toLastmod(c.updatedAt) }))
    );

    // 6. Sitemap index — the one search engines are pointed at (robots.txt / GSC)
    const now = new Date().toISOString();
    const subSitemaps: { name: Exclude<SitemapKind, 'index'>; xml: string; count: number }[] = [
      { name: 'pages', xml: pagesResult.xml, count: pagesResult.count },
      { name: 'posts', xml: postsResult.xml, count: postsResult.count },
      { name: 'case-studies', xml: caseStudiesResult.xml, count: caseStudiesResult.count },
      { name: 'categories', xml: categoriesResult.xml, count: categoriesResult.count },
    ];
    let indexXml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
    for (const s of subSitemaps) {
      indexXml += `  <sitemap>\n    <loc>${esc(`${baseUrl}/${SITEMAP_FILENAMES[s.name]}`)}</loc>\n    <lastmod>${now.slice(0, 10)}</lastmod>\n  </sitemap>\n`;
    }
    indexXml += '</sitemapindex>';

    const breakdown = Object.fromEntries(subSitemaps.map(s => [s.name, s.count]));
    const urlsCount = subSitemaps.reduce((sum, s) => sum + s.count, 0);

    return {
      pages: pagesResult,
      posts: postsResult,
      'case-studies': caseStudiesResult,
      categories: categoriesResult,
      indexXml,
      breakdown,
      urlsCount,
    };
  },

  /**
   * Admin-only: builds all 5 sitemaps and persists each as its own Firestore doc (requires
   * `manage_seo`/`manage_blogs`, per `seoConfig` rules — call this only from an authenticated
   * admin session, e.g. the "Regenerate Sitemap" button).
   */
  async generateSitemap() {
    const built = await this.buildSitemaps();

    await Promise.all([
      setDoc(doc(db, 'seoConfig', SITEMAP_DOC_IDS.pages), { content: built.pages.xml, urlsCount: built.pages.count, lastGenerated: serverTimestamp() }),
      setDoc(doc(db, 'seoConfig', SITEMAP_DOC_IDS.posts), { content: built.posts.xml, urlsCount: built.posts.count, lastGenerated: serverTimestamp() }),
      setDoc(doc(db, 'seoConfig', SITEMAP_DOC_IDS['case-studies']), { content: built['case-studies'].xml, urlsCount: built['case-studies'].count, lastGenerated: serverTimestamp() }),
      setDoc(doc(db, 'seoConfig', SITEMAP_DOC_IDS.categories), { content: built.categories.xml, urlsCount: built.categories.count, lastGenerated: serverTimestamp() }),
      setDoc(doc(db, 'seoConfig', SITEMAP_DOC_IDS.index), { content: built.indexXml, urlsCount: built.urlsCount, breakdown: built.breakdown, lastGenerated: serverTimestamp() }),
    ]);

    return { urlsCount: built.urlsCount, lastGenerated: new Date().toISOString(), breakdown: built.breakdown };
  },

  // -------------------------------------------------------------
  // Redirect Rules (301 & 302 Management)
  // -------------------------------------------------------------
  async getRedirects(): Promise<RedirectRule[]> {
    try {
      const colRef = collection(db, 'redirects');
      const snap = await getDocs(colRef);
      const list = snap.docs.map(d => {
        const data = d.data();
        return {
          id: d.id,
          sourceUrl: data.sourceUrl || data.oldUrl || '',
          destinationUrl: data.destinationUrl || data.newUrl || '',
          type: data.type === 302 || data.type === '302' ? 302 : 301,
          status: data.status || (data.isEnabled === false ? 'inactive' : 'active'),
          notes: data.notes || '',
          hits: data.hits || 0,
          createdAt: data.createdAt || new Date().toISOString(),
          updatedAt: data.updatedAt || new Date().toISOString(),
        } as RedirectRule;
      });
      return list;
    } catch (err) {
      console.error('Failed to get redirects:', err);
      return [];
    }
  },

  async saveRedirect(rule: Partial<RedirectRule> & { sourceUrl: string; destinationUrl: string }) {
    const docId = rule.id || doc(collection(db, 'redirects')).id;
    const docRef = doc(db, 'redirects', docId);

    // Normalize source and destination URLs (ensure leading slash if relative)
    let src = rule.sourceUrl.trim();
    if (!src.startsWith('/') && !src.startsWith('http')) {
      src = '/' + src;
    }
    let dest = rule.destinationUrl.trim();
    if (!dest.startsWith('/') && !dest.startsWith('http')) {
      dest = '/' + dest;
    }

    const payload = {
      sourceUrl: src,
      destinationUrl: dest,
      type: rule.type || 301,
      status: rule.status || 'active',
      notes: rule.notes || '',
      hits: rule.hits || 0,
      updatedAt: new Date().toISOString(),
      createdAt: rule.createdAt || new Date().toISOString(),
    };

    await setDoc(docRef, payload, { merge: true });
    return { id: docId, ...payload };
  },

  async deleteRedirect(id: string) {
    const docRef = doc(db, 'redirects', id);
    await deleteDoc(docRef);
  },

  async toggleRedirectStatus(id: string, newStatus: 'active' | 'inactive') {
    const docRef = doc(db, 'redirects', id);
    await updateDoc(docRef, {
      status: newStatus,
      updatedAt: new Date().toISOString()
    });
  },

  /** Schema Templates Library (stored at `seoConfig/schemaTemplates`) */
  async getSchemaTemplates(): Promise<SchemaTemplate[]> {
    try {
      const snap = await getDoc(doc(db, 'seoConfig', 'schemaTemplates'));
      if (!snap.exists()) return [];
      const data = snap.data();
      if (!Array.isArray(data.templates)) return [];
      return data.templates as SchemaTemplate[];
    } catch (err) {
      console.warn('Could not fetch schema templates from seoConfig/schemaTemplates:', err);
      return [];
    }
  },

  async saveSchemaTemplates(templates: SchemaTemplate[]): Promise<void> {
    const docRef = doc(db, 'seoConfig', 'schemaTemplates');
    const cleaned = templates.map((t) =>
      stripUndefined({
        id: t.id,
        name: t.name,
        description: t.description || '',
        jsonTemplate: t.jsonTemplate,
        applicableTo: t.applicableTo || [],
        createdAt: t.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
    );
    await setDoc(docRef, { templates: cleaned, updatedAt: serverTimestamp() }, { merge: true });
  },
};
