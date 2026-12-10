"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FileEdit,
  Search,
  Inbox,
  CheckCircle2,
  ArrowUpRight,
  Globe,
  KeyRound,
} from "lucide-react";
import { useAdminAuth } from "@/components/AdminAuthProvider";
import { isFirebaseConfigured } from "@/lib/firebase";
import {
  DEFAULT_SEO_PAGES,
  getAllSeoPages,
} from "@/lib/seoConfig";
import { getEnquiries, type Enquiry } from "@/lib/enquiries";

export default function AdminOverviewPage() {
  const { user, changePassword } = useAdminAuth();
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [seoCount, setSeoCount] = useState(DEFAULT_SEO_PAGES.length);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const [pwStatus, setPwStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    getEnquiries()
      .then(setEnquiries)
      .catch(() => {});
    getAllSeoPages()
      .then((pages) => setSeoCount(pages.length))
      .catch(() => {});
  }, []);

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwStatus(null);
    if (newPassword.length < 6) {
      setPwStatus({ ok: false, msg: "New password must be at least 6 characters." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwStatus({ ok: false, msg: "New passwords do not match." });
      return;
    }
    setPwSaving(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPwStatus({ ok: true, msg: "Admin password updated successfully." });
    } catch (err: unknown) {
      setPwStatus({
        ok: false,
        msg: err instanceof Error ? err.message : "Failed to update password.",
      });
    } finally {
      setPwSaving(false);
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
      </div>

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

      {/* Change Admin Password */}
      <div className="p-6 rounded-2xl bg-[#090e17] border border-white/10 max-w-xl">
        <div className="flex items-center gap-2 text-xs font-mono text-brand-400 uppercase tracking-wider mb-1">
          <KeyRound className="size-4" />
          <span>Admin Account Security</span>
        </div>
        <h2 className="font-display text-lg font-bold text-white">
          Change Login Password
        </h2>
        <p className="text-xs text-zinc-400 mt-1 mb-4">
          Signed in as <span className="font-mono text-zinc-200">{user?.email ?? "Admin"}</span>
        </p>

        <form onSubmit={handlePasswordUpdate} className="space-y-3">
          <div>
            <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
              Current Password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              className="w-full px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/10 text-sm text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="w-full px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/10 text-sm text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                className="w-full px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/10 text-sm text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          {pwStatus && (
            <p
              className={`text-xs font-mono px-3 py-2 rounded-lg border ${
                pwStatus.ok
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                  : "bg-red-500/10 border-red-500/30 text-red-400"
              }`}
            >
              {pwStatus.msg}
            </p>
          )}

          <button
            type="submit"
            disabled={pwSaving || !isFirebaseConfigured || !user}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold text-black bg-brand-500 hover:bg-brand-400 disabled:opacity-50 transition-all"
          >
            <KeyRound className="size-3.5" />
            <span>{pwSaving ? "Updating..." : "Update Password"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
