'use client';

import React, { useState, useRef } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  Sparkles,
  BookOpen,
  Layers,
  Check,
  Search,
  Code,
  FileText,
  Globe,
  Briefcase,
  Copy,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { validateJsonTemplate } from '@/lib/seo';
import { useSchemaTemplates } from './useSchemaTemplates';
import type { SchemaTemplate } from '@/services/seo.service';

const AVAILABLE_VARIABLES = [
  // Page Information
  { token: '{{pageTitle}}', label: 'Page Title' },
  { token: '{{pageDescription}}', label: 'Page Description' },
  { token: '{{pageUrl}}', label: 'Page URL' },
  { token: '{{primaryImage}}', label: 'Primary Image' },
  { token: '{{keywords}}', label: 'Keywords' },
  { token: '{{locale}}', label: 'Locale' },
  { token: '{{datePublished}}', label: 'Date Published' },
  { token: '{{dateModified}}', label: 'Date Modified' },

  // Author Information
  { token: '{{authorName}}', label: 'Author Name' },
  { token: '{{author.url}}', label: 'Author URL' },

  // FAQ Schema Tokens
  { token: '{{Question name}}', label: 'Question Name' },
  { token: '{{Question acceptedAnswer}}', label: 'Question Accepted Answer' },

  // Business & Brand Details
  { token: '{{Business name}}', label: 'Business Name' },
  { token: '{{Business Description}}', label: 'Business Description' },
  { token: '{{Logo URL}}', label: 'Logo URL' },
  { token: '{{siteName}}', label: 'Site Name' },
  { token: '{{siteUrl}}', label: 'Site URL' },

  // Location & Contact
  { token: '{{businessAddress}}', label: 'Business Address' },
  { token: '{{City}}', label: 'City' },
  { token: '{{State}}', label: 'State' },
  { token: '{{postalCode}}', label: 'Postal Code' },
  { token: '{{Country}}', label: 'Country' },
  { token: '{{businessPhone}}', label: 'Business Phone' },
  { token: '{{businessEmail}}', label: 'Business Email' },
] as const;

const PAGE_TYPE_OPTIONS = ['Blog Post', 'Service Page', 'Static Page', 'Case Study', 'All Pages'];

const STARTER_TEMPLATE = `{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "{{pageTitle}}",
  "description": "{{pageDescription}}",
  "url": "{{pageUrl}}",
  "image": "{{primaryImage}}",
  "author": {
    "@type": "Person",
    "name": "{{authorName}}"
  },
  "publisher": {
    "@type": "Organization",
    "name": "{{siteName}}",
    "url": "{{siteUrl}}"
  },
  "datePublished": "{{datePublished}}",
  "dateModified": "{{dateModified}}"
}`;

