'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Plus, Edit2, Trash2, CheckCircle2, XCircle, Code, Layers, Sparkles, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { validateJsonTemplate, type SchemaMarkup } from '@/lib/seo';
import { seoService, type SchemaTemplate } from '@/services/seo.service';

const AVAILABLE_VARIABLES = [
  // Page Information
  { token: '{{pageTitle}}', label: 'Page Title', desc: 'Title from page SEO or post' },
  { token: '{{pageDescription}}', label: 'Page Description', desc: 'Meta description or excerpt' },
  { token: '{{pageUrl}}', label: 'Page URL', desc: 'Canonical URL or absolute route' },
  { token: '{{primaryImage}}', label: 'Primary Image', desc: 'Social share or featured image' },
  { token: '{{keywords}}', label: 'Keywords', desc: 'Comma-separated meta keywords' },
  { token: '{{locale}}', label: 'Locale', desc: 'Default en-US' },
  { token: '{{datePublished}}', label: 'Date Published', desc: 'ISO publication date' },
  { token: '{{dateModified}}', label: 'Date Modified', desc: 'ISO last updated date' },

  // Author Information
  { token: '{{authorName}}', label: 'Author Name', desc: 'Post author or creator' },
  { token: '{{author.url}}', label: 'Author URL', desc: 'Author bio / profile link' },

  // FAQ Schema Tokens
  { token: '{{Question name}}', label: 'Question Name', desc: 'FAQ Question heading' },
  { token: '{{Question acceptedAnswer}}', label: 'Question Accepted Answer', desc: 'FAQ Answer text' },

  // Business & Brand Details
  { token: '{{Business name}}', label: 'Business Name', desc: 'Organization / brand name' },
  { token: '{{Business Description}}', label: 'Business Description', desc: 'Company bio or overview' },
  { token: '{{Logo URL}}', label: 'Logo URL', desc: 'Canonical branding logo' },
  { token: '{{siteName}}', label: 'Site Name', desc: 'Aqentiss' },
  { token: '{{siteUrl}}', label: 'Site URL', desc: 'https://aqentiss.com' },

  // Location & Contact
  { token: '{{businessAddress}}', label: 'Business Address', desc: 'Surat, Gujarat' },
  { token: '{{City}}', label: 'City', desc: 'Surat' },
  { token: '{{State}}', label: 'State', desc: 'Gujarat' },
  { token: '{{postalCode}}', label: 'Postal Code', desc: '395007' },
  { token: '{{Country}}', label: 'Country', desc: 'IN' },
  { token: '{{businessPhone}}', label: 'Business Phone', desc: 'Primary contact phone' },
  { token: '{{businessEmail}}', label: 'Business Email', desc: 'info@aqentiss.com' },
] as const;

const STARTER_JSON_SNIPPET = `{
  "@context": "https://schema.org",
  "@type": "WebPage",
  "name": "{{pageTitle}}",
  "description": "{{pageDescription}}",
  "url": "{{pageUrl}}"
}`;

type Props = {
  markups: SchemaMarkup[];
  pageType: string;
  onAdd: (markup: SchemaMarkup) => void;
  onUpdate: (id: string, patch: Partial<SchemaMarkup>) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
};

