'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

type UniversityFormData = {
  slug: string;
  name_en: string;
  name_fa: string;
  name_ps: string;
  description_en: string;
  description_fa: string;
  description_ps: string;
  country: string;
  city: string;
  website: string;
  logo_url: string;
  partnership_type: string;
  accepts_bursiya_students: boolean;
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
  initialData?: Partial<UniversityFormData> & { id?: string };
  onSaved?: () => void;
};

const emptyForm: UniversityFormData = {
  slug: '',
  name_en: '',
  name_fa: '',
  name_ps: '',
  description_en: '',
  description_fa: '',
  description_ps: '',
  country: '',
  city: '',
  website: '',
  logo_url: '',
  partnership_type: 'collaboration',
  accepts_bursiya_students: true,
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

export default function UniversityForm({
  mode,
  locale,
  initialData,
  onSaved,
}: Props) {
  const supabase = useMemo(() => createClient(), []);
  const [form, setForm] = useState<UniversityFormData>({
    ...emptyForm,
    ...initialData,
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setForm({
      ...emptyForm,
      ...initialData,
    });
  }, [initialData]);

  useEffect(() => {
    if (!initialData?.slug && form.name_en && !form.slug) {
      setForm((prev) => ({
        ...prev,
        slug: slugify(prev.name_en),
      }));
    }
  }, [form.name_en, form.slug, initialData?.slug]);

  const handleChange = (
    key: keyof UniversityFormData,
    value: string | number | boolean
  ) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleLogoUpload = async (file: File) => {
    try {
      setUploading(true);

      const ext = file.name.split('.').pop() || 'png';
      const filename = `${Date.now()}-${slugify(form.name_en || 'university')}.${ext}`;
      const path = `logos/${filename}`;

      const { error } = await supabase.storage
        .from('university-logos')
        .upload(path, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (error) {
        alert(error.message);
        return;
      }

      const { data } = supabase.storage
        .from('university-logos')
        .getPublicUrl(path);

      setForm((prev) => ({
        ...prev,
        logo_url: data.publicUrl,
      }));
    } catch (err) {
      alert('Failed to upload logo.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!form.name_en.trim()) {
      alert('English name is required.');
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
        name_en: form.name_en.trim(),
        name_fa: form.name_fa.trim() || null,
        name_ps: form.name_ps.trim() || null,
        description_en: form.description_en.trim() || null,
        description_fa: form.description_fa.trim() || null,
        description_ps: form.description_ps.trim() || null,
        country: form.country.trim() || null,
        city: form.city.trim() || null,
        website: form.website.trim() || null,
        logo_url: form.logo_url.trim() || null,
        partnership_type: form.partnership_type.trim() || 'collaboration',
        accepts_bursiya_students: form.accepts_bursiya_students,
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
          .from('universities')
          .update(payload)
          .eq('id', initialData.id);

        if (error) {
          alert(error.message);
          return;
        }
      } else {
        const { error } = await supabase
          .from('universities')
          .insert({
            ...payload,
            created_at: new Date().toISOString(),
          });

        if (error) {
          alert(error.message);
          return;
        }
      }

      alert(mode === 'edit' ? 'University updated successfully.' : 'University created successfully.');
      onSaved?.();
    } catch (err) {
      alert('Failed to save university.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">
          Basic Information
        </h2>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Slug
            </label>
            <input
              value={form.slug}
              onChange={(e) => handleChange('slug', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
              placeholder="harvard-university"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Name (English) *
            </label>
            <input
              value={form.name_en}
              onChange={(e) => handleChange('name_en', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Name (Dari/Farsi)
            </label>
            <input
              value={form.name_fa}
              onChange={(e) => handleChange('name_fa', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Name (Pashto)
            </label>
            <input
              value={form.name_ps}
              onChange={(e) => handleChange('name_ps', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Country
            </label>
            <input
              value={form.country}
              onChange={(e) => handleChange('country', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              City
            </label>
            <input
              value={form.city}
              onChange={(e) => handleChange('city', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Website
            </label>
            <input
              value={form.website}
              onChange={(e) => handleChange('website', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
              placeholder="https://..."
            />
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">
          Logo & Partnership
        </h2>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Upload Logo
            </label>
            <input
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleLogoUpload(file);
              }}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
            {uploading ? (
              <p className="mt-2 text-sm text-slate-500">Uploading...</p>
            ) : null}
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Logo URL
            </label>
            <input
              value={form.logo_url}
              onChange={(e) => handleChange('logo_url', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          {form.logo_url ? (
            <div className="md:col-span-2">
              <img
                src={form.logo_url}
                alt="University logo preview"
                className="h-24 rounded-2xl border border-slate-200 bg-white p-3 object-contain"
              />
            </div>
          ) : null}

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Partnership Type
            </label>
            <select
              value={form.partnership_type}
              onChange={(e) => handleChange('partnership_type', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            >
              <option value="collaboration">Collaboration</option>
              <option value="scholarship_provider">Scholarship Provider</option>
              <option value="strategic_partner">Strategic Partner</option>
              <option value="academic_partner">Academic Partner</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Display Order
            </label>
            <input
              type="number"
              value={form.display_order}
              onChange={(e) => handleChange('display_order', Number(e.target.value))}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <label className="flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm">
            <input
              type="checkbox"
              checked={form.accepts_bursiya_students}
              onChange={(e) =>
                handleChange('accepts_bursiya_students', e.target.checked)
              }
            />
            Accepts Bursiya students
          </label>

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
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">
          Multilingual Descriptions
        </h2>

        <div className="mt-5 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Description (English)
            </label>
            <textarea
              value={form.description_en}
              onChange={(e) => handleChange('description_en', e.target.value)}
              rows={5}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Description (Dari/Farsi)
            </label>
            <textarea
              value={form.description_fa}
              onChange={(e) => handleChange('description_fa', e.target.value)}
              rows={5}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Description (Pashto)
            </label>
            <textarea
              value={form.description_ps}
              onChange={(e) => handleChange('description_ps', e.target.value)}
              rows={5}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900">
          SEO
        </h2>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              SEO Title (English)
            </label>
            <input
              value={form.seo_title_en}
              onChange={(e) => handleChange('seo_title_en', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              SEO Title (Dari/Farsi)
            </label>
            <input
              value={form.seo_title_fa}
              onChange={(e) => handleChange('seo_title_fa', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              SEO Title (Pashto)
            </label>
            <input
              value={form.seo_title_ps}
              onChange={(e) => handleChange('seo_title_ps', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              SEO Description (English)
            </label>
            <textarea
              value={form.seo_description_en}
              onChange={(e) => handleChange('seo_description_en', e.target.value)}
              rows={3}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              SEO Description (Dari/Farsi)
            </label>
            <textarea
              value={form.seo_description_fa}
              onChange={(e) => handleChange('seo_description_fa', e.target.value)}
              rows={3}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              SEO Description (Pashto)
            </label>
            <textarea
              value={form.seo_description_ps}
              onChange={(e) => handleChange('seo_description_ps', e.target.value)}
              rows={3}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={saving || uploading}
          onClick={handleSave}
          className="rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {saving
            ? mode === 'edit'
              ? 'Updating...'
              : 'Creating...'
            : mode === 'edit'
            ? 'Update University'
            : 'Create University'}
        </button>
      </div>
    </div>
  );
}