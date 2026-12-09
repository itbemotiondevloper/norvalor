'use client';

import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { seoService, type SchemaTemplate } from '@/services/seo.service';

export function useSchemaTemplates() {
  const [templates, setTemplates] = useState<SchemaTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchTemplates = useCallback(async () => {
    try {
      setLoading(true);
      const list = await seoService.getSchemaTemplates();
      setTemplates(list);
    } catch (err) {
      toast.error('Failed to load schema templates library.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  const addTemplate = useCallback(
    async (template: Omit<SchemaTemplate, 'id' | 'createdAt' | 'updatedAt'>) => {
      const newTemplate: SchemaTemplate = {
        ...template,
        id: `tpl-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const updated = [...templates, newTemplate];
      setTemplates(updated);
      try {
        setSaving(true);
        await seoService.saveSchemaTemplates(updated);
        toast.success(`Template "${template.name}" created and saved.`);
      } catch (err) {
        toast.error('Failed to persist new template.');
        console.error(err);
      } finally {
        setSaving(false);
      }
    },
    [templates]
  );

  const updateTemplate = useCallback(
    async (id: string, patch: Partial<SchemaTemplate>) => {
      const updated = templates.map((t) => (t.id === id ? { ...t, ...patch, updatedAt: new Date().toISOString() } : t));
      setTemplates(updated);
      try {
        setSaving(true);
        await seoService.saveSchemaTemplates(updated);
        toast.success('Template updated.');
      } catch (err) {
        toast.error('Failed to persist template changes.');
        console.error(err);
      } finally {
        setSaving(false);
      }
    },
    [templates]
  );

  const deleteTemplate = useCallback(
    async (id: string) => {
      const target = templates.find((t) => t.id === id);
      const updated = templates.filter((t) => t.id !== id);
      setTemplates(updated);
      try {
        setSaving(true);
        await seoService.saveSchemaTemplates(updated);
        toast.success(`Template "${target?.name || ''}" deleted.`);
      } catch (err) {
        toast.error('Failed to delete template from database.');
        console.error(err);
      } finally {
        setSaving(false);
      }
    },
    [templates]
  );

  return {
    templates,
    loading,
    saving,
    fetchTemplates,
    addTemplate,
    updateTemplate,
    deleteTemplate,
  };
}
