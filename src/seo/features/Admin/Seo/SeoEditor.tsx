'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, FileJson, RefreshCw, Save, Upload, Loader2, Image as ImageIcon, X, Bot, Eye, EyeOff, Code } from 'lucide-react';
import toast from 'react-hot-toast';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { SEO_LIMITS, type SeoOgType, type SeoPageType, type SeoRobotsTarget, ROBOTS_TARGET_OPTIONS } from '@/lib/seo';
import { useSeoEditor } from '@/features/Admin/Seo/useSeoEditor';
import { SEO_ADMIN_ROUTES } from '@/features/Admin/Seo/routes';
import InjectJsonDialog from '@/features/Admin/Seo/InjectJsonDialog';
import SeoChecks from '@/features/Admin/Seo/SeoChecks';
import { SerpPreview, SocialPreview } from '@/features/Admin/Seo/SeoPreviews';
import SchemaMarkupManager from '@/features/Admin/Seo/SchemaMarkupManager';
import CustomTagsManager from '@/components/admin/CustomTagsManager';

const INPUT =
  'w-full rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-900 transition-all duration-200 focus:border-[#174c66] focus:outline-none focus:ring-1 focus:ring-[#174c66] dark:border-zinc-800 dark:bg-[#1A1A1D] dark:text-white';
const CARD = 'rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800/80 dark:bg-[#121214]';
const LABEL = 'mb-2 flex justify-between text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400';
const GHOST_BTN =
  'inline-flex cursor-pointer items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2 text-sm font-bold text-zinc-700 transition-colors duration-200 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800';

const MAX_IMAGE_MB = 5;

async function uploadOgImageFile(file: File | undefined): Promise<string | null> {
  if (!file) return null;
  if (!file.type.startsWith('image/')) {
    toast.error('Please choose a valid image file (PNG, JPG, WebP).');
    return null;
  }
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
    toast.error(`Image must be under ${MAX_IMAGE_MB} MB.`);
    return null;
  }
  try {
    const body = new FormData();
    body.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body });
    const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    if (!res.ok || !json.url) throw new Error(json.error || 'Upload failed');
    return json.url;
  } catch (e) {
    toast.error(e instanceof Error ? e.message : 'Upload failed');
    return null;
  }
}

const ROBOTS_INDEX_OPTIONS = [
  { value: 'index', label: 'Index' },
  { value: 'noindex', label: 'No Index' },
];
const ROBOTS_FOLLOW_OPTIONS = [
  { value: 'follow', label: 'Follow' },
  { value: 'nofollow', label: 'No Follow' },
];
const ROBOTS_TARGET_SELECT_OPTIONS: { value: SeoRobotsTarget; label: string }[] = [
  { value: 'all', label: 'All Search Engines (robots) — Recommended' },
  { value: 'googlebot', label: 'Google Search Only (googlebot)' },
  { value: 'googlebot-news', label: 'Google News Only (googlebot-news)' },
  { value: 'bingbot', label: 'Bing & Microsoft Copilot (bingbot)' },
];
const OG_TYPE_OPTIONS: { value: SeoOgType; label: string }[] = [
  { value: 'website', label: 'website — Standard page (default)' },
  { value: 'article', label: 'article — Blog post / news article' },
  { value: 'profile', label: 'profile — Person / author profile' },
  { value: 'book', label: 'book — Book or publication' },
  { value: 'music.song', label: 'music.song — Music track' },
  { value: 'music.album', label: 'music.album — Music album' },
  { value: 'video.movie', label: 'video.movie — Film' },
  { value: 'video.episode', label: 'video.episode — TV / podcast episode' },
];

/** Character counter: grey when empty, green inside the recommended range, red past the hard limit. */
function Counter({ length, min, max }: { length: number; min: number; max: number }) {
  const tone = length > max ? 'text-red-500' : length >= min ? 'text-green-600 dark:text-green-400' : 'text-zinc-400';
  return (
    <span className={tone}>
      {length} / {max}
    </span>
  );
}

