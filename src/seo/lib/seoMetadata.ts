import type { Metadata } from 'next';
import type { SeoForm } from '@/lib/seo';
import { SITE_NAME, SITE_URL } from '@/lib/siteConfig';

type OpenGraphImages = NonNullable<NonNullable<Metadata['openGraph']>['images']>;

type BuildOptions = {
  /** Site-relative path of the page (e.g. '/contact'); used as the canonical when none is saved. */
  path?: string;
  /** Images inherited from the parent layout; appended after the page's own image. */
  parentImages?: OpenGraphImages;
  imageAlt?: string;
  /**
   * Fallback og:type when the SEO record has not overridden it.
   * - 'website' (default) for all static / listing pages.
   * - 'article' for blog posts and case studies (passed by buildPostMetadata).
   * The admin can override this per-page via the ogType field in the SEO editor.
   */
  ogTypeFallback?: 'website' | 'article';
};

const toArray = <T,>(v: T | T[] | undefined): T[] => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

/**
 * Single mapping from the admin's SEO record to Next.js metadata, so every public route honours the same
 * fields (title, description, keywords, canonical, robots, og:site_name, og:type, Open Graph and Twitter card).
 *
 * og:site_name — uses the page's saved ogSiteName if set, falls back to the global SITE_NAME constant.
 * og:type      — uses the page's saved ogType if set, then the ogTypeFallback option, then 'website'.
 */
export function buildSeoMetadata(seo: SeoForm, { path, parentImages, imageAlt, ogTypeFallback = 'website' }: BuildOptions = {}): Metadata {
  const ogImage = seo.openGraph.image;
  const twitterImage = seo.twitterCard.image || ogImage;
  const canonical = seo.canonicalUrl || (path !== undefined ? `${SITE_URL}${path === '/' ? '' : path}` : undefined);
  const ogTitle = seo.openGraph.title || seo.title;
  const ogDescription = seo.openGraph.description || seo.description;
  const withAlt = (url: string) => (imageAlt ? { url, alt: imageAlt } : url);

  // og:site_name: use admin's override if present, otherwise fall back to the global site name constant.
  const siteName = seo.ogSiteName?.trim() || SITE_NAME;

  // og:type: use the admin's per-page override if set, then the caller's fallback, then 'website'.
  const ogType = (seo.ogType && seo.ogType !== 'website') ? seo.ogType : ogTypeFallback;

  // hreflang alternates: en (primary) and x-default (global fallback for unmatched regions)
  const targetUrl = canonical || (path !== undefined ? `${SITE_URL}${path === '/' ? '' : path}` : SITE_URL);
  const languages: Record<string, string> = {
    en: targetUrl,
    'x-default': targetUrl,
    ...((seo as any).hreflang || {}),
  };

  // Build robots meta directives with bot targeting (Industry Standard)
  const isNoIndex = seo.robotsIndex === 'noindex';
  const target = seo.robotsTarget || 'all';
  const follow = seo.robotsFollow === 'follow';
  const otherMeta: Record<string, string> = {};

  let robotsConfig: Metadata['robots'];

  if (isNoIndex) {
    if (target === 'googlebot') {
      // Targets Google Web Search only; other search engines are allowed to index
      robotsConfig = {
        index: true,
        follow,
        googleBot: {
          index: false,
          follow,
          noarchive: seo.robotsNoArchive || undefined,
          nosnippet: seo.robotsNoSnippet || undefined,
          noimageindex: seo.robotsNoImageIndex || undefined,
        },
      };
    } else if (target === 'googlebot-news') {
      // Targets Google News specifically; standard web search remains indexable
      robotsConfig = {
        index: true,
        follow,
        noarchive: seo.robotsNoArchive || undefined,
        nosnippet: seo.robotsNoSnippet || undefined,
        noimageindex: seo.robotsNoImageIndex || undefined,
      };
      otherMeta['googlebot-news'] = 'noindex';
    } else if (target === 'bingbot') {
      // Targets Bing / Microsoft Copilot specifically
      robotsConfig = {
        index: true,
        follow,
        noarchive: seo.robotsNoArchive || undefined,
        nosnippet: seo.robotsNoSnippet || undefined,
        noimageindex: seo.robotsNoImageIndex || undefined,
      };
      otherMeta['bingbot'] = follow ? 'noindex, follow' : 'noindex, nofollow';
    } else {
      // 'all' — Global noindex targeting all compliant search engines (robots)
      robotsConfig = {
        index: false,
        follow,
        noarchive: seo.robotsNoArchive || undefined,
        nosnippet: seo.robotsNoSnippet || undefined,
        noimageindex: seo.robotsNoImageIndex || undefined,
      };
    }
  } else {
    // Normal indexing allowed
    robotsConfig = {
      index: true,
      follow,
      noarchive: seo.robotsNoArchive || undefined,
      nosnippet: seo.robotsNoSnippet || undefined,
      noimageindex: seo.robotsNoImageIndex || undefined,
    };
  }

  return {
    title: seo.title || undefined,
    description: seo.description || undefined,
    keywords: seo.keywords.length ? seo.keywords.join(', ') : undefined,
    alternates: {
      canonical: targetUrl,
      languages,
    },
    robots: robotsConfig,
    other: Object.keys(otherMeta).length > 0 ? otherMeta : undefined,
    openGraph: {
      type: ogType,
      siteName,
      title: ogTitle,
      description: ogDescription,
      url: canonical,
      images: ogImage ? [withAlt(ogImage), ...toArray(parentImages)] : parentImages,
    },
    twitter: {
      card: twitterImage ? 'summary_large_image' : 'summary',
      title: seo.twitterCard.title || ogTitle,
      description: seo.twitterCard.description || ogDescription,
      images: twitterImage ? [withAlt(twitterImage)] : undefined,
    },
  };
}
