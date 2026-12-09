'use client';

import React, { useState, useEffect } from 'react';
import { seoService } from '@/services/seo.service';
import Link from 'next/link';
import { ArrowRight, BarChart2, Edit3, Globe, Activity, Link as LinkIcon, FileText } from 'lucide-react';

export default function SeoDashboardPage() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const loaded = await seoService.getSeoEntries();
        const stats = seoService.calculateAnalytics(loaded);
        setAnalytics(stats);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const features = [
    {
      title: 'Pages & Meta Editor',
      description: 'Audit and update SEO metadata, titles, descriptions, and OpenGraph tags.',
      icon: Edit3,
      href: '/admin/seo/pages',
      color: 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
    },
    {
      title: 'Performance Audit',
      description: 'Test Core Web Vitals and load speeds using Google PageSpeed Insights.',
      icon: Activity,
      href: '/admin/seo/audit',
      color: 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400'
    },
    {
      title: 'Redirects Manager',
      description: 'Set up 301 and 302 URL redirects to preserve SEO juice.',
      icon: LinkIcon,
      href: '/admin/seo/redirects',
      color: 'bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400'
    },
    {
      title: 'Global SEO Tools',
      description: 'Generate XML sitemaps, robots.txt, and configure site-wide settings.',
      icon: Globe,
      href: '/admin/seo/tools',
      color: 'bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400'
    },
    {
      title: 'Analytics Insights',
      description: 'Deep dive into your Search Console data and traffic reports.',
      icon: BarChart2,
      href: '/admin/seo/analytics',
      color: 'bg-rose-50 text-rose-600 dark:bg-rose-900/20 dark:text-rose-400'
    }
  ];

  return (
    <div className="p-6 md:p-10 animate-fade-in space-y-8 text-left">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white mb-1">SEO Command Center</h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Monitor site health, optimize metadata, and run speed audits across your entire infrastructure.
        </p>
      </div>

      {/* Global Analytics Overview */}
      {loading ? (
        <div className="h-24 rounded-lg bg-zinc-100 dark:bg-zinc-900/60 animate-pulse" />
      ) : analytics ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Overall SEO Score', value: `${analytics.score}%`, color: analytics.score >= 70 ? 'text-green-500' : analytics.score >= 40 ? 'text-yellow-500' : 'text-red-500' },
            { label: 'Missing Titles', value: analytics.missingTitle, color: analytics.missingTitle > 0 ? 'text-red-500' : 'text-green-500' },
            { label: 'Missing Descriptions', value: analytics.missingDesc, color: analytics.missingDesc > 0 ? 'text-amber-500' : 'text-green-500' },
            { label: 'No-Index Pages', value: analytics.noIndex, color: analytics.noIndex > 0 ? 'text-yellow-500' : 'text-green-500' },
          ].map(card => (
            <div key={card.label} className="bg-zinc-50/60 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 rounded-lg p-5 shadow-xs">
              <p className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">{card.label}</p>
              <p className={`text-3xl font-extrabold ${card.color}`}>{card.value}</p>
            </div>
          ))}
        </div>
      ) : null}

      {/* Tool Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
        {features.map((feature, idx) => (
          <Link key={idx} href={feature.href} className="group flex flex-col bg-zinc-50/50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800/80 rounded-lg p-6 hover:shadow-md hover:border-zinc-300 dark:hover:border-zinc-700 transition-all cursor-pointer">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-5 ${feature.color}`}>
              <feature.icon size={24} />
            </div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-2 group-hover:text-[#174c66] dark:group-hover:text-sky-400 transition-colors">
              {feature.title}
            </h3>
            <p className="text-zinc-500 dark:text-zinc-400 text-xs flex-1 leading-relaxed">
              {feature.description}
            </p>
            <div className="mt-6 flex items-center text-xs font-bold text-zinc-900 dark:text-white group-hover:text-[#174c66] dark:group-hover:text-sky-400 transition-colors">
              Open Module <ArrowRight size={14} className="ml-1.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