export default function SchemaMarkupManager({
  markups = [],
  pageType,
  onAdd,
  onUpdate,
  onDelete,
  onToggle,
}: Props) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [markupName, setMarkupName] = useState('');
  const [jsonText, setJsonText] = useState('');
  const [templates, setTemplates] = useState<SchemaTemplate[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const cursorPositionRef = useRef<{ start: number; end: number } | null>(null);

  // Load global templates for dropdown
  useEffect(() => {
    let active = true;
    const fetchTemplates = async () => {
      try {
        setLoadingTemplates(true);
        const list = await seoService.getSchemaTemplates();
        if (active) setTemplates(list);
      } catch (err) {
        console.warn('Could not load schema templates:', err);
      } finally {
        if (active) setLoadingTemplates(false);
      }
    };
    fetchTemplates();
    return () => {
      active = false;
    };
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setMarkupName('');
    setJsonText(STARTER_JSON_SNIPPET);
    cursorPositionRef.current = null;
    setModalOpen(true);
  };

  const openEditModal = (m: SchemaMarkup) => {
    setEditingId(m.id);
    setMarkupName(m.name);
    setJsonText(m.jsonTemplate);
    cursorPositionRef.current = null;
    setModalOpen(true);
  };

  const insertVariable = (token: string) => {
    const textarea = textareaRef.current;
    if (!textarea) {
      setJsonText((prev) => {
        const trimmed = prev.trim();
        if (!trimmed) return `"${token}"`;
        return `${prev} ${token}`;
      });
      return;
    }

    const start = cursorPositionRef.current?.start ?? textarea.selectionStart ?? jsonText.length;
    const end = cursorPositionRef.current?.end ?? textarea.selectionEnd ?? jsonText.length;

    const before = jsonText.substring(0, start);
    const after = jsonText.substring(end);
    const newText = `${before}${token}${after}`;
    setJsonText(newText);

    const nextPos = start + token.length;
    cursorPositionRef.current = { start: nextPos, end: nextPos };

    // Restore focus and position cursor right after the newly inserted token
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(nextPos, nextPos);
    });
  };

  const applyTemplate = (template: SchemaTemplate) => {
    setMarkupName(template.name);
    setJsonText(template.jsonTemplate);
    toast.success(`Loaded template "${template.name}"`);
  };

  const handleSaveModal = () => {
    const trimmedName = markupName.trim();
    if (!trimmedName) {
      toast.error('Markup name is required.');
      return;
    }

    if (!validateJsonTemplate(jsonText)) {
      toast.error('Invalid JSON syntax. Ensure your template contains valid JSON syntax.');
      return;
    }

    if (editingId) {
      onUpdate(editingId, { name: trimmedName, jsonTemplate: jsonText });
      toast.success('Markup updated.');
    } else {
      const newId = `markup-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      onAdd({
        id: newId,
        name: trimmedName,
        jsonTemplate: jsonText,
        enabled: true,
      });
      toast.success('New schema markup added.');
    }

    setModalOpen(false);
  };

  const formatModalJson = () => {
    try {
      // Mock-resolve tokens temporarily to test formatting if possible
      const formatted = JSON.stringify(JSON.parse(jsonText), null, 2);
      setJsonText(formatted);
      toast.success('JSON formatted.');
    } catch {
      toast.error('Cannot format: template contains tokens or invalid JSON syntax.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#174c66] dark:text-cyan-400" />
            <h3 className="text-base font-semibold text-zinc-900 dark:text-white">
              Page Schema Markups ({markups.length})
            </h3>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Add multiple structured-data schemas to this page. Crawlers receive all enabled schemas merged in an interconnected @graph.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg bg-[#174c66] hover:bg-[#11384a] text-white shadow-sm transition-colors duration-200 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Schema Markup</span>
        </button>
      </div>

      {/* Markups List */}
      {markups.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700 p-8 text-center bg-zinc-50/50 dark:bg-zinc-900/50">
          <Code className="w-8 h-8 mx-auto text-zinc-400 mb-2" />
          <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">No schema markups defined on this page yet</p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-md mx-auto">
            You can add custom schemas here or pick from your reusable global templates with variable substitution.
          </p>
          <button
            type="button"
            onClick={openAddModal}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg text-white bg-[#174c66] hover:bg-[#11384a] shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create First Markup</span>
          </button>
        </div>
      ) : (
        <div className="grid gap-3">
          {markups.map((m, idx) => {
            const isValid = validateJsonTemplate(m.jsonTemplate);
            return (
              <div
                key={m.id || idx}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl border transition-all duration-200 ${
                  m.enabled
                    ? 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm'
                    : 'border-zinc-200/60 dark:border-zinc-800/60 bg-zinc-50/60 dark:bg-zinc-950/40 opacity-70'
                }`}
              >
                <div className="flex items-start sm:items-center gap-3">
                  {/* Enabled switch / badge */}
                  <button
                    type="button"
                    onClick={() => onToggle(m.id)}
                    title={m.enabled ? 'Click to disable' : 'Click to enable'}
                    className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                      m.enabled
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800'
                        : 'bg-zinc-100 text-zinc-600 border border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700'
                    }`}
                  >
                    {m.enabled ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                    <span>{m.enabled ? 'Active' : 'Disabled'}</span>
                  </button>

                  <div>
                    <h4 className="text-sm font-semibold text-zinc-900 dark:text-white flex items-center gap-2">
                      <span>{m.name || 'Untitled Markup'}</span>
                      {!isValid && (
                        <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400">
                          Syntax Error
                        </span>
                      )}
                    </h4>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono truncate max-w-sm sm:max-w-md mt-0.5">
                      {m.jsonTemplate ? m.jsonTemplate.substring(0, 90).replace(/\s+/g, ' ') + '...' : 'Empty template'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => openEditModal(m)}
                    className="p-1.5 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                    title="Edit Markup"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`Delete markup "${m.name}"?`)) onDelete(m.id);
                    }}
                    className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                    title="Delete Markup"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Markup Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-3xl bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <Code className="w-5 h-5 text-[#174c66] dark:text-cyan-400" />
              <span>{editingId ? 'Edit Schema Markup' : 'Add New Schema Markup'}</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-zinc-500 dark:text-zinc-400">
              Write standard schema.org JSON-LD. Use {'{{variable}}'} tokens to dynamically pull page data during rendering.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Template loader & Name row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Markup Name *
                </label>
                <input
                  type="text"
                  value={markupName}
                  onChange={(e) => setMarkupName(e.target.value)}
                  placeholder="e.g. Service Schema, Product Info, FAQ"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#174c66]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-[#174c66] dark:text-cyan-400" />
                  <span>Import From Global Template</span>
                </label>
                <select
                  aria-label="Import from global template"
                  onChange={(e) => {
                    const sel = templates.find((t) => t.id === e.target.value);
                    if (sel) applyTemplate(sel);
                  }}
                  defaultValue=""
                  className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#174c66]"
                >
                  <option value="" disabled>
                    {loadingTemplates ? 'Loading templates...' : '-- Select a saved template --'}
                  </option>
                  {templates.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Variable Pills Toolbar */}
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-2.5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Insert Variable Tokens</span>
                </span>
                <span className="text-[10px] text-zinc-400">Click a token to insert into template</span>
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                {AVAILABLE_VARIABLES.map((v) => (
                  <button
                    key={v.token}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => insertVariable(v.token)}
                    title={v.desc}
                    className="px-2 py-0.5 text-xs font-mono font-medium rounded-md bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-[#174c66] dark:text-cyan-300 hover:border-[#174c66] hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors"
                  >
                    {v.token}
                  </button>
                ))}
              </div>
            </div>

            {/* JSON Template Textarea */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  JSON-LD Code *
                </label>
                <button
                  type="button"
                  onClick={formatModalJson}
                  className="text-xs text-[#174c66] dark:text-cyan-400 hover:underline"
                >
                  Format JSON
                </button>
              </div>
              <textarea
                ref={textareaRef}
                rows={11}
                value={jsonText}
                onChange={(e) => {
                  setJsonText(e.target.value);
                  cursorPositionRef.current = {
                    start: e.target.selectionStart,
                    end: e.target.selectionEnd,
                  };
                }}
                onSelect={(e) => {
                  cursorPositionRef.current = {
                    start: e.currentTarget.selectionStart,
                    end: e.currentTarget.selectionEnd,
                  };
                }}
                onClick={(e) => {
                  cursorPositionRef.current = {
                    start: e.currentTarget.selectionStart,
                    end: e.currentTarget.selectionEnd,
                  };
                }}
                onKeyUp={(e) => {
                  cursorPositionRef.current = {
                    start: e.currentTarget.selectionStart,
                    end: e.currentTarget.selectionEnd,
                  };
                }}
                placeholder={STARTER_JSON_SNIPPET}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-900 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#174c66] resize-y"
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-xs font-medium rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveModal}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-[#174c66] hover:bg-[#123c52] text-white shadow-sm transition-colors"
            >
              {editingId ? 'Save Changes' : 'Add Markup'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
