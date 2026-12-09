import type { Metadata } from 'next';
import { normalizeSeo, type SeoForm } from '@/lib/seo';
import { buildSeoMetadata } from '@/lib/seoMetadata';
import { SITE_NAME } from '@/lib/siteConfig';

type PostLike = {
  title: string;
  excerpt?: string;
  featuredImage?: string;
  featuredImageAlt?: string;
  seo?: unknown;
};

/** Saved SEO for a post with the post's own title, excerpt and cover image filling any blanks. */
export function resolvePostSeo(post: PostLike, titleSuffix: string = SITE_NAME): SeoForm {
  const seo = normalizeSeo(post.seo);
  seo.title = seo.title || `${post.title} | ${titleSuffix}`;
  seo.description = seo.description || post.excerpt || '';
  seo.openGraph.title = seo.openGraph.title || post.title;
  seo.openGraph.description = seo.openGraph.description || post.excerpt || '';
  seo.openGraph.image = seo.openGraph.image || post.featuredImage || '';
  seo.twitterCard.title = seo.twitterCard.title || post.title;
  seo.twitterCard.description = seo.twitterCard.description || post.excerpt || '';
  seo.twitterCard.image = seo.twitterCard.image || post.featuredImage || '';
  return seo;
}

/** Metadata for a blog / case-study detail page, honouring everything saved in Admin → SEO. */
export function buildPostMetadata(post: PostLike, path: string, titleSuffix?: string): Metadata {
  return buildSeoMetadata(resolvePostSeo(post, titleSuffix), {
    path,
    ogTypeFallback: 'article',
    imageAlt: post.featuredImageAlt || post.title,
  });
}
