import React from 'react';
import { AlertCircle } from 'lucide-react';
import { SITE_HOST, SITE_NAME, SITE_URL } from '@/lib/siteConfig';
import type { SeoForm } from '@/lib/seo';

/** Google-style result card built from the live form values. */
export function SerpPreview({ seo, path }: { seo: SeoForm; path: string }) {
  const crumbs = path === '/' ? '' : path.split('/').filter(Boolean).join(' › ');
  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-5 text-left shadow-sm">
      {seo.robotsIndex === 'noindex' && (
        <div className="mb-3 flex items-start gap-2 rounded-md bg-amber-50 p-2.5 text-xs font-semibold text-amber-800 border border-amber-200">
          <AlertCircle size={15} className="shrink-0 text-amber-600 mt-0.5" />
          <div>
            <span className="font-bold">No Index Active:</span> Search engines ({seo.robotsTarget === 'googlebot' ? 'Google' : seo.robotsTarget === 'googlebot-news' ? 'Google News' : seo.robotsTarget === 'bingbot' ? 'Bing' : 'All Crawlers'}) will not index this page or display this snippet.
          </div>
        </div>
      )}
      <div className="mb-2 flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-zinc-100 text-[11px] font-bold text-zinc-700">
          {SITE_NAME.slice(0, 2).toUpperCase()}
        </div>
        <div className="min-w-0">
          <div className="text-sm font-medium text-zinc-900">{SITE_NAME}</div>
          <div className="truncate font-mono text-[12px] text-zinc-600">
            {SITE_URL}
            {crumbs && ` › ${crumbs}`}
          </div>
        </div>
      </div>
      <h3 className="truncate text-xl font-medium text-[#1a0dab]">{seo.title || 'Page Title Example'}</h3>
      <p className="mt-1 line-clamp-2 text-sm leading-snug text-[#4d5156]">
        {seo.description || 'Provide a meta description to see how it will appear in search results.'}
      </p>
    </div>
  );
}

/** Twitter / X large-image card; falls back to Open Graph, then to the page's own title and description. */
export function SocialPreview({ seo }: { seo: SeoForm }) {
  const image = seo.twitterCard.image || seo.openGraph.image;
  return (
    <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white text-left dark:border-zinc-800 dark:bg-[#1A1A1D]">
      <div className="flex h-40 items-center justify-center border-b border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
        {image ? (
          // Admin preview of an arbitrary editor-supplied URL, so next/image's host allow-list does not apply
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="Social card preview" className="h-full w-full object-cover" />
        ) : (
          <span className="text-sm font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-600">1200 × 630</span>
        )}
      </div>
      <div className="p-4">
        <div className="mb-2 text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">{SITE_HOST}</div>
        <div className="truncate text-lg font-bold leading-tight text-zinc-900 dark:text-white">
          {seo.twitterCard.title || seo.openGraph.title || seo.title || 'Social Title Example'}
        </div>
        <div className="mt-1 line-clamp-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">
          {seo.twitterCard.description || seo.openGraph.description || seo.description || 'Social description preview...'}
        </div>
      </div>
    </div>
  );
}