function SocialFields({
  heading,
  prefix,
  card,
  onChange,
  ogSiteName,
  onSiteNameChange,
  ogType,
  onOgTypeChange,
}: {
  heading: string;
  prefix: string;
  card: { title: string; description: string; image: string };
  onChange: (field: 'title' | 'description' | 'image', value: string) => void;
  ogSiteName?: string;
  onSiteNameChange?: (v: string) => void;
  ogType?: SeoOgType;
  onOgTypeChange?: (v: SeoOgType) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const loadingToast = toast.loading(`Uploading ${prefix} image...`);
    try {
      const url = await uploadOgImageFile(file);
      if (url) {
        onChange('image', url);
        toast.success(`${prefix} image uploaded successfully!`, { id: loadingToast });
      } else {
        toast.dismiss(loadingToast);
      }
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <section className={CARD}>
      <h2 className="mb-1 text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white">{heading}</h2>
      <p className="mb-5 text-xs text-zinc-500 dark:text-zinc-400">
        {prefix === 'OG'
          ? 'Controls how this page appears when shared on Facebook, LinkedIn, WhatsApp, Slack and other platforms that read Open Graph tags.'
          : 'Controls how this page appears when shared on Twitter / X.'}
      </p>
      <div className="space-y-4">
        {onSiteNameChange !== undefined && (
          <div>
            <span className={LABEL}>og:site_name</span>
            <input
              type="text"
              aria-label="OG Site Name"
              placeholder="e.g. Aqentiss (leave blank to use global site name)"
              value={ogSiteName ?? ''}
              onChange={(e) => onSiteNameChange(e.target.value)}
              className={INPUT}
            />
            <p className="mt-1 text-[11px] text-zinc-400">Displayed as the brand name on social share cards. Falls back to the global site name when empty.</p>
          </div>
        )}
        {onOgTypeChange !== undefined && ogType !== undefined && (
          <div>
            <span className={LABEL}>og:type</span>
            <CustomSelect
              value={ogType}
              onChange={(v) => onOgTypeChange(v as SeoOgType)}
              options={OG_TYPE_OPTIONS}
              ariaLabel="OG type"
            />
            <p className="mt-1 text-[11px] text-zinc-400">Tells social crawlers what kind of content this page represents. Use <strong>website</strong> for all standard pages, <strong>article</strong> for blog posts.</p>
          </div>
        )}
        <div>
          <span className={LABEL}>{prefix === 'OG' ? 'og:title' : 'twitter:title'}</span>
          <input type="text" aria-label={`${prefix} title`} placeholder={`${prefix} Title (falls back to meta title)`} value={card.title} onChange={(e) => onChange('title', e.target.value)} className={INPUT} />
        </div>
        <div>
          <span className={LABEL}>{prefix === 'OG' ? 'og:description' : 'twitter:description'}</span>
          <textarea aria-label={`${prefix} description`} placeholder={`${prefix} Description (falls back to meta description)`} value={card.description} rows={2} onChange={(e) => onChange('description', e.target.value)} className={`${INPUT} resize-none custom-scrollbar`} />
        </div>
        <div>
          <span className={LABEL}>
            <span>{prefix === 'OG' ? 'og:image' : 'twitter:image'}</span>
            <span className="font-mono text-[10px] text-zinc-400">Recommended 1200x630 (1.91:1)</span>
          </span>

          <div className="space-y-2.5">
            <div className="flex gap-2">
              <input
                type="url"
                aria-label={`${prefix} image URL`}
                placeholder={`${prefix} Image URL (https://…)`}
                value={card.image}
                onChange={(e) => onChange('image', e.target.value)}
                className={INPUT}
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
                disabled={uploading}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                title={`Upload ${prefix} image file`}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#174c66] px-4 py-2 text-xs font-bold text-white shadow-xs transition-all hover:bg-[#11384a] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                <span>{uploading ? 'Uploading…' : 'Upload'}</span>
              </button>
            </div>

            {/* Thumbnail Preview & Clear Option */}
            {card.image && (
              <div className="relative flex items-center gap-3 rounded-lg border border-zinc-200 bg-zinc-50 p-2 dark:border-zinc-800 dark:bg-[#1A1A1D]">
                <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-md border border-zinc-300 bg-zinc-200 dark:border-zinc-700 dark:bg-zinc-800">
                  <img
                    src={card.image}
                    alt={`${prefix} image preview`}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      (e.currentTarget as HTMLElement).style.display = 'none';
                    }}
                  />
                  <div className="absolute inset-0 -z-10 flex items-center justify-center text-zinc-400">
                    <ImageIcon size={16} />
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono text-xs text-zinc-700 dark:text-zinc-300">{card.image}</p>
                  <p className="text-[10px] text-zinc-400">Active image for social sharing previews</p>
                </div>
                <button
                  type="button"
                  onClick={() => onChange('image', '')}
                  className="rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-zinc-200 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                  title="Remove image"
                >
                  <X size={15} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function SeoEditor({ pageType, pageId }: { pageType: SeoPageType; pageId: string }) {
  const editor = useSeoEditor(pageType, pageId);
  const { entry, seo } = editor;
  const [injectOpen, setInjectOpen] = useState(false);

  if (editor.loading) {
    return <div className="animate-pulse p-10 text-center font-semibold text-zinc-400">Loading SEO editor...</div>;
  }

  if (editor.notFound || !entry) {
    return (
      <div className="space-y-4 p-10 text-center">
        <p className="font-semibold text-zinc-600 dark:text-zinc-300">This page could not be found.</p>
        <Link href={SEO_ADMIN_ROUTES.pages} className="inline-flex items-center gap-2 text-sm font-bold text-[#174c66] hover:underline dark:text-[#A3EAF6]">
          <ArrowLeft size={14} /> Back to Pages List
        </Link>
      </div>
    );
  }

  const displayPath = entry.url || '/';

  return (
    <div className="pb-16">
      {/* Sticky action bar */}
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 bg-white/90 p-4 backdrop-blur-md dark:border-zinc-800/80 dark:bg-[#121214]/90">
        <div className="flex min-w-0 items-center gap-4">
          <Link
            href={SEO_ADMIN_ROUTES.pages}
            aria-label="Back to Pages List"
            className="rounded-lg bg-zinc-100 p-2 text-zinc-600 transition-colors duration-200 hover:bg-zinc-200 hover:text-zinc-900 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            <ArrowLeft size={18} />
          </Link>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white">Editing SEO: {entry.name}</h1>
            <p className="truncate font-mono text-xs font-medium text-zinc-500 dark:text-zinc-400">{displayPath}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {editor.dirty && <span className="text-xs font-bold text-amber-600 dark:text-amber-400">Unsaved changes</span>}
          <button type="button" onClick={() => setInjectOpen(true)} className={GHOST_BTN}>
            <FileJson size={14} /> Inject JSON
          </button>
          <button type="button" onClick={editor.autoGenerate} className={GHOST_BTN}>
            <RefreshCw size={14} /> Auto-Generate
          </button>
          <button
            type="button"
            onClick={editor.save}
            disabled={editor.saving || !editor.dirty}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#174c66] px-6 py-2 text-sm font-bold text-white shadow-md transition-all duration-200 hover:bg-[#11384a] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={14} /> {editor.saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 p-6 lg:grid-cols-3">
        <div className="animate-fade-in space-y-8 lg:col-span-2">
          {/* General SEO */}
          <section className={CARD}>
            <h2 className="mb-6 text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white">General SEO</h2>
            <div className="space-y-5">
              <div>
                <label htmlFor="seo-title" className={LABEL}>
                  <span>SEO Title</span>
                  <Counter length={seo.title.length} min={SEO_LIMITS.titleMin} max={SEO_LIMITS.titleMax} />
                </label>
                <input id="seo-title" type="text" value={seo.title} onChange={(e) => editor.setField('title', e.target.value)} className={INPUT} placeholder="Page Title | Brand Name" />
              </div>

              <div>
                <label htmlFor="seo-description" className={LABEL}>
                  <span>Meta Description</span>
                  <Counter length={seo.description.length} min={SEO_LIMITS.descriptionMin} max={SEO_LIMITS.descriptionMax} />
                </label>
                <textarea id="seo-description" value={seo.description} onChange={(e) => editor.setField('description', e.target.value)} rows={3} className={`${INPUT} resize-none custom-scrollbar`} placeholder="Brief description of the page..." />
              </div>

              <div>
                <label htmlFor="seo-keywords" className={LABEL}>Keywords (comma separated)</label>
                <input id="seo-keywords" type="text" value={editor.keywordsText} onChange={(e) => editor.setKeywordsText(e.target.value)} className={INPUT} placeholder="custom software, nextjs agency, web development" />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="seo-canonical" className={LABEL}>Canonical URL</label>
                  <input id="seo-canonical" type="url" value={seo.canonicalUrl} onChange={(e) => editor.setField('canonicalUrl', e.target.value)} className={INPUT} placeholder="https://…" />
                </div>
                <div>
                  <label htmlFor="seo-slug" className={LABEL}>Slug</label>
                  <input id="seo-slug" type="text" value={entry.slug || '/'} disabled readOnly className={`${INPUT} cursor-not-allowed opacity-70`} />
                </div>
              </div>

              {/* Search Engine Crawl & Indexing Control (Robots Meta Tag & Target Options) */}
              <div className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-[#161619] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
                      <Bot size={16} className="text-[#174c66] dark:text-[#A3EAF6]" />
                      Search Engine Indexing &amp; Crawler Targeting
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      Configure <code className="text-[11px] font-mono bg-zinc-200 dark:bg-zinc-800 px-1 py-0.5 rounded">&lt;meta name=&quot;...&quot; content=&quot;noindex&quot;&gt;</code> to stop Google and search engine crawling.
                    </p>
                  </div>

                  {/* Quick Toggle for Index vs No Index */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => editor.setField('robotsIndex', seo.robotsIndex === 'noindex' ? 'index' : 'noindex')}
                      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all duration-200 cursor-pointer shadow-xs ${
                        seo.robotsIndex === 'noindex'
                          ? 'bg-red-600 text-white hover:bg-red-700'
                          : 'bg-green-600 text-white hover:bg-green-700'
                      }`}
                    >
                      {seo.robotsIndex === 'noindex' ? (
                        <>
                          <EyeOff size={14} />
                          <span>No Index (Blocked)</span>
                        </>
                      ) : (
                        <>
                          <Eye size={14} />
                          <span>Index (Allowed)</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <span className={LABEL}>Robots Index Directive</span>
                    <CustomSelect
                      value={seo.robotsIndex}
                      onChange={(v) => editor.setField('robotsIndex', v === 'noindex' ? 'noindex' : 'index')}
                      options={ROBOTS_INDEX_OPTIONS}
                      ariaLabel="Robots index"
                    />
                    <p className="mt-1 text-[11px] text-zinc-400">
                      {seo.robotsIndex === 'noindex'
                        ? '🚫 Blocked: Crawlers will drop this page from their search index.'
                        : '✅ Allowed: Search engines are permitted to index and display this page.'}
                    </p>
                  </div>

                  <div>
                    <span className={LABEL}>
                      <span>Target Search Engine / Bot</span>
                      <span className="text-[10px] text-zinc-400 font-mono">Target Option</span>
                    </span>
                    <CustomSelect
                      value={seo.robotsTarget || 'all'}
                      onChange={(v) => editor.setField('robotsTarget', v as SeoRobotsTarget)}
                      options={ROBOTS_TARGET_SELECT_OPTIONS}
                      ariaLabel="Crawler Target Option"
                    />
                    <p className="mt-1 text-[11px] text-zinc-400">
                      {seo.robotsTarget === 'googlebot'
                        ? 'Targets Google text/web search only (<meta name="googlebot">).'
                        : seo.robotsTarget === 'googlebot-news'
                        ? 'Targets Google News only (<meta name="googlebot-news">).'
                        : seo.robotsTarget === 'bingbot'
                        ? 'Targets Bing & Microsoft Copilot only (<meta name="bingbot">).'
                        : 'Targets all compliant search crawlers (<meta name="robots">) — Recommended.'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                  <div>
                    <span className={LABEL}>Robots Follow (Link Crawling)</span>
                    <CustomSelect
                      value={seo.robotsFollow}
                      onChange={(v) => editor.setField('robotsFollow', v === 'nofollow' ? 'nofollow' : 'follow')}
                      options={ROBOTS_FOLLOW_OPTIONS}
                      ariaLabel="Robots follow"
                    />
                    <p className="mt-1 text-[11px] text-zinc-400">
                      Controls whether search crawlers should follow hyperlinks present on this page.
                    </p>
                  </div>

                  {/* Live Meta Tag Output Preview */}
                  <div>
                    <span className={LABEL}>
                      <span className="flex items-center gap-1">
                        <Code size={12} /> Live Generated Meta Tag
                      </span>
                    </span>
                    <div className="rounded-md bg-zinc-900 dark:bg-black p-2.5 font-mono text-[11px] text-emerald-400 overflow-x-auto select-all border border-zinc-800">
                      &lt;meta name=&quot;{seo.robotsTarget === 'googlebot' ? 'googlebot' : seo.robotsTarget === 'googlebot-news' ? 'googlebot-news' : seo.robotsTarget === 'bingbot' ? 'bingbot' : 'robots'}&quot; content=&quot;{seo.robotsIndex === 'noindex' ? 'noindex' : 'index'}, {seo.robotsFollow === 'nofollow' ? 'nofollow' : 'follow'}{seo.robotsNoArchive ? ', noarchive' : ''}{seo.robotsNoSnippet ? ', nosnippet' : ''}{seo.robotsNoImageIndex ? ', noimageindex' : ''}&quot;&gt;
                    </div>
                  </div>
                </div>

                {/* Advanced Directives */}
                <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800">
                  <span className={LABEL}>Advanced Crawler Directives</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-1.5">
                    <label className="flex items-center gap-2 p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#1A1A1D] cursor-pointer hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
                      <input
                        type="checkbox"
                        checked={Boolean(seo.robotsNoArchive)}
                        onChange={(e) => editor.setField('robotsNoArchive', e.target.checked)}
                        className="rounded border-zinc-300 text-[#174c66] focus:ring-[#174c66]"
                      />
                      <span className="text-xs text-zinc-700 dark:text-zinc-300 font-medium">
                        <strong>noarchive</strong> (No Cache)
                      </span>
                    </label>

                    <label className="flex items-center gap-2 p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#1A1A1D] cursor-pointer hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
                      <input
                        type="checkbox"
                        checked={Boolean(seo.robotsNoSnippet)}
                        onChange={(e) => editor.setField('robotsNoSnippet', e.target.checked)}
                        className="rounded border-zinc-300 text-[#174c66] focus:ring-[#174c66]"
                      />
                      <span className="text-xs text-zinc-700 dark:text-zinc-300 font-medium">
                        <strong>nosnippet</strong> (No Snippet)
                      </span>
                    </label>

                    <label className="flex items-center gap-2 p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#1A1A1D] cursor-pointer hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
                      <input
                        type="checkbox"
                        checked={Boolean(seo.robotsNoImageIndex)}
                        onChange={(e) => editor.setField('robotsNoImageIndex', e.target.checked)}
                        className="rounded border-zinc-300 text-[#174c66] focus:ring-[#174c66]"
                      />
                      <span className="text-xs text-zinc-700 dark:text-zinc-300 font-medium">
                        <strong>noimageindex</strong> (No Images)
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <SeoChecks seo={seo} />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <SocialFields
              heading="Open Graph"
              prefix="OG"
              card={seo.openGraph}
              onChange={(f, v) => editor.setCardField('openGraph', f, v)}
              ogSiteName={seo.ogSiteName}
              onSiteNameChange={(v) => editor.setField('ogSiteName', v)}
              ogType={seo.ogType}
              onOgTypeChange={(v) => editor.setField('ogType', v)}
            />
            <SocialFields heading="Twitter Card" prefix="Twitter" card={seo.twitterCard} onChange={(f, v) => editor.setCardField('twitterCard', f, v)} />
          </div>

          {/* Schema markup */}
          <section className={CARD}>
            <SchemaMarkupManager
              markups={seo.markups || []}
              pageType={pageType}
              onAdd={editor.addMarkup}
              onUpdate={editor.updateMarkup}
              onDelete={editor.deleteMarkup}
              onToggle={editor.toggleMarkup}
            />
          </section>

          {/* Page-Specific Custom Head & Body Tags */}
          <section className={CARD}>
            <CustomTagsManager
              tags={seo.customTags || []}
              onAddTag={editor.addCustomTag}
              onUpdateTag={editor.updateCustomTag}
              onDeleteTag={editor.deleteCustomTag}
              onToggleTag={editor.toggleCustomTag}
              rawHeadScripts={seo.customHeadScripts}
              onChangeRawHeadScripts={(val) => editor.setField('customHeadScripts', val)}
              rawBodyScripts={seo.customBodyScripts}
              onChangeRawBodyScripts={(val) => editor.setField('customBodyScripts', val)}
              isGlobal={false}
            />
          </section>
        </div>

        {/* Live previews */}
        <aside className="animate-fade-in">
          <section className={`${CARD} sticky top-24 space-y-8`}>
            <div>
              <h2 className="mb-6 text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white">Google Snippet Preview</h2>
              <SerpPreview seo={seo} path={displayPath} />
            </div>
            <div>
              <h2 className="mb-6 text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white">Social Card (Twitter)</h2>
              <SocialPreview seo={seo} />
            </div>
          </section>
        </aside>
      </div>

      <InjectJsonDialog open={injectOpen} onOpenChange={setInjectOpen} onInject={editor.injectJson} />
    </div>
  );
}
