import React from 'react';
import Link from 'next/link';
import { AlertCircle, AlertTriangle, CheckCircle2, Gauge } from 'lucide-react';
import { getSeoChecks, getSeoScore, type SeoForm } from '@/lib/seo';
import { SEO_ADMIN_ROUTES } from '@/features/Admin/Seo/routes';

const scoreTone = (score: number) =>
  score >= 90 ? 'text-green-600 dark:text-green-400' : score >= 60 ? 'text-amber-600 dark:text-amber-400' : 'text-red-600 dark:text-red-400';

/** Live on-page score and recommendations computed from the form (not simulated). */
export default function SeoChecks({ seo }: { seo: SeoForm }) {
  const checks = getSeoChecks(seo);
  const score = getSeoScore(checks);
  const issues = checks.filter((c) => !c.passed);

  return (
    <section className="space-y-5 rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800/80 dark:bg-[#121214]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white">SEO Score &amp; Recommendations</h2>
        <Link
          href={SEO_ADMIN_ROUTES.audit}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3.5 py-1.5 text-xs font-bold text-zinc-700 transition-all duration-200 hover:border-[#174c66] hover:text-[#174c66] dark:border-zinc-700 dark:text-zinc-300"
        >
          <Gauge size={13} /> Run PageSpeed audit
        </Link>
      </div>

      <div className="flex items-center gap-4 rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
        <p className={`text-4xl font-extrabold ${scoreTone(score)}`} aria-label={`SEO score ${score} out of 100`}>
          {score}
        </p>
        <p className="text-xs font-medium leading-relaxed text-zinc-500 dark:text-zinc-400">
          On-page score out of 100 from title, description, keywords, canonical, share image, schema and indexing. Updates as you type.
        </p>
      </div>

      {issues.length === 0 ? (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-xs font-semibold text-green-700 dark:border-green-800/20 dark:bg-green-950/15 dark:text-green-400">
          <CheckCircle2 size={14} /> Title, description, keywords, social card, schema and indexing all look good.
        </div>
      ) : (
        <ul className="space-y-2">
          {issues.map((issue) => {
            const isError = issue.severity === 'error';
            const Icon = isError ? AlertCircle : AlertTriangle;
            return (
              <li
                key={issue.id}
                className={`flex items-center gap-2.5 rounded-lg border p-3 text-xs font-semibold ${
                  isError
                    ? 'border-red-200/60 bg-red-50 text-red-700 dark:border-red-900/30 dark:bg-red-950/15 dark:text-red-400'
                    : 'border-amber-200/60 bg-amber-50 text-amber-700 dark:border-amber-900/30 dark:bg-amber-950/15 dark:text-amber-400'
                }`}
              >
                <Icon size={14} className="shrink-0" />
                {issue.label}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