export default function SchemaTemplatesPage() {
  const { templates, loading, saving, addTemplate, updateTemplate, deleteTemplate } = useSchemaTemplates();

  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [jsonText, setJsonText] = useState('');
  const [applicableTo, setApplicableTo] = useState<string[]>(['Blog Post']);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const cursorPositionRef = useRef<{ start: number; end: number } | null>(null);

  // Counts
  const blogCount = templates.filter((t) => t.applicableTo?.includes('Blog Post')).length;
  const serviceCount = templates.filter((t) => t.applicableTo?.includes('Service Page')).length;
  const generalCount = templates.filter((t) => !t.applicableTo?.length || t.applicableTo?.includes('All Pages')).length;

  const filtered = templates.filter((t) => {
    // Tab filter
    if (activeTab === 'Blog Post' && !t.applicableTo?.includes('Blog Post')) return false;
    if (activeTab === 'Service Page' && !t.applicableTo?.includes('Service Page')) return false;
    if (activeTab === 'Case Study' && !t.applicableTo?.includes('Case Study')) return false;
    if (activeTab === 'Static Page' && !t.applicableTo?.includes('Static Page')) return false;

    // Search query
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return (
      t.name.toLowerCase().includes(q) ||
      (t.description && t.description.toLowerCase().includes(q)) ||
      t.jsonTemplate.toLowerCase().includes(q)
    );
  });

  const openCreateModal = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setJsonText(STARTER_TEMPLATE);
    setApplicableTo(['Blog Post']);
    cursorPositionRef.current = null;
    setModalOpen(true);
  };

  const openEditModal = (t: SchemaTemplate) => {
    setEditingId(t.id);
    setName(t.name);
    setDescription(t.description || '');
    setJsonText(t.jsonTemplate);
    setApplicableTo(t.applicableTo && t.applicableTo.length > 0 ? t.applicableTo : ['All Pages']);
    cursorPositionRef.current = null;
    setModalOpen(true);
  };

  const toggleApplicable = (opt: string) => {
    if (applicableTo.includes(opt)) {
      setApplicableTo(applicableTo.filter((x) => x !== opt));
    } else {
      setApplicableTo([...applicableTo, opt]);
    }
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

  const formatJson = () => {
    try {
      const formatted = JSON.stringify(JSON.parse(jsonText), null, 2);
      setJsonText(formatted);
      toast.success('JSON formatted.');
    } catch {
      toast.error('Cannot format: template contains tokens or invalid JSON syntax.');
    }
  };

  const copyTemplate = (t: SchemaTemplate) => {
    navigator.clipboard.writeText(t.jsonTemplate);
    toast.success(`Copied "${t.name}" JSON-LD to clipboard`);
  };

  const handleSaveModal = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      toast.error('Template name is required.');
      return;
    }

    if (!validateJsonTemplate(jsonText)) {
      toast.error('Invalid JSON syntax. Ensure your template contains valid JSON syntax.');
      return;
    }

    if (editingId) {
      await updateTemplate(editingId, {
        name: trimmedName,
        description: description.trim(),
        jsonTemplate: jsonText,
        applicableTo,
      });
    } else {
      await addTemplate({
        name: trimmedName,
        description: description.trim(),
        jsonTemplate: jsonText,
        applicableTo,
      });
    }

    setModalOpen(false);
  };

  return (
    <div className="p-6 md:p-10 space-y-8 animate-fade-in">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white flex items-center gap-2.5">
            <BookOpen className="text-zinc-900 dark:text-white" size={26} />
            <span>Schema Templates Library</span>
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-2xl leading-relaxed">
            Create variable-based JSON-LD schema templates once. Any admin can pick and import them across all 40+ blog posts, service pages, and site sections with zero repetition.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 bg-[#174c66] hover:bg-[#11384a] text-white px-5 py-2.5 rounded-lg font-bold text-xs shadow-md transition-all duration-200 cursor-pointer shrink-0 self-start sm:self-auto"
        >
          <Plus size={16} />
          <span>Create New Template</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Templates', value: templates.length, icon: Layers, color: 'text-zinc-900 dark:text-white' },
          { label: 'Blog Templates', value: blogCount, icon: FileText, color: 'text-blue-600 dark:text-blue-400' },
          { label: 'Service Templates', value: serviceCount, icon: Briefcase, color: 'text-indigo-600 dark:text-indigo-400' },
          { label: 'General / Global', value: generalCount, icon: Globe, color: 'text-emerald-600 dark:text-emerald-400' },
        ].map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.label}
              className="p-5 rounded-2xl bg-zinc-50/70 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {m.label}
                </p>
                <p className={`text-2xl font-extrabold mt-1 ${m.color}`}>{m.value}</p>
              </div>
              <div className="p-3 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-700/80 shadow-xs">
                <Icon size={18} className="text-zinc-600 dark:text-zinc-300" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
            {['All', 'Blog Post', 'Service Page', 'Case Study', 'Static Page'].map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                    active
                      ? 'bg-[#174c66] text-white shadow-sm font-extrabold'
                      : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  {tab === 'All' ? 'All Templates' : tab}
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative group w-full lg:w-80 shrink-0">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-zinc-900 dark:group-focus-within:text-white transition-colors"
              size={18}
            />
            <input
              type="text"
              placeholder="Search templates..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-11 pr-4 py-2.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 dark:focus:border-zinc-100 dark:focus:ring-zinc-100 w-full transition-all duration-200 text-sm font-medium dark:text-white"
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 font-medium px-1">
          <span>Showing {filtered.length} of {templates.length} templates</span>
          {saving && <span className="font-semibold text-amber-600 dark:text-amber-400">Saving changes to database...</span>}
        </div>
      </div>

      {/* Grid of Templates */}
      {loading ? (
        <div className="p-16 text-center text-zinc-400 font-semibold animate-pulse">
          Loading templates library...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 p-12 text-center bg-zinc-50/50 dark:bg-zinc-900/30">
          <Layers className="w-12 h-12 mx-auto text-zinc-400 mb-3" />
          <h3 className="text-base font-bold text-zinc-900 dark:text-white">No schema templates found</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-md mx-auto leading-relaxed">
            {search
              ? 'No templates matched your search query. Try clearing the search box or selecting another tab.'
              : 'Get started by creating your first reusable schema template with dynamic variable tokens.'}
          </p>
          {!search && (
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold rounded-lg bg-[#174c66] text-white hover:bg-[#11384a] shadow-md transition-all cursor-pointer"
            >
              <Plus size={16} />
              <span>Create Template</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((tpl) => (
            <div
              key={tpl.id}
              className="flex flex-col justify-between p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#1A1A1D] shadow-sm hover:border-[#174c66] dark:hover:border-cyan-500 transition-all duration-300 group"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-zinc-900 dark:text-white group-hover:text-[#174c66] dark:group-hover:text-cyan-400 transition-colors truncate">
                      {tpl.name}
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 line-clamp-2">
                      {tpl.description || 'No description provided.'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => copyTemplate(tpl)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                      title="Copy JSON-LD"
                    >
                      <Copy size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(tpl)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                      title="Edit"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Delete schema template "${tpl.name}"?`)) deleteTemplate(tpl.id);
                      }}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {/* Applicable tags */}
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {(tpl.applicableTo && tpl.applicableTo.length > 0 ? tpl.applicableTo : ['All Pages']).map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 text-[10px] font-bold rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200/60 dark:border-zinc-700/60"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Snippet preview */}
                <div className="mt-3.5 p-3 rounded-xl bg-zinc-900 dark:bg-black font-mono text-[11px] text-zinc-300 leading-relaxed overflow-hidden max-h-28 custom-scrollbar border border-zinc-800">
                  <pre className="whitespace-pre-wrap line-clamp-4">
                    {tpl.jsonTemplate}
                  </pre>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-zinc-150 dark:border-zinc-800 flex items-center justify-between text-xs">
                <span className="text-[11px] text-zinc-400 font-mono">
                  {tpl.updatedAt ? new Date(tpl.updatedAt).toLocaleDateString() : 'Ready'}
                </span>
                <button
                  type="button"
                  onClick={() => openEditModal(tpl)}
                  className="font-bold text-[#174c66] dark:text-cyan-400 hover:underline cursor-pointer"
                >
                  Configure &rarr;
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Dialog */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-3xl bg-white dark:bg-[#121214] border-zinc-200 dark:border-zinc-800 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <Code className="w-5 h-5 text-[#174c66] dark:text-cyan-400" />
              <span>{editingId ? 'Edit Schema Template' : 'Create New Schema Template'}</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-zinc-500 dark:text-zinc-400">
              Templates saved here will immediately be selectable in the SEO editor of all pages and blog posts.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Template Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Master Blog Article Schema"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#1A1A1D] text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#174c66]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Short Description
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What is this schema used for?"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#1A1A1D] text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#174c66]"
                />
              </div>
            </div>

            {/* Applicable To multi-select */}
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Applicable Page Types
              </label>
              <div className="flex flex-wrap gap-2">
                {PAGE_TYPE_OPTIONS.map((opt) => {
                  const active = applicableTo.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleApplicable(opt)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#174c66]/10 border-[#174c66] text-[#174c66] dark:bg-cyan-950/40 dark:border-cyan-500 dark:text-cyan-300'
                          : 'bg-zinc-50 border-zinc-200 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
                      }`}
                    >
                      {active && <Check className="w-3 h-3" />}
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Variable Tokens */}
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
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
                    title={v.label}
                    className="px-2.5 py-1 text-xs font-mono font-bold rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-[#174c66] dark:text-cyan-300 hover:border-[#174c66] hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
                  >
                    {v.token}
                  </button>
                ))}
              </div>
            </div>

            {/* Code Textarea */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                  JSON-LD Code Template *
                </label>
                <button
                  type="button"
                  onClick={formatJson}
                  className="text-xs font-bold text-[#174c66] dark:text-cyan-400 hover:underline cursor-pointer"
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
                placeholder={STARTER_TEMPLATE}
                className="w-full p-3 text-xs font-mono rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-900 text-zinc-100 focus:outline-none focus:ring-1 focus:ring-[#174c66] resize-y custom-scrollbar"
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0 pt-2 border-t border-zinc-150 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-xs font-bold rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveModal}
              className="px-5 py-2 text-xs font-bold rounded-lg bg-[#174c66] hover:bg-[#11384a] text-white shadow-sm transition-colors cursor-pointer"
            >
              {editingId ? 'Save Changes' : 'Create Template'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
