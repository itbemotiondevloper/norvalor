"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FileEdit,
  Search,
  Inbox,
  Database,
  CheckCircle2,
  ArrowUpRight,
  Globe,
} from "lucide-react";
import { isFirebaseConfigured } from "@/lib/firebase";
import { DEFAULT_SITE_CONTENT, saveSiteContent } from "@/lib/siteContent";
import {
  DEFAULT_SEO_PAGES,
  DEFAULT_SEO_SETTINGS,
  getAllSeoPages,
  saveSeoGlobalSettings,
  saveSeoPage,
} from "@/lib/seoConfig";
import { getEnquiries, type Enquiry } from "@/lib/enquiries";

export default function AdminOverviewPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [seoCount, setSeoCount] = useState(DEFAULT_SEO_PAGES.length);
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    getEnquiries()
      .then(setEnquiries)
      .catch(() => {});
    getAllSeoPages()
      .then((pages) => setSeoCount(pages.length))
      .catch(() => {});
  }, []);

  const handleSeedDatabase = async () => {
    setSeeding(true);
    setSeedMessage(null);
    try {
      await saveSiteContent(DEFAULT_SITE_CONTENT);
      await Promise.all(DEFAULT_SEO_PAGES.map((page) => saveSeoPage(page)));
      await saveSeoGlobalSettings(DEFAULT_SEO_SETTINGS);
      setSeedMessage(
        "Seeded site_content/main, seo_pages (/, /privacy, /terms), and seo_settings/global into Firestore."
      );
    } catch (err: unknown) {
      setSeedMessage(
        err instanceof Error ? err.message : "Failed to seed Firestore."
      );
    } finally {
      setSeeding(false);
    }
  };

  const newEnquiries = enquiries.filter((e) => e.status === "new").length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/[0.08]">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-brand-400">
            NORVALOR CONTROL CENTER
          </span>
          <h1 className="font-display text-3xl font-bold text-white mt-1">
            Admin Overview
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Edit website copy, manage SEO metadata &amp; sitemaps, and review client enquiries.
          </p>
        </div>

        <button
          onClick={handleSeedDatabase}
          disabled={seeding || !isFirebaseConfigured}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold text-black bg-brand-500 hover:bg-brand-400 disabled:opacity-50 transition-all shrink-0"
        >
          <Database className="size-4" />
          <span>{seeding ? "Seeding Firestore..." : "Seed Current Data to Firestore"}</span>
        </button>
      </div>

      {seedMessage && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-2.5">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{seedMessage}</span>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Link
          href="/admin/content"
          className="group p-6 rounded-2xl bg-[#090e17] border border-white/10 hover:border-brand-500/40 transition-all"
        >
          <div className="flex items-center justify-between text-zinc-400 mb-4">
            <FileEdit className="size-5 text-brand-500" />
            <ArrowUpRight className="size-4 group-hover:text-brand-500 transition-colors" />
          </div>
          <div className="font-display text-2xl font-bold text-white">10 Sections</div>
          <p className="text-xs text-zinc-400 mt-1">
            Hero, Ticker, Capabilities, Who We Serve, Process, Pricing, Readiness, Benefits &amp; Footer.
          </p>
        </Link>

        <Link
          href="/admin/seo"
          className="group p-6 rounded-2xl bg-[#090e17] border border-white/10 hover:border-brand-500/40 transition-all"
        >
          <div className="flex items-center justify-between text-zinc-400 mb-4">
            <Search className="size-5 text-brand-500" />
            <ArrowUpRight className="size-4 group-hover:text-brand-500 transition-colors" />
          </div>
          <div className="font-display text-2xl font-bold text-white">{seoCount} SEO Pages</div>
          <p className="text-xs text-zinc-400 mt-1">
            Meta tags, Open Graph, JSON-LD schema, robots.txt, and sitemap.xml.
          </p>
        </Link>

        <Link
          href="/admin/enquiries"
          className="group p-6 rounded-2xl bg-[#090e17] border border-white/10 hover:border-brand-500/40 transition-all"
        >
          <div className="flex items-center justify-between text-zinc-400 mb-4">
            <Inbox className="size-5 text-brand-500" />
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-brand-500/10 text-brand-400 border border-brand-500/20">
              {newEnquiries} new
            </span>
          </div>
          <div className="font-display text-2xl font-bold text-white">
            {enquiries.length} Enquiries
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Consultation requests submitted from the website contact form.
          </p>
        </Link>
      </div>

      {/* Live SEO Endpoints */}
      <div className="p-6 rounded-2xl bg-[#090e17] border border-white/10">
        <div className="flex items-center gap-2 text-xs font-mono text-brand-400 uppercase tracking-wider mb-3">
          <Globe className="size-4" />
          <span>Live SEO Endpoints</span>
        </div>
        <div className="flex flex-wrap gap-3 text-xs font-mono">
          <a
            href="/sitemap.xml"
            target="_blank"
            className="px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/10 text-zinc-300 hover:text-brand-400 hover:border-brand-500/40 transition-colors"
          >
            /sitemap.xml ↗
          </a>
          <a
            href="/robots.txt"
            target="_blank"
            className="px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/10 text-zinc-300 hover:text-brand-400 hover:border-brand-500/40 transition-colors"
          >
            /robots.txt ↗
          </a>
        </div>
      </div>
    </div>
  );
}
