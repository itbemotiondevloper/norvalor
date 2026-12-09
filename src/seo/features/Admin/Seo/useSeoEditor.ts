'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { seoService, type SeoEntry } from '@/services/seo.service';
import {
  autoGenerateSeo,
  buildSchemaTemplate,
  createEmptySeo,
  injectSeoJson,
  normalizeSeo,
  validateSeo,
  type CustomScriptTag,
  type SchemaMarkup,
  type SeoForm,
  type SeoPageType,
  type SeoSchemaType,
  type SeoSocialCard,
} from '@/lib/seo';

type CardKey = 'openGraph' | 'twitterCard';

const parseKeywords = (text: string): string[] => text.split(',').map((k) => k.trim()).filter(Boolean);

/** State and actions for the full-page SEO editor (load, edit, inject JSON, auto-generate, save). */
export function useSeoEditor(pageType: SeoPageType, pageId: string) {
  const [entry, setEntry] = useState<SeoEntry | null>(null);
  const [form, setForm] = useState<SeoForm>(createEmptySeo);
  const [keywordsText, setKeywordsText] = useState('');
  const [baseline, setBaseline] = useState('');
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);

  // Always reflects the keywords field so previews, checks and saves see what the editor sees
  const seo = useMemo<SeoForm>(() => ({ ...form, keywords: parseKeywords(keywordsText) }), [form, keywordsText]);
  const snapshot = JSON.stringify(seo);
  const dirty = !loading && snapshot !== baseline;

  const hydrate = useCallback((loaded: SeoForm) => {
    setForm(loaded);
    setKeywordsText(loaded.keywords.join(', '));
    setBaseline(JSON.stringify(loaded));
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const found = await seoService.getSeoEntry(pageType, pageId);
        if (!alive) return;
        if (!found) {
          setNotFound(true);
          return;
        }
        setEntry(found);
        hydrate(normalizeSeo(found.seo));
      } catch (err) {
        console.error('Failed to load SEO entry', err);
        if (alive) {
          setNotFound(true);
          toast.error('Could not load this page’s SEO settings.');
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [pageType, pageId, hydrate]);

  // Warn before closing the tab with unsaved edits
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const setField = useCallback(<K extends keyof SeoForm>(key: K, value: SeoForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  }, []);

  const setCardField = useCallback((card: CardKey, field: keyof SeoSocialCard, value: string) => {
    setForm((prev) => ({ ...prev, [card]: { ...prev[card], [field]: value } }));
  }, []);

  /** Switching type pre-fills a starter JSON-LD only when the editor has not written one yet. */
  const changeSchemaType = useCallback(
    (type: SeoSchemaType) => {
      if (!entry) return;
      setForm((prev) => ({
        ...prev,
        schemaType: type,
        schemaData: prev.schemaData.trim() || type === 'None' ? prev.schemaData : buildSchemaTemplate(type, { name: entry.name, path: entry.url, seo: { ...prev, keywords: parseKeywords(keywordsText) } }),
      }));
    },
    [entry, keywordsText]
  );

  const resetSchemaTemplate = useCallback(() => {
    if (!entry) return;
    setField('schemaData', buildSchemaTemplate(seo.schemaType, { name: entry.name, path: entry.url, seo }));
  }, [entry, seo, setField]);

  const formatSchema = useCallback(() => {
    try {
      setField('schemaData', JSON.stringify(JSON.parse(form.schemaData), null, 2));
    } catch {
      toast.error('Schema is not valid JSON, so it cannot be formatted.');
    }
  }, [form.schemaData, setField]);

  const autoGenerate = useCallback(() => {
    if (!entry) return;
    const next = autoGenerateSeo(seo, { name: entry.name, path: entry.url });
    setForm(next);
    toast.success('Empty fields filled from the page name and URL.');
  }, [entry, seo]);

  /** Returns an error message for the dialog to show, or null when the JSON was applied. */
  const injectJson = useCallback(
    (text: string): string | null => {
      const result = injectSeoJson(text, seo);
      if (!result.ok) return result.error;
      setForm(result.seo);
      setKeywordsText(result.seo.keywords.join(', '));
      toast.success(`JSON injected (${result.applied.length} field${result.applied.length === 1 ? '' : 's'}). Save to publish.`);
      return null;
    },
    [seo]
  );

  const addMarkup = useCallback((markup: SchemaMarkup) => {
    setForm((prev) => ({
      ...prev,
      markups: [...(prev.markups || []), markup],
    }));
  }, []);

  const updateMarkup = useCallback((id: string, patch: Partial<SchemaMarkup>) => {
    setForm((prev) => ({
      ...prev,
      markups: (prev.markups || []).map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  }, []);

  const deleteMarkup = useCallback((id: string) => {
    setForm((prev) => ({
      ...prev,
      markups: (prev.markups || []).filter((m) => m.id !== id),
    }));
  }, []);

  const toggleMarkup = useCallback((id: string) => {
    setForm((prev) => ({
      ...prev,
      markups: (prev.markups || []).map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m)),
    }));
  }, []);

  const addCustomTag = useCallback((tag: CustomScriptTag) => {
    setForm((prev) => ({
      ...prev,
      customTags: [...(prev.customTags || []), tag],
    }));
  }, []);

  const updateCustomTag = useCallback((id: string, patch: Partial<CustomScriptTag>) => {
    setForm((prev) => ({
      ...prev,
      customTags: (prev.customTags || []).map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  }, []);

  const deleteCustomTag = useCallback((id: string) => {
    setForm((prev) => ({
      ...prev,
      customTags: (prev.customTags || []).filter((t) => t.id !== id),
    }));
  }, []);

  const toggleCustomTag = useCallback((id: string) => {
    setForm((prev) => ({
      ...prev,
      customTags: (prev.customTags || []).map((t) => (t.id === id ? { ...t, enabled: !t.enabled } : t)),
    }));
  }, []);

  const save = useCallback(async () => {
    if (!entry) return;
    const problem = validateSeo(seo);
    if (problem) {
      toast.error(problem);
      return;
    }
    setSaving(true);
    const loadingToast = toast.loading('Saving SEO settings...');
    try {
      await seoService.saveSeo({ ...seo, pageId: entry._id, pageType, name: entry.name, url: entry.url });
      setBaseline(JSON.stringify(seo));
      void seoService.revalidateLive(entry.url);
      toast.success('SEO settings saved.', { id: loadingToast });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save SEO settings', { id: loadingToast });
    } finally {
      setSaving(false);
    }
  }, [entry, pageType, seo]);

  return {
    entry,
    seo,
    keywordsText,
    setKeywordsText,
    loading,
    notFound,
    saving,
    dirty,
    setField,
    setCardField,
    changeSchemaType,
    resetSchemaTemplate,
    formatSchema,
    autoGenerate,
    injectJson,
    addMarkup,
    updateMarkup,
    deleteMarkup,
    toggleMarkup,
    addCustomTag,
    updateCustomTag,
    deleteCustomTag,
    toggleCustomTag,
    save,
  };
}
