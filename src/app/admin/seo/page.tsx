"use client";

import { useEffect, useState } from "react";
import { Save, CheckCircle2, XCircle, Globe, Code2 } from "lucide-react";
import {
  DEFAULT_SEO_PAGES,
  DEFAULT_SEO_SETTINGS,
  getAllSeoPages,
  getSeoGlobalSettings,
  runSeoAudit,
  saveSeoGlobalSettings,
  saveSeoPage,
  type SeoGlobalSettings,
  type SeoPageConfig,
  type SeoSchemaType,
} from "@/lib/seoConfig";
import { isFirebaseConfigured } from "@/lib/firebase";
import { cn } from "@/lib/utils";

const SCHEMA_TYPES: SeoSchemaType[] = [
  "None",
  "Organization",
  "Service",
  "WebPage",
  "FAQ",
  "LocalBusiness",
  "Custom",
];

export default function AdminSeoPage() {
  const [pages, setPages] = useState<SeoPageConfig[]>(DEFAULT_SEO_PAGES);
  const [selectedId, setSelectedId] = useState<string>("home");
  const [settings, setSettings] = useState<SeoGlobalSettings>(DEFAULT_SEO_SETTINGS);
  const [tab, setTab] = useState<"pages" | "global">("pages");
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    getAllSeoPages().then(setPages);
    getSeoGlobalSettings().then(setSettings);
  }, []);

  const currentPage = pages.find((p) => p.id === selectedId) ?? pages[0];
  const audit = runSeoAudit(currentPage);

  const updateCurrentPage = (patch: Partial<SeoPageConfig>) => {
    setPages((prev) =>
      prev.map((p) => (p.id === currentPage.id ? { ...p, ...patch } : p))
    );
  };

  const handleSavePage = async () => {
    setSaving(true);
    setStatusMsg(null);
    try {
      await saveSeoPage(currentPage);
      setStatusMsg(`Saved SEO configuration for "${currentPage.label}" (${currentPage.path}).`);
    } catch (err: unknown) {
      setStatusMsg(err instanceof Error ? err.message : "Failed to save SEO page.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveGlobal = async () => {
    setSaving(true);
    setStatusMsg(null);
    try {
      await saveSeoGlobalSettings(settings);
      setStatusMsg("Saved global SEO settings (robots.txt & sitemap).");
    } catch (err: unknown) {
      setStatusMsg(err instanceof Error ? err.message : "Failed to save global settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/[0.08]">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-brand-400">
            SEARCH ENGINE OPTIMIZATION
          </span>
          <h1 className="font-display text-3xl font-bold text-white mt-1">
            SEO Management
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Manage meta tags, Open Graph, JSON-LD schema, robots.txt, and sitemap.xml for Norvalor.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setTab("pages")}
            className={cn(
              "px-4 py-2 rounded-full text-xs font-mono transition-colors",
              tab === "pages"
                ? "bg-brand-500 text-black font-semibold"
                : "bg-[#090e17] text-zinc-400 border border-white/10 hover:text-white"
            )}
          >
            Page SEO Editor
          </button>
          <button
            onClick={() => setTab("global")}
            className={cn(
              "px-4 py-2 rounded-full text-xs font-mono transition-colors",
              tab === "global"
                ? "bg-brand-500 text-black font-semibold"
                : "bg-[#090e17] text-zinc-400 border border-white/10 hover:text-white"
            )}
          >
            Robots &amp; Sitemap
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-2">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {tab === "pages" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Editor */}
          <div className="lg:col-span-7 space-y-5">
            {/* Page Selector */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                {pages.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedId(p.id)}
                    className={cn(
                      "px-3.5 py-1.5 rounded-xl text-xs font-mono transition-colors",
                      selectedId === p.id
                        ? "bg-white text-black font-semibold"
                        : "bg-[#090e17] text-zinc-400 border border-white/10 hover:text-white"
                    )}
                  >
                    {p.label} ({p.path})
                  </button>
                ))}
              </div>

              <button
                onClick={handleSavePage}
                disabled={saving || !isFirebaseConfigured}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-semibold text-black bg-brand-500 hover:bg-brand-400 disabled:opacity-50"
              >
                <Save className="size-3.5" />
                <span>{saving ? "Saving..." : "Save Page SEO"}</span>
              </button>
            </div>

            <div className="p-6 rounded-2xl bg-[#090e17] border border-white/10 space-y-4">
              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1.5">
                  Meta Title ({currentPage.title.length} chars)
                </label>
                <input
                  type="text"
                  value={currentPage.title}
                  onChange={(e) => updateCurrentPage({ title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-sm text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1.5">
                  Meta Description ({currentPage.description.length} chars)
                </label>
                <textarea
                  rows={3}
                  value={currentPage.description}
                  onChange={(e) => updateCurrentPage({ description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-sm text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1.5">
                  Keywords (comma-separated)
                </label>
                <input
                  type="text"
                  value={currentPage.keywords.join(", ")}
                  onChange={(e) =>
                    updateCurrentPage({
                      keywords: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-sm text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1">
                  <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1.5">
                    Robots Index
                  </label>
                  <select
                    value={currentPage.robotsIndex}
                    onChange={(e) =>
                      updateCurrentPage({
                        robotsIndex: e.target.value as "index" | "noindex",
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="index" className="bg-[#090e17]">index</option>
                    <option value="noindex" className="bg-[#090e17]">noindex</option>
                  </select>
                </div>

                <div className="sm:col-span-1">
                  <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1.5">
                    Robots Follow
                  </label>
                  <select
                    value={currentPage.robotsFollow}
                    onChange={(e) =>
                      updateCurrentPage({
                        robotsFollow: e.target.value as "follow" | "nofollow",
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="follow" className="bg-[#090e17]">follow</option>
                    <option value="nofollow" className="bg-[#090e17]">nofollow</option>
                  </select>
                </div>

                <div className="sm:col-span-1">
                  <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1.5">
                    Schema Type
                  </label>
                  <select
                    value={currentPage.schemaType}
                    onChange={(e) =>
                      updateCurrentPage({ schemaType: e.target.value as SeoSchemaType })
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-brand-500"
                  >
                    {SCHEMA_TYPES.map((st) => (
                      <option key={st} value={st} className="bg-[#090e17]">
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1.5">
                  Canonical URL
                </label>
                <input
                  type="text"
                  value={currentPage.canonicalUrl}
                  onChange={(e) => updateCurrentPage({ canonicalUrl: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-sm text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1.5">
                    OG Title
                  </label>
                  <input
                    type="text"
                    value={currentPage.ogTitle}
                    onChange={(e) => updateCurrentPage({ ogTitle: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-sm text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1.5">
                    OG Image URL
                  </label>
                  <input
                    type="text"
                    value={currentPage.ogImage}
                    onChange={(e) => updateCurrentPage({ ogImage: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-sm text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1.5 flex items-center gap-1.5">
                  <Code2 className="size-3.5 text-brand-400" />
                  <span>JSON-LD Structured Data</span>
                </label>
                <textarea
                  rows={6}
                  value={currentPage.customJsonLd}
                  onChange={(e) => updateCurrentPage({ customJsonLd: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs font-mono text-zinc-200 focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>
          </div>

          {/* Right: SERP Preview & SEO Audit */}
          <div className="lg:col-span-5 space-y-5">
            {/* Google SERP Preview */}
            <div className="p-6 rounded-2xl bg-[#090e17] border border-white/10 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono text-brand-400 uppercase tracking-wider">
                <Globe className="size-4" />
                <span>Google Search Preview</span>
              </div>
              <div className="p-4 rounded-xl bg-white text-black space-y-1">
                <div className="text-xs text-neutral-600 truncate">
                  {currentPage.canonicalUrl || `https://norvalor.com${currentPage.path}`}
                </div>
                <div className="text-lg font-medium text-[#1a0dab] leading-snug line-clamp-1">
                  {currentPage.title || "Page Title"}
                </div>
                <div className="text-xs text-neutral-700 leading-relaxed line-clamp-2">
                  {currentPage.description || "Meta description preview..."}
                </div>
              </div>
            </div>

            {/* SEO Health Score */}
            <div className="p-6 rounded-2xl bg-[#090e17] border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-zinc-400 uppercase tracking-wider">
                  SEO Audit Score
                </span>
                <span
                  className={cn(
                    "font-mono text-sm font-bold px-2.5 py-0.5 rounded-full border",
                    audit.score >= 80
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                      : "bg-brand-500/10 text-brand-400 border-brand-500/30"
                  )}
                >
                  {audit.score}%
                </span>
              </div>

              <div className="space-y-2.5">
                {audit.checks.map((c) => (
                  <div
                    key={c.label}
                    className="flex items-center justify-between text-xs py-1.5 border-b border-white/[0.05] last:border-0"
                  >
                    <div className="flex items-center gap-2 text-zinc-300">
                      {c.pass ? (
                        <CheckCircle2 className="size-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="size-3.5 text-amber-400 shrink-0" />
                      )}
                      <span>{c.label}</span>
                    </div>
                    <span className="font-mono text-[11px] text-zinc-500">{c.detail}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-6 sm:p-8 rounded-2xl bg-[#090e17] border border-white/10 space-y-5 max-w-3xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1.5">
                Site Name
              </label>
              <input
                type="text"
                value={settings.siteName}
                onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-sm text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1.5">
                Site URL
              </label>
              <input
                type="text"
                value={settings.siteUrl}
                onChange={(e) => setSettings({ ...settings, siteUrl: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-sm text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1.5">
              robots.txt Content
            </label>
            <textarea
              rows={6}
              value={settings.robotsTxt}
              onChange={(e) => setSettings({ ...settings, robotsTxt: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs font-mono text-zinc-200 focus:outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1.5">
              llm.txt Content
            </label>
            <textarea
              rows={6}
              value={settings.llmTxt ?? ""}
              onChange={(e) => setSettings({ ...settings, llmTxt: e.target.value })}
              placeholder="Leave empty to auto-generate from site content, or enter custom /llm.txt content..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs font-mono text-zinc-200 focus:outline-none focus:border-brand-500 placeholder:text-zinc-600"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2.5 text-sm text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.sitemapEnabled}
                onChange={(e) =>
                  setSettings({ ...settings, sitemapEnabled: e.target.checked })
                }
                className="accent-brand-500 size-4"
              />
              <span>Enable /sitemap.xml generation</span>
            </label>

            <button
              onClick={handleSaveGlobal}
              disabled={saving || !isFirebaseConfigured}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold text-black bg-brand-500 hover:bg-brand-400 disabled:opacity-50"
            >
              <Save className="size-3.5" />
              <span>{saving ? "Saving..." : "Save Global Settings"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
