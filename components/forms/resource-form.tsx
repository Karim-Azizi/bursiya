'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

type ResourceFormData = {
  slug: string;
  title_en: string;
  title_fa: string;
  title_ps: string;
  excerpt_en: string;
  excerpt_fa: string;
  excerpt_ps: string;
  content_en: string;
  content_fa: string;
  content_ps: string;
  category: string;
  cover_image_url: string;
  external_url: string;
  file_url: string;
  resource_type: string;
  is_featured: boolean;
  is_active: boolean;
  display_order: number;
  seo_title_en: string;
  seo_title_fa: string;
  seo_title_ps: string;
  seo_description_en: string;
  seo_description_fa: string;
  seo_description_ps: string;
};

type Props = {
  mode: 'create' | 'edit';
  locale: string;
  initialData?: Partial<ResourceFormData> & { id?: string };
  onSaved?: () => void;
};

const emptyForm: ResourceFormData = {
  slug: '',
  title_en: '',
  title_fa: '',
  title_ps: '',
  excerpt_en: '',
  excerpt_fa: '',
  excerpt_ps: '',
  content_en: '',
  content_fa: '',
  content_ps: '',
  category: '',
  cover_image_url: '',
  external_url: '',
  file_url: '',
  resource_type: 'article',
  is_featured: false,
  is_active: true,
  display_order: 0,
  seo_title_en: '',
  seo_title_fa: '',
  seo_title_ps: '',
  seo_description_en: '',
  seo_description_fa: '',
  seo_description_ps: '',
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export default function ResourceForm({
  mode,
  locale,
  initialData,
  onSaved,
}: Props) {
  const supabase = useMemo(() => createClient(), []);
  const [form, setForm] = useState<ResourceFormData>({
    ...emptyForm,
    ...initialData,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({
      ...emptyForm,
      ...initialData,
    });
  }, [initialData]);

  useEffect(() => {
    if (!initialData?.slug && form.title_en && !form.slug) {
      setForm((prev) => ({
        ...prev,
        slug: slugify(prev.title_en),
      }));
    }
  }, [form.title_en, form.slug, initialData?.slug]);

  const handleChange = (
    key: keyof ResourceFormData,
    value: string | number | boolean
  ) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSave = async () => {
    if (!form.title_en.trim()) {
      alert('English title is required.');
      return;
    }

    if (!form.slug.trim()) {
      alert('Slug is required.');
      return;
    }

    try {
      setSaving(true);

      const payload = {
        slug: form.slug.trim(),
        title_en: form.title_en.trim(),
        title_fa: form.title_fa.trim() || null,
        title_ps: form.title_ps.trim() || null,
        excerpt_en: form.excerpt_en.trim() || null,
        excerpt_fa: form.excerpt_fa.trim() || null,
        excerpt_ps: form.excerpt_ps.trim() || null,
        content_en: form.content_en.trim() || null,
        content_fa: form.content_fa.trim() || null,
        content_ps: form.content_ps.trim() || null,
        category: form.category.trim() || null,
        cover_image_url: form.cover_image_url.trim() || null,
        external_url: form.external_url.trim() || null,
        file_url: form.file_url.trim() || null,
        resource_type: form.resource_type.trim() || 'article',
        is_featured: form.is_featured,
        is_active: form.is_active,
        display_order: Number(form.display_order) || 0,
        seo_title_en: form.seo_title_en.trim() || null,
        seo_title_fa: form.seo_title_fa.trim() || null,
        seo_title_ps: form.seo_title_ps.trim() || null,
        seo_description_en: form.seo_description_en.trim() || null,
        seo_description_fa: form.seo_description_fa.trim() || null,
        seo_description_ps: form.seo_description_ps.trim() || null,
        updated_at: new Date().toISOString(),
      };

      if (mode === 'edit' && initialData?.id) {
        const { error } = await supabase
          .from('resources')
          .update(payload)
          .eq('id', initialData.id);

        if (error) {
          alert(error.message);
          return;
        }
      } else {
        const { error } = await supabase
          .from('resources')
          .insert({
            ...payload,
            created_at: new Date().toISOString(),
          });

        if (error) {
          alert(error.message);
          return;
        }
      }

      alert(mode === 'edit' ? 'Resource updated successfully.' : 'Resource created successfully.');
      onSaved?.();
    } catch {
      alert('Failed to save resource.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Basic Information</h2>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-700">Slug</label>
            <input
              value={form.slug}
              onChange={(e) => handleChange('slug', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Title (English) *</label>
            <input
              value={form.title_en}
              onChange={(e) => handleChange('title_en', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Title (Dari/Farsi)</label>
            <input
              value={form.title_fa}
              onChange={(e) => handleChange('title_fa', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-700">Title (Pashto)</label>
            <input
              value={form.title_ps}
              onChange={(e) => handleChange('title_ps', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Category</label>
            <input
              value={form.category}
              onChange={(e) => handleChange('category', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
              placeholder="Guide, Tips, Blog, Document..."
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Resource Type</label>
            <select
              value={form.resource_type}
              onChange={(e) => handleChange('resource_type', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            >
              <option value="article">Article</option>
              <option value="guide">Guide</option>
              <option value="file">File</option>
              <option value="external">External Link</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-700">Cover Image URL</label>
            <input
              value={form.cover_image_url}
              onChange={(e) => handleChange('cover_image_url', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Links</h2>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">External URL</label>
            <input
              value={form.external_url}
              onChange={(e) => handleChange('external_url', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
              placeholder="https://..."
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">File URL</label>
            <input
              value={form.file_url}
              onChange={(e) => handleChange('file_url', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
              placeholder="https://..."
            />
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">Multilingual Content</h2>

        <div className="mt-5 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Excerpt (English)</label>
            <textarea
              value={form.excerpt_en}
              onChange={(e) => handleChange('excerpt_en', e.target.value)}
              rows={3}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Excerpt (Dari/Farsi)</label>
            <textarea
              value={form.excerpt_fa}
              onChange={(e) => handleChange('excerpt_fa', e.target.value)}
              rows={3}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Excerpt (Pashto)</label>
            <textarea
              value={form.excerpt_ps}
              onChange={(e) => handleChange('excerpt_ps', e.target.value)}
              rows={3}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Content (English)</label>
            <textarea
              value={form.content_en}
              onChange={(e) => handleChange('content_en', e.target.value)}
              rows={7}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Content (Dari/Farsi)</label>
            <textarea
              value={form.content_fa}
              onChange={(e) => handleChange('content_fa', e.target.value)}
              rows={7}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Content (Pashto)</label>
            <textarea
              value={form.content_ps}
              onChange={(e) => handleChange('content_ps', e.target.value)}
              rows={7}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">SEO & Visibility</h2>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">SEO Title (English)</label>
            <input
              value={form.seo_title_en}
              onChange={(e) => handleChange('seo_title_en', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">SEO Title (Dari/Farsi)</label>
            <input
              value={form.seo_title_fa}
              onChange={(e) => handleChange('seo_title_fa', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-700">SEO Title (Pashto)</label>
            <input
              value={form.seo_title_ps}
              onChange={(e) => handleChange('seo_title_ps', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">SEO Description (English)</label>
            <textarea
              value={form.seo_description_en}
              onChange={(e) => handleChange('seo_description_en', e.target.value)}
              rows={3}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">SEO Description (Dari/Farsi)</label>
            <textarea
              value={form.seo_description_fa}
              onChange={(e) => handleChange('seo_description_fa', e.target.value)}
              rows={3}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-700">SEO Description (Pashto)</label>
            <textarea
              value={form.seo_description_ps}
              onChange={(e) => handleChange('seo_description_ps', e.target.value)}
              rows={3}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <label className="flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm">
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={(e) => handleChange('is_featured', e.target.checked)}
            />
            Featured
          </label>

          <label className="flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => handleChange('is_active', e.target.checked)}
            />
            Active
          </label>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Display Order</label>
            <input
              type="number"
              value={form.display_order}
              onChange={(e) => handleChange('display_order', Number(e.target.value))}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {saving
            ? mode === 'edit'
              ? 'Updating...'
              : 'Creating...'
            : mode === 'edit'
            ? 'Update Resource'
            : 'Create Resource'}
        </button>
      </div>
    </div>
  );
}