"use client";

import Link from "next/link";
import { ArrowLeft, Shield, FileCheck } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useSiteContent } from "@/components/SiteContentProvider";

export default function LegalPageClient({ type }: { type: "privacy" | "terms" }) {
  const content = useSiteContent();
  const page = type === "privacy" ? content.privacy : content.terms;
  const Icon = type === "privacy" ? Shield : FileCheck;

  return (
    <main className="min-h-screen bg-[#F5F7FA] text-[#121212] dark:bg-[#06090e] dark:text-[#f1f4f9] transition-colors duration-300">
      <Navbar />

      <div className="max-w-4xl mx-auto px-6 lg:px-8 pt-36 sm:pt-44 pb-20">
        {/* Back Link */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-mono text-neutral-500 hover:text-brand-500 transition-colors mb-8"
        >
          <ArrowLeft className="size-3.5" />
          <span>BACK TO HOME</span>
        </Link>

        {/* Header */}
        <div className="pb-8 border-b border-neutral-200 dark:border-white/10 mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-600 dark:text-brand-400 text-xs font-mono mb-4">
            <Icon className="size-3.5" />
            <span>{page.badge}</span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-neutral-900 dark:text-white">
            {page.title}
          </h1>

          <p className="mt-3 text-sm sm:text-base text-neutral-600 dark:text-zinc-400 font-mono">
            {page.lastUpdated}
          </p>
        </div>

        {/* Content Sections */}
        <div className="prose prose-neutral dark:prose-invert max-w-none text-neutral-700 dark:text-zinc-300 space-y-8 text-sm sm:text-base leading-relaxed">
          {page.sections.map((section, idx) => (
            <section key={idx}>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white mb-3">
                {section.heading}
              </h2>
              <div className="space-y-3 whitespace-pre-line">
                {section.body}
              </div>
            </section>
          ))}
        </div>
      </div>

      <Footer />
    </main>
  );
}
