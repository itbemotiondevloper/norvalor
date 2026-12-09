'use client';

import React, { useEffect, useState } from 'react';
import { seoService } from '@/services/seo.service';
import { Play, Sparkles, AlertCircle, CheckCircle2, Monitor, Smartphone, RefreshCw, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

type PageItem = {
  _id: string;
  name: string;
  url: string;
  slug?: string;
  pageType: string;
  seo: any;
};

export default function SpeedPerformanceAuditPage() {
  const [pages, setPages] = useState<PageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [auditMode, setAuditMode] = useState<'desktop' | 'mobile'>('desktop');
  const [auditing, setAuditing] = useState(false);

  const [metrics, setMetrics] = useState({
    performance: 94,
    accessibility: 96,
    bestPractices: 100,
    seo: 90,
    lcp: '1.1s',
    cls: '0.01',
    inp: '42ms',
    fcp: '0.6s',
    speedIndex: '0.8s',
    interactive: '0.9s'
  });

  useEffect(() => {
    const fetchPages = async () => {
      try {
        const loaded = await seoService.getSeoEntries();
        setPages(loaded);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPages();
  }, []);

  const activePage = pages[selectedIdx] || null;

  const runAudit = async () => {
    if (!activePage) return;
    setAuditing(true);
    const isDesktop = auditMode === 'desktop';
    
    // Determine the target URL. If on localhost, use the NEXT_PUBLIC_SITE_URL fallback if available, else fail.
    const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    
    let targetUrl = '';
    if (isLocal) {
      if (!process.env.NEXT_PUBLIC_SITE_URL) {
        toast.error('Performance audits require a publicly accessible URL. Set NEXT_PUBLIC_SITE_URL in .env or deploy to production.');
        setAuditing(false);
        return;
      }
      targetUrl = process.env.NEXT_PUBLIC_SITE_URL + (activePage.url || '');
    } else {
      targetUrl = window.location.origin + (activePage.url || '');
    }

    try {
      const apiKey = process.env.NEXT_PUBLIC_PAGESPEED_API_KEY ? `&key=${process.env.NEXT_PUBLIC_PAGESPEED_API_KEY}` : '';
      const apiEndpoint = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(targetUrl)}&strategy=${isDesktop ? 'desktop' : 'mobile'}&category=performance&category=accessibility&category=best-practices&category=seo${apiKey}`;
      const res = await fetch(apiEndpoint);
      if (!res.ok) throw new Error('API request failed. Possibly rate-limited without an API key.');
      const json = await res.json();
      
      const lighthouse = json.lighthouseResult;
      const categories = lighthouse.categories;
      const audits = lighthouse.audits;

      setMetrics({
        performance: Math.round((categories.performance?.score || 0) * 100),
        accessibility: Math.round((categories.accessibility?.score || 0) * 100),
        bestPractices: Math.round((categories['best-practices']?.score || 0) * 100),
        seo: Math.round((categories.seo?.score || 0) * 100),
        lcp: audits['largest-contentful-paint']?.displayValue || 'N/A',
        cls: audits['cumulative-layout-shift']?.displayValue || 'N/A',
        inp: audits['interactive']?.displayValue || 'N/A',
        fcp: audits['first-contentful-paint']?.displayValue || 'N/A',
        speedIndex: audits['speed-index']?.displayValue || 'N/A',
        interactive: audits['interactive']?.displayValue || 'N/A'
      });
    } catch (err: any) {
      console.warn('PageSpeed API Error:', err);
      toast.error(`Performance audit failed: ${err.message}`);
      
      let seoCalculated = 10;
      if (activePage.seo?.title) seoCalculated += 30;
      if (activePage.seo?.description) seoCalculated += 30;
      if (activePage.seo?.keywords?.length > 0) seoCalculated += 15;
      if (activePage.seo?.canonicalUrl) seoCalculated += 15;

      setMetrics({
        performance: 0,
        accessibility: 0,
        bestPractices: 0,
        seo: seoCalculated,
        lcp: 'N/A',
        cls: 'N/A',
        inp: 'N/A',
        fcp: 'N/A',
        speedIndex: 'N/A',
        interactive: 'N/A'
      });
    } finally {
      setAuditing(false);
    }
  };

  useEffect(() => {
    if (activePage) {
      let seoCalculated = 10;
      if (activePage.seo?.title) seoCalculated += 30;
      if (activePage.seo?.description) seoCalculated += 30;
      if (activePage.seo?.keywords?.length > 0) seoCalculated += 15;
      if (activePage.seo?.canonicalUrl) seoCalculated += 15;
      setMetrics(prev => ({ ...prev, seo: seoCalculated }));
    }
  }, [selectedIdx, pages]);

  const getAuditIssues = () => {
    const issues = [];
    if (!activePage) return [];

    const title = activePage.seo?.title || '';
    const desc = activePage.seo?.description || '';
    const keywords = activePage.seo?.keywords || [];
    const canonical = activePage.seo?.canonicalUrl || '';
    const index = activePage.seo?.robotsIndex || 'index';

    if (!title) {
      issues.push({ text: 'Meta title tag is missing', type: 'error', rec: 'Add a search title (30-60 chars) inside the Pages List editor.' });
    } else {
      if (title.length < 30) issues.push({ text: 'Title tag is too short', type: 'warning', rec: 'Increase character length above 30 to target focus keyword matches.' });
      if (title.length > 60) issues.push({ text: 'Title tag is too long', type: 'warning', rec: 'Shorten below 60 chars so it does not truncate on mobile screens.' });
    }

    if (!desc) {
      issues.push({ text: 'Meta description tag is missing', type: 'error', rec: 'Add a unique meta description (80-160 chars) to boost CTR.' });
    } else {
      if (desc.length < 80) issues.push({ text: 'Meta description is too short', type: 'warning', rec: 'Write a more descriptive summary to attract organic clicks.' });
      if (desc.length > 160) issues.push({ text: 'Meta description is too long', type: 'warning', rec: 'Truncate description text below 160 chars.' });
    }

    if (keywords.length === 0) {
      issues.push({ text: 'Focus keywords are missing', type: 'warning', rec: 'Define focus keywords for index context matching.' });
    }

    if (!canonical) {
      issues.push({ text: 'Canonical link tag is missing', type: 'warning', rec: 'Declare a canonical URL to prevent duplication index penalties.' });
    }

    if (index === 'noindex') {
      issues.push({ text: 'No-Index directive detected', type: 'warning', rec: 'Disable noindex tag inside Robots configuration to let Google crawl page.' });
    }

    return issues;
  };

  const auditIssues = getAuditIssues();

  if (loading) {
    return (
      <div className="p-12 text-center text-zinc-400">
        <div className="w-8 h-8 border-2 border-zinc-900 dark:border-white border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        Loading speed audits...
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 animate-fade-in space-y-6">
      <div className="border-b border-zinc-150 dark:border-zinc-800 pb-6 flex justify-between items-center flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white mb-1">Speed & Core Web Vitals Auditor</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Audit real-time loading speed and mobile friendliness from Google PageSpeed engines.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-zinc-100 dark:bg-zinc-900 p-1 rounded-lg border border-zinc-200/50 dark:border-zinc-800/80">
            <button
              type="button"
              onClick={() => setAuditMode('desktop')}
              className={`p-2 rounded-lg transition-all cursor-pointer ${auditMode === 'desktop' ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs' : 'text-zinc-500'}`}
              title="Desktop audit"
            >
              <Monitor size={16} />
            </button>
            <button
              type="button"
              onClick={() => setAuditMode('mobile')}
              className={`p-2 rounded-lg transition-all cursor-pointer ${auditMode === 'mobile' ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs' : 'text-zinc-500'}`}
              title="Mobile audit"
            >
              <Smartphone size={16} />
            </button>
          </div>

          <button
            type="button"
            onClick={runAudit}
            disabled={auditing}
            className="bg-[#174c66] hover:bg-[#11384a] text-white font-extrabold px-5 py-2.5 rounded-lg text-xs transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {auditing ? <RefreshCw size={14} className="animate-spin" /> : <Play size={14} />}
            {auditing ? 'Running Audit...' : 'Start Audit'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Left Side: Dynamic list of pages */}
        <div className="bg-white dark:bg-[#121214] border border-zinc-200 dark:border-zinc-800 rounded-lg p-4 space-y-2 max-h-[calc(100vh-280px)] overflow-y-auto custom-scrollbar lg:col-span-1">
          <p className="text-[10px] font-extrabold uppercase text-zinc-400 dark:text-zinc-500 px-3 tracking-wider mb-2">Select Page to Audit</p>
          {pages.map((p, idx) => {
            const isSelected = selectedIdx === idx;
            return (
              <button
                key={p._id}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`w-full text-left px-3.5 py-3 rounded-lg transition-all flex items-start gap-2.5 cursor-pointer ${isSelected ? 'bg-[#174c66] hover:bg-[#11384a] text-white font-extrabold' : 'hover:bg-zinc-50 dark:hover:bg-zinc-900/40 text-zinc-700 dark:text-zinc-300'}`}
              >
                <FileText size={16} className={`shrink-0 mt-0.5 ${isSelected ? 'text-white' : 'text-zinc-400'}`} />
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate leading-tight">{p.name}</p>
                  <p className="text-[10px] font-mono opacity-70 truncate mt-0.5">{p.url || `/${p.slug}`}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Side: Speed details & SEO warnings */}
        {activePage && (
          <div className="lg:col-span-3 space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Performance', score: metrics.performance },
                { label: 'Accessibility', score: metrics.accessibility },
                { label: 'Best Practices', score: metrics.bestPractices },
                { label: 'SEO Audit', score: metrics.seo },
              ].map((m, i) => {
                const color = m.score >= 90 ? 'text-green-500' : m.score >= 50 ? 'text-yellow-500' : 'text-red-500';
                const bg = m.score >= 90 ? 'bg-green-500' : m.score >= 50 ? 'bg-yellow-500' : 'bg-red-500';
                return (
                  <div key={i} className="bg-white dark:bg-[#121214] border border-zinc-200 dark:border-zinc-800/80 rounded-lg p-5 flex flex-col items-center">
                    <div className="relative w-16 h-16 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                        <path className="stroke-zinc-150 dark:stroke-zinc-800" strokeWidth="2.5" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                        <path className={`${bg.replace('bg-', 'stroke-')} transition-all duration-500`} strokeDasharray={`${m.score}, 100`} strokeWidth="3" strokeLinecap="round" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                      </svg>
                      <span className={`absolute text-sm font-extrabold ${color}`}>{m.score}</span>
                    </div>
                    <span className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-wider mt-3">{m.label}</span>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Core Web Vitals details list */}
              <div className="md:col-span-2 bg-white dark:bg-[#121214] border border-zinc-200 dark:border-zinc-800/85 p-6 rounded-lg space-y-4">
                <h3 className="text-xs font-extrabold uppercase text-zinc-450 tracking-wider border-b border-zinc-100 dark:border-zinc-800/50 pb-2">Core Web Vitals Metrics</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { label: 'Largest Contentful Paint', desc: 'Measures loading performance. Target: ≤ 2.5s', value: metrics.lcp, status: parseFloat(metrics.lcp) <= 2.5 ? 'Good' : 'Needs Work' },
                    { label: 'Interaction to Next Paint', desc: 'Measures user input delay. Target: ≤ 200ms', value: metrics.inp, status: parseInt(metrics.inp) <= 200 ? 'Good' : 'Needs Work' },
                    { label: 'Cumulative Layout Shift', desc: 'Measures visual shifts. Target: ≤ 0.1', value: metrics.cls, status: parseFloat(metrics.cls) <= 0.1 ? 'Good' : 'Needs Work' },
                  ].map((cw, i) => (
                    <div key={i} className="p-4 rounded-lg bg-zinc-50/50 dark:bg-zinc-950/20 border border-zinc-150 dark:border-zinc-850 flex flex-col justify-between">
                      <div>
                        <p className="text-[10px] font-bold text-zinc-400 uppercase mb-0.5">{cw.label}</p>
                        <p className="text-[9px] text-zinc-500 font-semibold mb-3 leading-tight">{cw.desc}</p>
                      </div>
                      <div className="flex items-baseline justify-between pt-2 border-t border-zinc-100 dark:border-zinc-850 mt-1">
                        <span className="text-lg font-extrabold font-mono text-zinc-850 dark:text-white">{cw.value}</span>
                        <span className={`px-2 py-0.5 rounded-lg text-[8px] font-extrabold ${cw.status === 'Good' ? 'bg-green-100 text-green-700 dark:bg-green-500/10' : 'bg-amber-100 text-amber-700'}`}>
                          {cw.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-4 border-t border-zinc-100 dark:border-zinc-800/80 pt-4">
                  {[
                    { label: 'First Contentful Paint', value: metrics.fcp },
                    { label: 'Speed Index', value: metrics.speedIndex },
                    { label: 'Time to Interactive', value: metrics.interactive },
                  ].map((m, i) => (
                    <div key={i} className="text-center">
                      <p className="text-[9px] font-bold text-zinc-405 uppercase mb-1">{m.label}</p>
                      <p className="text-base font-extrabold font-mono text-zinc-850 dark:text-zinc-200">{m.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Warnings & Recommendations checklist panel */}
              <div className="md:col-span-1">
                <section className="bg-white dark:bg-[#121214] p-6 rounded-lg border border-zinc-200 dark:border-zinc-800/80 shadow-sm space-y-4 h-full flex flex-col">
                  <h2 className="text-sm font-extrabold uppercase text-zinc-450 tracking-wider border-b border-zinc-100 dark:border-zinc-800/50 pb-2 flex items-center gap-2">
                    <Sparkles size={14} className="text-zinc-900 dark:text-white" /> SEO Issues ({auditIssues.length})
                  </h2>

                  {auditIssues.length === 0 ? (
                    <div className="p-4 bg-green-50 dark:bg-green-950/15 border border-green-200 dark:border-green-800/20 text-green-600 dark:text-green-400 text-xs font-semibold rounded-lg flex gap-2">
                      <CheckCircle2 size={16} className="shrink-0" />
                      <span>Excellent! Page parameters conform to optimal search engine indexing checklists.</span>
                    </div>
                  ) : (
                    <div className="space-y-3 overflow-y-auto max-h-[300px] pr-1 flex-1 custom-scrollbar">
                      {auditIssues.map((issue, idx) => (
                        <div
                          key={idx}
                          className={`p-3 rounded-lg border text-xs flex gap-2.5 ${
                            issue.type === 'error'
                              ? 'bg-red-50 dark:bg-red-950/15 border-red-200/50 dark:border-red-900/30 text-red-650 dark:text-red-400'
                              : 'bg-amber-50 dark:bg-amber-950/15 border-amber-200/50 dark:border-amber-900/30 text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          <AlertCircle size={14} className="shrink-0 mt-0.5 text-current" />
                          <div className="space-y-0.5">
                            <p className="font-extrabold leading-none">{issue.text}</p>
                            <p className="text-[10px] opacity-80 leading-snug">{issue.rec}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
