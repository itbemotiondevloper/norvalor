'use client';

import React, { useEffect, useState } from 'react';
import { seoService, SITEMAP_FILENAMES } from '@/services/seo.service';
import { settingsService } from '@/services/settings.service';
import { FileText, Save, RefreshCw, Bot, Sparkles, ExternalLink, ShieldCheck, MapPin, Globe } from 'lucide-react';
import toast from 'react-hot-toast';
import { div } from 'three/src/nodes/math/OperatorNode.js';

export default function SeoTools() {
  const [sitemapInfo, setSitemapInfo] = useState<any>(null);
  const [generating, setGenerating] = useState(false);

  const [robotsTxt, setRobotsTxt] = useState('');
  const [savingRobots, setSavingRobots] = useState(false);

  const [llmTxt, setLlmTxt] = useState('');
  const [savingLlm, setSavingLlm] = useState(false);
  const [generatingLlm, setGeneratingLlm] = useState(false);

  const [gscVerification, setGscVerification] = useState('');
  const [savingGsc, setSavingGsc] = useState(false);

  // GEO Metadata state
  const [geoEnabled, setGeoEnabled] = useState(true);
  const [geoRegion, setGeoRegion] = useState('IN-GJ');
  const [geoPlacename, setGeoPlacename] = useState('Surat, Gujarat');
  const [geoLatitude, setGeoLatitude] = useState('21.1959');
  const [geoLongitude, setGeoLongitude] = useState('72.7933');
  const [geoRevisitAfter, setGeoRevisitAfter] = useState('7 days');
  const [savingGeo, setSavingGeo] = useState(false);
  const [siteTitle, setSiteTitle] = useState('Aqentiss');

  useEffect(() => {
    fetchSitemapInfo();
    fetchRobots();
    fetchLlmTxt();
    fetchGscVerification();
    fetchGeoSettings();
  }, []);

  const fetchSitemapInfo = async () => {
    try {
      const data = await seoService.getSitemapInfo();
      if (data) setSitemapInfo(data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchRobots = async () => {
    try {
      const text = await seoService.getRobots();
      setRobotsTxt(text);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchLlmTxt = async () => {
    try {
      const text = await seoService.getLlmTxt();
      setLlmTxt(text);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchGscVerification = async () => {
    try {
      const settings = await settingsService.getSettings(true);
      const code = settings.verification?.google || settings.analytics?.googleSiteVerification || '';
      setGscVerification(code);
    } catch (error) {
      console.error(error);
    }
  };

  const saveGsc = async () => {
    setSavingGsc(true);
    try {
      const savingToast = toast.loading('Saving Google Search Console verification...');
      const cleanToken = gscVerification.trim();
      const match = cleanToken.match(/content=["']?([^"'>\s]+)["']?/i);
      let token = (match ? match[1] : cleanToken).trim();
      if (/^google-site-verification\s*[:=]\s*/i.test(token)) {
        token = token.replace(/^google-site-verification\s*[:=]\s*/i, '');
      }
      token = token.replace(/^["']|["']$/g, '').trim();
      const current = await settingsService.getSettings(true);
      await settingsService.saveSettings({
        ...current,
        analytics: {
          ...current.analytics,
          googleSiteVerification: token,
        },
        verification: {
          ...current.verification,
          google: token,
        },
      });
      setGscVerification(token);
      toast.success('Google Search Console verification saved successfully!', { id: savingToast });
    } catch (error) {
      console.error(error);
      toast.error('Failed to save Google Search Console verification');
    } finally {
      setSavingGsc(false);
    }
  };

  const fetchGeoSettings = async () => {
    try {
      const settings = await settingsService.getSettings(true);
      if (settings.branding?.siteTitle) {
        setSiteTitle(settings.branding.siteTitle);
      } else if (settings.branding?.companyName) {
        setSiteTitle(`${settings.branding.companyName} - Enterprise AI & Custom Software Development Firm`);
      }
      if (settings.geo) {
        setGeoEnabled(settings.geo.enabled !== false);
        setGeoRegion(settings.geo.region || 'IN-GJ');
        setGeoPlacename(settings.geo.placename || 'Surat, Gujarat');
        setGeoLatitude(settings.geo.latitude || '21.1959');
        setGeoLongitude(settings.geo.longitude || '72.7933');
        setGeoRevisitAfter(settings.geo.revisitAfter || '7 days');
      }
    } catch (error) {
      console.error(error);
    }
  };

  const saveGeo = async () => {
    setSavingGeo(true);
    try {
      const savingToast = toast.loading('Saving GEO settings...');
      const cleanLat = geoLatitude.trim();
      const cleanLng = geoLongitude.trim();
      const position = cleanLat && cleanLng ? `${cleanLat};${cleanLng}` : '21.1959;72.7933';
      const icbm = cleanLat && cleanLng ? `${cleanLat}, ${cleanLng}` : '21.1959, 72.7933';
      const current = await settingsService.getSettings(true);
      await settingsService.saveSettings({
        ...current,
        geo: {
          enabled: geoEnabled,
          region: geoRegion.trim() || 'IN-GJ',
          placename: geoPlacename.trim() || 'Surat, Gujarat',
          latitude: cleanLat || '21.1959',
          longitude: cleanLng || '72.7933',
          position,
          icbm,
          revisitAfter: geoRevisitAfter.trim() || '7 days',
        },
      });
      toast.success('GEO metadata settings saved successfully!', { id: savingToast });
    } catch (error) {
      console.error(error);
      toast.error('Failed to save GEO settings');
    } finally {
      setSavingGeo(false);
    }
  };

  const generateSitemap = async () => {
    setGenerating(true);
    try {
      const generatingToast = toast.loading('Generating sitemap...');
      const data = await seoService.generateSitemap();
      if (data) setSitemapInfo(data);
      toast.success('Sitemap generated successfully!', { id: generatingToast });
    } catch (error) {
      console.error(error);
      toast.error('Failed to generate sitemap');
    } finally {
      setGenerating(false);
    }
  };

  const saveRobots = async () => {
    setSavingRobots(true);
    try {
      const savingToast = toast.loading('Saving robots.txt...');
      await seoService.saveRobots(robotsTxt);
      toast.success('robots.txt saved successfully!', { id: savingToast });
    } catch (error) {
      console.error(error);
      toast.error('Failed to save robots.txt');
    } finally {
      setSavingRobots(false);
    }
  };

  const saveLlm = async () => {
    setSavingLlm(true);
    try {
      const savingToast = toast.loading('Saving llm.txt...');
      await seoService.saveLlmTxt(llmTxt);
      toast.success('llm.txt saved successfully!', { id: savingToast });
    } catch (error) {
      console.error(error);
      toast.error('Failed to save llm.txt');
    } finally {
      setSavingLlm(false);
    }
  };

  const autoGenerateLlm = async () => {
    setGeneratingLlm(true);
    try {
      const generatingToast = toast.loading('Generating llm.txt...');
      const generated = await seoService.generateDefaultLlmTxt();
      setLlmTxt(generated);
      toast.success('Generated llm.txt from current Solutions & Posts!', { id: generatingToast });
    } catch (error) {
      console.error(error);
      toast.error('Failed to generate llm.txt');
    } finally {
      setGeneratingLlm(false);
    }
  };

  return (
    <div className="p-6 md:p-10 space-y-8 animate-fade-in">
      {/* Google Search Console & Webmaster Verification */}
      <section className="bg-zinc-50 dark:bg-[#121214] border border-zinc-200 dark:border-zinc-800/80 rounded-lg p-8 shadow-sm">
        <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-500/10 text-blue-600 dark:text-blue-400 shadow-sm rounded-lg flex items-center justify-center border border-blue-500/20">
              <ShieldCheck size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">Google Search Console</h2>
                <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider ${gscVerification ? 'bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400'}`}>
                  {gscVerification ? 'Configured' : 'Missing'}
                </span>
              </div>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">
                Site ownership verification code for Google Search Console & Webmaster Tools.
              </p>
            </div>
          </div>

          <a
            href="https://search.google.com/search-console"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-bold hover:bg-zinc-300 dark:hover:bg-zinc-700 transition-colors"
          >
            Open Google Search Console <ExternalLink size={14} />
          </a>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-2">
              Verification Code / HTML Meta Tag
            </label>
            <input
              type="text"
              value={gscVerification}
              onChange={(e) => setGscVerification(e.target.value)}
              placeholder="Paste token (e.g. 4bXz9y...) or full <meta name='google-site-verification' content='...' />"
              className="w-full px-4 py-3 bg-white dark:bg-[#1A1A1D] border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm text-zinc-900 dark:text-white outline-none focus:border-[#174c66] focus:ring-1 focus:ring-[#174c66] shadow-sm font-mono"
            />
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">
              You can paste either the raw verification token or the full HTML tag. It will automatically inject <code className="text-[#0066FF] font-mono text-[11px]">&lt;meta name=&quot;google-site-verification&quot; content=&quot;...&quot; /&gt;</code> into the &lt;head&gt; across all public pages.
            </p>
          </div>

          {gscVerification && (
            <div className="p-3 bg-zinc-100 dark:bg-zinc-900/80 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-mono text-zinc-600 dark:text-zinc-400 overflow-x-auto">
              <span className="text-zinc-400">&lt;</span><span className="text-blue-500">meta</span> <span className="text-amber-500">name</span>=<span className="text-green-500">&quot;google-site-verification&quot;</span> <span className="text-amber-500">content</span>=<span className="text-green-500">&quot;{(() => {
                const raw = gscVerification.trim();
                const m = raw.match(/content=["']?([^"'>\s]+)["']?/i);
                let t = (m ? m[1] : raw).trim();
                if (/^google-site-verification\s*[:=]\s*/i.test(t)) {
                  t = t.replace(/^google-site-verification\s*[:=]\s*/i, '');
                }
                return t.replace(/^["']|["']$/g, '').trim();
              })()}&quot;</span> <span className="text-zinc-400">/&gt;</span>
            </div>
          )}

          <button
            onClick={saveGsc}
            disabled={savingGsc}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#174c66] hover:bg-[#11384a] text-white font-bold px-8 py-3 rounded-lg transition-all duration-200 shadow-sm disabled:opacity-50 cursor-pointer"
          >
            <Save size={16} /> {savingGsc ? 'Saving...' : 'Save Verification Code'}
          </button>
        </div>
      </section>

      {/* Geographic & Local SEO (GEO) Section */}
      <section className="bg-zinc-50 dark:bg-[#121214] border border-zinc-200 dark:border-zinc-800/80 rounded-lg p-8 shadow-sm">
        <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shadow-sm rounded-lg flex items-center justify-center border border-emerald-500/20">
              <MapPin size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">Geographic &amp; Local SEO (GEO)</h2>
                <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider ${geoEnabled ? 'bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400' : 'bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'}`}>
                  {geoEnabled ? 'Active' : 'Disabled'}
                </span>
              </div>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">
                Configure geographic meta tags (<code className="text-[#0066FF] font-mono text-[11px]">DC.title</code>, <code className="text-[#0066FF] font-mono text-[11px]">geo.region</code>, <code className="text-[#0066FF] font-mono text-[11px]">geo.placename</code>, <code className="text-[#0066FF] font-mono text-[11px]">geo.position</code>, <code className="text-[#0066FF] font-mono text-[11px]">ICBM</code>, <code className="text-[#0066FF] font-mono text-[11px]">revisit-after</code>) for regional search engines, mapping scrapers, and local directories.
              </p>
            </div>
          </div>

          <label className="flex items-center gap-3 cursor-pointer select-none">
            <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Enable GEO Tags</span>
            <input
              type="checkbox"
              checked={geoEnabled}
              onChange={(e) => setGeoEnabled(e.target.checked)}
              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
            />
          </label>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-2">
                Region (ISO 3166-2)
              </label>
              <input
                type="text"
                value={geoRegion}
                onChange={(e) => setGeoRegion(e.target.value)}
                placeholder="e.g. IN-GJ or IN-MH"
                className="w-full px-4 py-2.5 bg-white dark:bg-[#1A1A1D] border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm text-zinc-900 dark:text-white outline-none focus:border-[#174c66] focus:ring-1 focus:ring-[#174c66] shadow-sm font-mono"
              />
              <p className="text-[11px] text-zinc-400 mt-1">Country-State code (e.g. IN-GJ = Gujarat, India)</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-2">
                Placename / City
              </label>
              <input
                type="text"
                value={geoPlacename}
                onChange={(e) => setGeoPlacename(e.target.value)}
                placeholder="e.g. Surat, Gujarat"
                className="w-full px-4 py-2.5 bg-white dark:bg-[#1A1A1D] border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm text-zinc-900 dark:text-white outline-none focus:border-[#174c66] focus:ring-1 focus:ring-[#174c66] shadow-sm"
              />
              <p className="text-[11px] text-zinc-400 mt-1">Human-readable city name</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-2">
                Latitude (WGS-84)
              </label>
              <input
                type="text"
                value={geoLatitude}
                onChange={(e) => setGeoLatitude(e.target.value)}
                placeholder="e.g. 21.1959"
                className="w-full px-4 py-2.5 bg-white dark:bg-[#1A1A1D] border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm text-zinc-900 dark:text-white outline-none focus:border-[#174c66] focus:ring-1 focus:ring-[#174c66] shadow-sm font-mono"
              />
              <p className="text-[11px] text-zinc-400 mt-1">Decimal latitude (e.g. 21.1959)</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-2">
                Longitude (WGS-84)
              </label>
              <input
                type="text"
                value={geoLongitude}
                onChange={(e) => setGeoLongitude(e.target.value)}
                placeholder="e.g. 72.7933"
                className="w-full px-4 py-2.5 bg-white dark:bg-[#1A1A1D] border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm text-zinc-900 dark:text-white outline-none focus:border-[#174c66] focus:ring-1 focus:ring-[#174c66] shadow-sm font-mono"
              />
              <p className="text-[11px] text-zinc-400 mt-1">Decimal longitude (e.g. 72.7933)</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-2">
                Revisit-After Frequency
              </label>
              <input
                type="text"
                value={geoRevisitAfter}
                onChange={(e) => setGeoRevisitAfter(e.target.value)}
                placeholder="e.g. 7 days or 2 days"
                className="w-full px-4 py-2.5 bg-white dark:bg-[#1A1A1D] border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm text-zinc-900 dark:text-white outline-none focus:border-[#174c66] focus:ring-1 focus:ring-[#174c66] shadow-sm font-mono"
              />
              <p className="text-[11px] text-zinc-400 mt-1">Crawl hint (e.g. 7 days, 2 days)</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-2">
                Computed geo.position (lat;lng)
              </label>
              <input
                type="text"
                readOnly
                value={`${(geoLatitude || '21.1959').trim()};${(geoLongitude || '72.7933').trim()}`}
                className="w-full px-4 py-2.5 bg-zinc-100 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm text-zinc-600 dark:text-zinc-400 font-mono select-all cursor-default"
              />
              <p className="text-[11px] text-zinc-400 mt-1">Auto-formatted with semicolon</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-2">
                Computed ICBM (lat, lng)
              </label>
              <input
                type="text"
                readOnly
                value={`${(geoLatitude || '21.1959').trim()}, ${(geoLongitude || '72.7933').trim()}`}
                className="w-full px-4 py-2.5 bg-zinc-100 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm text-zinc-600 dark:text-zinc-400 font-mono select-all cursor-default"
              />
              <p className="text-[11px] text-zinc-400 mt-1">Auto-formatted with comma</p>
            </div>
          </div>

          {/* HTML Meta Tags Live Preview */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
                Live Generated HTML Meta Tags
              </label>
              <span className="text-[11px] text-zinc-400">Injected into public &lt;head&gt;</span>
            </div>
            <div className="p-4 bg-zinc-900 dark:bg-black rounded-lg border border-zinc-800 text-xs font-mono text-zinc-300 leading-relaxed overflow-x-auto">
              <span className="text-zinc-500">&lt;!-- GEO --&gt;</span><br />
              <span className="text-zinc-400">&lt;</span><span className="text-blue-400">meta</span> <span className="text-amber-400">name</span>=<span className="text-green-400">&quot;DC.title&quot;</span> <span className="text-amber-400">content</span>=<span className="text-green-400">&quot;{siteTitle}&quot;</span> <span className="text-zinc-400">/&gt;</span><br />
              <span className="text-zinc-400">&lt;</span><span className="text-blue-400">meta</span> <span className="text-amber-400">name</span>=<span className="text-green-400">&quot;geo.region&quot;</span> <span className="text-amber-400">content</span>=<span className="text-green-400">&quot;{geoRegion || 'IN-GJ'}&quot;</span> <span className="text-zinc-400">/&gt;</span><br />
              <span className="text-zinc-400">&lt;</span><span className="text-blue-400">meta</span> <span className="text-amber-400">name</span>=<span className="text-green-400">&quot;geo.placename&quot;</span> <span className="text-amber-400">content</span>=<span className="text-green-400">&quot;{geoPlacename || 'Surat, Gujarat'}&quot;</span> <span className="text-zinc-400">/&gt;</span><br />
              <span className="text-zinc-400">&lt;</span><span className="text-blue-400">meta</span> <span className="text-amber-400">name</span>=<span className="text-green-400">&quot;geo.position&quot;</span> <span className="text-amber-400">content</span>=<span className="text-green-400">&quot;{(geoLatitude || '21.1959').trim()};{(geoLongitude || '72.7933').trim()}&quot;</span> <span className="text-zinc-400">/&gt;</span><br />
              <span className="text-zinc-400">&lt;</span><span className="text-blue-400">meta</span> <span className="text-amber-400">name</span>=<span className="text-green-400">&quot;ICBM&quot;</span> <span className="text-amber-400">content</span>=<span className="text-green-400">&quot;{(geoLatitude || '21.1959').trim()}, {(geoLongitude || '72.7933').trim()}&quot;</span> <span className="text-zinc-400">/&gt;</span><br />
              {geoRevisitAfter && (
                <>
                  <span className="text-zinc-400">&lt;</span><span className="text-blue-400">meta</span> <span className="text-amber-400">name</span>=<span className="text-green-400">&quot;revisit-after&quot;</span> <span className="text-amber-400">content</span>=<span className="text-green-400">&quot;{geoRevisitAfter}&quot;</span> <span className="text-zinc-400">/&gt;</span><br />
                </>
              )}
            </div>
          </div>

          <button
            onClick={saveGeo}
            disabled={savingGeo}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#0066FF] hover:bg-[#0052cc] text-white font-bold px-8 py-3 rounded-lg transition-all duration-200 shadow-sm disabled:opacity-50 cursor-pointer"
          >
            <Save size={16} /> {savingGeo ? 'Saving...' : 'Save GEO Settings'}
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Sitemap Section */}
        <section className="bg-zinc-50 dark:bg-[#121214] border border-zinc-200 dark:border-zinc-800/80 rounded-lg p-8 shadow-sm">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-white dark:bg-[#1A1A1D] shadow-sm text-zinc-900 dark:text-white rounded-lg flex items-center justify-center border border-zinc-200 dark:border-zinc-800">
              <RefreshCw size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">XML Sitemap</h2>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">
                Sitemap index (/sitemap.xml) linking to pages, blog posts, case studies and category sitemaps, with hreflang alternates.
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-[#1A1A1D] border border-zinc-200 dark:border-zinc-800 rounded-lg p-6 mb-8 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <span className="text-zinc-600 dark:text-zinc-400 font-bold text-sm uppercase tracking-wider">Status</span>
              <span className={`px-3 py-1 rounded-lg text-xs font-bold ${sitemapInfo ? 'bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400' : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'}`}>
                {sitemapInfo ? 'Available' : 'Not Generated'}
              </span>
            </div>
            <div className="flex justify-between items-center mb-4">
              <span className="text-zinc-600 dark:text-zinc-400 font-bold text-sm uppercase tracking-wider">URLs Indexed (total)</span>
              <span className="font-extrabold text-xl text-zinc-900 dark:text-white">{sitemapInfo?.urlsCount || 0}</span>
            </div>
            <div className="flex justify-between items-center mb-4">
              <span className="text-zinc-600 dark:text-zinc-400 font-bold text-sm uppercase tracking-wider">Last Generated</span>
              <span className="font-bold text-zinc-900 dark:text-white text-sm">
                {sitemapInfo?.lastGenerated ? new Date(sitemapInfo.lastGenerated).toLocaleString() : 'Never'}
              </span>
            </div>
            {sitemapInfo?.breakdown && (
              <div className="pt-4 mt-4 border-t border-zinc-100 dark:border-zinc-800 space-y-2">
                {([
                  ['pages', SITEMAP_FILENAMES.pages],
                  ['posts', SITEMAP_FILENAMES.posts],
                  ['case-studies', SITEMAP_FILENAMES['case-studies']],
                  ['categories', SITEMAP_FILENAMES.categories],
                ] as const).map(([key, file]) => (
                  <div key={key} className="flex justify-between items-center text-sm">
                    <a href={`/${file}`} target="_blank" rel="noopener noreferrer" className="text-[#0066FF] font-bold hover:underline">
                      /{file}
                    </a>
                    <span className="text-zinc-500 dark:text-zinc-400 font-semibold">{sitemapInfo.breakdown[key] ?? 0} URLs</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={generateSitemap}
            disabled={generating}
            className="w-full flex items-center justify-center gap-2 bg-[#174c66] hover:bg-[#11384a] text-white font-bold py-3.5 rounded-lg transition-all duration-200 shadow-sm disabled:opacity-50"
          >
            {generating ? 'Generating...' : 'Regenerate Sitemap'}
          </button>
        </section>

        {/* Robots.txt Section */}
        <section className="bg-zinc-50 dark:bg-[#121214] border border-zinc-200 dark:border-zinc-800/80 rounded-lg p-8 shadow-sm">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-white dark:bg-[#1A1A1D] shadow-sm text-zinc-900 dark:text-white rounded-lg flex items-center justify-center border border-zinc-200 dark:border-zinc-800">
              <FileText size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">Robots.txt Editor</h2>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">Control search engine crawlers.</p>
            </div>
          </div>

          <textarea
            value={robotsTxt}
            onChange={e => setRobotsTxt(e.target.value)}
            className="w-full h-72 bg-zinc-900 dark:bg-black border border-zinc-800 rounded-lg p-5 font-mono text-sm text-green-400 outline-none focus:border-zinc-100 focus:ring-1 focus:ring-zinc-100 resize-none mb-8 custom-scrollbar shadow-inner"
            placeholder="User-agent: *"
          />

          <button
            onClick={saveRobots}
            disabled={savingRobots}
            className="w-full flex items-center justify-center gap-2 bg-[#174c66] hover:bg-[#11384a] text-white font-bold py-3.5 rounded-lg transition-all duration-200 shadow-sm disabled:opacity-50 transform hover:-translate-y-0.5 cursor-pointer"
          >
            <Save size={18} /> {savingRobots ? 'Saving...' : 'Save robots.txt'}
          </button>
        </section>
      </div>

      {/* LLM.txt Section */}
      <section className="bg-zinc-50 dark:bg-[#121214] border border-zinc-200 dark:border-zinc-800/80 rounded-lg p-8 shadow-sm">
        <div className="flex items-center justify-between gap-4 mb-8 flex-wrap">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[#7C3AED]/10 text-[#7C3AED] dark:bg-[#A78BFA]/10 dark:text-[#A78BFA] shadow-sm rounded-lg flex items-center justify-center border border-[#A78BFA]/30">
              <Bot size={24} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">LLM.txt Editor</h2>
                <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider bg-[#7C3AED]/10 text-[#7C3AED] dark:bg-[#A78BFA]/20 dark:text-[#A78BFA]">
                  AI Discovery
                </span>
              </div>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">
                Configure `/llm.txt` for AI crawlers like ChatGPT, Claude, Perplexity, and Gemini.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/llm.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-bold hover:bg-zinc-300 dark:hover:bg-zinc-700 transition-colors"
            >
              View Public /llm.txt <ExternalLink size={14} />
            </a>
            <button
              onClick={autoGenerateLlm}
              disabled={generatingLlm}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#7C3AED]/10 dark:bg-[#A78BFA]/15 text-[#7C3AED] dark:text-[#A78BFA] border border-[#A78BFA]/30 text-xs font-bold hover:bg-[#7C3AED]/20 transition-colors disabled:opacity-50"
            >
              <Sparkles size={14} /> {generatingLlm ? 'Generating...' : 'Auto-Generate Content'}
            </button>
          </div>
        </div>

        <textarea
          value={llmTxt}
          onChange={e => setLlmTxt(e.target.value)}
          className="w-full h-96 bg-zinc-900 dark:bg-black border border-zinc-800 rounded-lg p-5 font-mono text-sm text-[#A78BFA] outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED] resize-none mb-6 custom-scrollbar shadow-inner"
          placeholder="# Aqentiss / aqentiss.com - LLM Information File"
        />

        <div className="flex items-center justify-between">
          <p className="text-xs text-zinc-400 dark:text-zinc-500 font-mono">
            Markdown format. Accessible at <code className="text-[#A78BFA]">/llm.txt</code>.
          </p>

          <button
            onClick={saveLlm}
            disabled={savingLlm}
            className="flex items-center justify-center gap-2 bg-[#7C3AED] text-white font-bold px-8 py-3.5 rounded-lg hover:bg-[#6D28D9] transition-all duration-200 shadow-[0_4px_14px_rgba(124,58,237,0.35)] hover:shadow-[0_6px_20px_rgba(124,58,237,0.4)] disabled:opacity-50 transform hover:-translate-y-0.5"
          >
            <Save size={18} /> {savingLlm ? 'Saving...' : 'Save llm.txt'}
          </button>
        </div>
      </section>
    </div>
  );
}
