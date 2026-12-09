'use client';

import React, { useEffect, useState } from 'react';
import { seoService, type SeoEntry } from '@/services/seo.service';
import { seoEditorHref } from '@/features/Admin/Seo/routes';
import Link from 'next/link';
import { Search, Edit3, Globe, FileText, CheckCircle2, AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import type { SeoRobotsIndex, SeoRobotsTarget } from '@/lib/seo';
import { CustomSelect, type CustomSelectOption } from '@/components/ui/CustomSelect';

const TARGET_SELECT_OPTIONS: CustomSelectOption[] = [
  { value: 'all', label: 'robots (All Search Bots)' },
  { value: 'googlebot', label: 'googlebot (Google Search)' },
  { value: 'googlebot-news', label: 'googlebot-news (Google News)' },
  { value: 'bingbot', label: 'bingbot (Bing & Copilot)' },
];

export default function SeoPagesList() {
  const [pages, setPages] = useState<SeoEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'website' | 'blogs' | 'solutions'>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const loaded = await seoService.getSeoEntries();
        if (alive) setPages(loaded);
      } catch (error) {
        console.error('Failed to fetch pages for SEO', error);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Counts
  const websiteCount = pages.filter(p => p.pageType === 'Page').length;
  const blogsCount = pages.filter(p => p.pageType === 'Post').length;
  const isSolutionLike = (p: SeoEntry) => p.pageType === 'Solution' || p.pageType === 'SitePage';
  const solutionsCount = pages.filter(isSolutionLike).length;

  // Filtered pages
  const filteredPages = pages.filter(p => {
    // Type Filter
    if (activeFilter === 'website' && p.pageType !== 'Page') return false;
    if (activeFilter === 'blogs' && p.pageType !== 'Post') return false;
    if (activeFilter === 'solutions' && !isSolutionLike(p)) return false;

    // Search Filter
    const q = search.toLowerCase().trim();
    if (!q) return true;

    return (
      p.name?.toLowerCase().includes(q) ||
      p.url?.toLowerCase().includes(q) ||
      p.seo?.title?.toLowerCase().includes(q) ||
      p.seo?.description?.toLowerCase().includes(q)
    );
  });

  const handleToggleIndex = async (page: SeoEntry) => {
    const currentIndex = page.seo?.robotsIndex || 'index';
    const nextIndex: SeoRobotsIndex = currentIndex === 'noindex' ? 'index' : 'noindex';
    const currentTarget: SeoRobotsTarget = (page.seo as any)?.robotsTarget || 'all';

    // Optimistic UI update
    setPages(prev => prev.map(p => {
      if (p._id !== page._id || p.pageType !== page.pageType) return p;
      return {
        ...p,
        seo: {
          ...(p.seo || {} as any),
          robotsIndex: nextIndex,
          robotsTarget: currentTarget,
        },
      };
    }));

    setUpdatingId(page._id);
    try {
      await seoService.toggleIndexStatus(page._id, page.pageType, nextIndex, currentTarget, page.url);
      toast.success(
        nextIndex === 'noindex'
          ? `“${page.name}” set to No Index (${currentTarget === 'googlebot' ? 'Google only' : currentTarget === 'googlebot-news' ? 'Google News only' : currentTarget === 'bingbot' ? 'Bing only' : 'All search bots'})`
          : `“${page.name}” set to Index (Crawlers allowed)`
      );
    } catch (err) {
      console.error('Failed to toggle index status', err);
      toast.error('Failed to update indexing status. Reverting...');
      // Revert on error
      setPages(prev => prev.map(p => {
        if (p._id !== page._id || p.pageType !== page.pageType) return p;
        return {
          ...p,
          seo: {
            ...(p.seo || {} as any),
            robotsIndex: currentIndex,
            robotsTarget: currentTarget,
          },
        };
      }));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleChangeTarget = async (page: SeoEntry, newTarget: SeoRobotsTarget) => {
    const currentIndex = page.seo?.robotsIndex || 'index';

    // Optimistic UI update
    setPages(prev => prev.map(p => {
      if (p._id !== page._id || p.pageType !== page.pageType) return p;
      return {
        ...p,
        seo: {
          ...(p.seo || {} as any),
          robotsTarget: newTarget,
        },
      };
    }));

    setUpdatingId(page._id);
    try {
      await seoService.toggleIndexStatus(page._id, page.pageType, currentIndex, newTarget, page.url);
      toast.success(
        `Target for “${page.name}”: ${newTarget === 'googlebot' ? 'Google Only' : newTarget === 'googlebot-news' ? 'Google News Only' : newTarget === 'bingbot' ? 'Bing Only' : 'All Search Engines'}`
      );
    } catch (err) {
      console.error('Failed to update target crawler', err);
      toast.error('Failed to update target crawler.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="p-6 md:p-10 animate-fade-in space-y-6">
      {/* Top Header & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">Website Pages & Meta List</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Audit and update SEO metadata, titles, and descriptions across all site pages and blog posts.
          </p>
        </div>

        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-zinc-900 dark:group-focus-within:text-white transition-colors" size={18} />
          <input
            type="text"
            placeholder="Search title, description, URL..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-11 pr-4 py-2.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 dark:focus:border-zinc-100 dark:focus:ring-zinc-100 w-full lg:w-80 transition-all duration-200 text-sm font-medium dark:text-white"
          />
        </div>
      </div>

      {/* Filter Tabs for Blogs, Website Pages, Solutions & All */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-zinc-150 dark:border-zinc-800 custom-scrollbar">
        {[
          { id: 'all', label: 'All Pages', count: pages.length, Icon: Globe },
          { id: 'website', label: 'Website Pages', count: websiteCount, Icon: FileText },
          { id: 'blogs', label: 'Blogs & Articles', count: blogsCount, Icon: Edit3 },
          { id: 'solutions', label: 'Solutions Cards', count: solutionsCount, Icon: CheckCircle2 },
        ].map(tab => {
          const isActive = activeFilter === tab.id;
          const TabIcon = tab.Icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id as typeof activeFilter)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${isActive
                  ? 'bg-[#174c66] text-white font-extrabold shadow-sm'
                  : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white'
                }`}
            >
              <TabIcon size={14} className={isActive ? 'text-white' : 'text-zinc-400'} />
              <span>{tab.label}</span>
              <span className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold ${isActive ? 'bg-white/20 text-white' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300'
                }`}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Pages Table */}
      <div className="overflow-x-auto border border-zinc-200 dark:border-zinc-800/80 rounded-lg bg-white dark:bg-zinc-900/40">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-50 dark:bg-zinc-900/80 text-zinc-500 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800 uppercase text-[11px] tracking-wider font-extrabold">
            <tr>
              <th className="px-6 py-4">Page Name</th>
              <th className="px-6 py-4">URL</th>
              <th className="px-6 py-4 min-w-[280px]">SEO Title & Description</th>
              <th className="px-6 py-4">Index Status</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/60">
            {loading ? (
              <tr><td colSpan={5} className="px-6 py-16 text-center text-zinc-400 font-semibold animate-pulse">Loading pages...</td></tr>
            ) : filteredPages.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-16 text-center text-zinc-500">
                  No pages found matching your search and filter criteria.
                </td>
              </tr>
            ) : (
              filteredPages.map(page => {
                const hasTitle = Boolean(page.seo?.title);
                const hasDesc = Boolean(page.seo?.description);

                return (
                  <tr key={page._id} className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/50 transition-colors">
                    {/* Page Name */}
                    <td className="px-6 py-4 font-medium text-zinc-900 dark:text-white">
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{page.name}</span>
                        <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-lg ${page.pageType === 'Post'
                            ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                            : isSolutionLike(page)
                              ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                              : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                          }`}>
                          {page.pageType === 'Post' ? 'Blog' : isSolutionLike(page) ? 'Solution' : 'Page'}
                        </span>
                      </div>
                    </td>

                    {/* URL */}
                    <td className="px-6 py-4 text-xs font-mono text-zinc-500 dark:text-zinc-400 truncate max-w-[180px]">
                      {page.url}
                    </td>

                    {/* SEO Title & Description */}
                    <td className="px-6 py-4 max-w-[320px]">
                      {/* Title */}
                      <div className="font-bold text-xs text-zinc-900 dark:text-zinc-100 truncate">
                        {hasTitle ? (
                          page.seo?.title
                        ) : (
                          <span className="text-red-500 italic font-semibold flex items-center gap-1">
                            <AlertCircle size={12} /> Missing SEO Title
                          </span>
                        )}
                      </div>

                      {/* Description */}
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-1 leading-snug">
                        {hasDesc ? (
                          page.seo?.description
                        ) : (
                          <span className="text-amber-600 dark:text-amber-400 italic text-[11px]">
                            No meta description provided
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Index Status & Target Option */}
                    <td className="px-6 py-4">
                      {(() => {
                        const isNoIndex = page.seo?.robotsIndex === 'noindex';
                        const target: SeoRobotsTarget = (page.seo as any)?.robotsTarget || 'all';
                        const isBusy = updatingId === page._id;

                        return (
                          <div className="flex flex-col gap-1.5 min-w-[155px]">
                            {/* Interactive Quick Toggle Button */}
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleToggleIndex(page)}
                                title={isNoIndex ? 'Click to allow search engines to index this page' : 'Click to block search engines (noindex)'}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-extrabold transition-all duration-200 cursor-pointer shadow-xs disabled:opacity-50 ${isNoIndex
                                    ? 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900/60'
                                    : 'bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 dark:bg-green-950/40 dark:text-green-300 dark:border-green-900/60'
                                  }`}
                              >
                                {isBusy ? (
                                  <Loader2 size={12} className="animate-spin" />
                                ) : isNoIndex ? (
                                  <EyeOff size={12} className="text-red-600 dark:text-red-400" />
                                ) : (
                                  <Eye size={12} className="text-green-600 dark:text-green-400" />
                                )}
                                <span>{isNoIndex ? 'No Index' : 'Index'}</span>
                              </button>
                            </div>

                            {/* Target Crawler Option (Active when No Index) */}
                            {isNoIndex && (
                              <div className="flex items-center gap-1.5 pt-0.5">
                                <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider shrink-0">Target:</span>
                                <CustomSelect
                                  value={target}
                                  disabled={isBusy}
                                  onChange={(val) => handleChangeTarget(page, val as SeoRobotsTarget)}
                                  options={TARGET_SELECT_OPTIONS}
                                  ariaLabel="Target crawler option"
                                  align="start"
                                  className="w-full"
                                  triggerClassName="min-w-0 w-full h-7 py-1 px-2 text-[11px] font-mono font-bold bg-zinc-100 hover:bg-zinc-200/80 dark:bg-zinc-800 dark:hover:bg-zinc-700/80 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 rounded-md gap-1 shadow-2xs"
                                />
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </td>

                    {/* Action Button - ALWAYS VISIBLE */}
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={seoEditorHref(page.pageType, page._id)}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap text-zinc-900 dark:text-white hover:text-white dark:hover:text-white font-extrabold border border-zinc-300 dark:border-zinc-700 hover:bg-[#174c66] hover:border-[#174c66] px-3.5 py-1.5 rounded-lg transition-all duration-200 text-xs cursor-pointer shadow-xs"
                      >
                        <Edit3 size={13} />
                        <span>Edit SEO</span>
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}
