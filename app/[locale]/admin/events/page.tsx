'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import {
  Calendar,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  Loader2,
  Upload,
  Image as ImageIcon,
  ExternalLink,
} from 'lucide-react';

type EventForm = {
  id?: string;
  slug: string;
  title_en: string;
  title_fa: string;
  title_ps: string;
  summary_en: string;
  summary_fa: string;
  summary_ps: string;
  description_en: string;
  description_fa: string;
  description_ps: string;
  location_en: string;
  location_fa: string;
  location_ps: string;
  starts_at: string;
  ends_at: string;
  meeting_url: string;
  cover_image_url: string;
  is_live: boolean;
  is_active: boolean;
  is_featured: boolean;
};

const emptyForm: EventForm = {
  slug: '',
  title_en: '',
  title_fa: '',
  title_ps: '',
  summary_en: '',
  summary_fa: '',
  summary_ps: '',
  description_en: '',
  description_fa: '',
  description_ps: '',
  location_en: '',
  location_fa: '',
  location_ps: '',
  starts_at: '',
  ends_at: '',
  meeting_url: '',
  cover_image_url: '',
  is_live: false,
  is_active: true,
  is_featured: false,
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function getFileExtension(filename: string) {
  return filename.split('.').pop()?.toLowerCase() || 'jpg';
}

export default function AdminEventsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const supabase = useMemo(() => createClient(), []);
  const [locale, setLocale] = useState('en');
  const [events, setEvents] = useState<any[]>([]);
  const [form, setForm] = useState<EventForm>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    params.then((p) => setLocale(p.locale));
    void loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('bursiya_events')
        .select('*')
        .order('starts_at', { ascending: false });

      if (error) {
        console.error('Error loading events:', error);
        alert(error.message || 'Failed to load events.');
        return;
      }

      setEvents(data || []);
    } catch (error) {
      console.error('Error loading events:', error);
      alert('Failed to load events.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleChange = (
    key: keyof EventForm,
    value: string | boolean
  ) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
      ...(key === 'title_en' && !prev.slug.trim()
        ? { slug: slugify(String(value)) }
        : {}),
    }));
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    setForm({
      id: item.id,
      slug: item.slug || '',
      title_en: item.title_en || '',
      title_fa: item.title_fa || '',
      title_ps: item.title_ps || '',
      summary_en: item.summary_en || '',
      summary_fa: item.summary_fa || '',
      summary_ps: item.summary_ps || '',
      description_en: item.description_en || '',
      description_fa: item.description_fa || '',
      description_ps: item.description_ps || '',
      location_en: item.location_en || '',
      location_fa: item.location_fa || '',
      location_ps: item.location_ps || '',
      starts_at: item.starts_at ? item.starts_at.slice(0, 16) : '',
      ends_at: item.ends_at ? item.ends_at.slice(0, 16) : '',
      meeting_url: item.meeting_url || '',
      cover_image_url: item.cover_image_url || '',
      is_live: !!item.is_live,
      is_active: !!item.is_active,
      is_featured: !!item.is_featured,
    });
  };

  const handleImageUpload = async (file: File) => {
    try {
      setUploading(true);

      const fileExt = getFileExtension(file.name);
      const safeSlug = slugify(form.slug || form.title_en || 'event-image') || 'event-image';
      const fileName = `${safeSlug}-${Date.now()}.${fileExt}`;
      const filePath = `events/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('event-images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) {
        console.error('Image upload error:', uploadError);
        alert(uploadError.message || 'Failed to upload image.');
        return;
      }

      const { data } = supabase.storage
        .from('event-images')
        .getPublicUrl(filePath);

      if (!data?.publicUrl) {
        alert('Failed to get image URL.');
        return;
      }

      setForm((prev) => ({
        ...prev,
        cover_image_url: data.publicUrl,
      }));
    } catch (error) {
      console.error('Unexpected upload error:', error);
      alert('Failed to upload image.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!form.slug.trim() || !form.title_en.trim() || !form.starts_at) {
      alert('Slug, English title, and start date are required.');
      return;
    }

    try {
      setSaving(true);

      const payload = {
        slug: form.slug.trim(),
        title_en: form.title_en.trim(),
        title_fa: form.title_fa.trim() || null,
        title_ps: form.title_ps.trim() || null,
        summary_en: form.summary_en.trim() || null,
        summary_fa: form.summary_fa.trim() || null,
        summary_ps: form.summary_ps.trim() || null,
        description_en: form.description_en.trim() || null,
        description_fa: form.description_fa.trim() || null,
        description_ps: form.description_ps.trim() || null,
        location_en: form.location_en.trim() || null,
        location_fa: form.location_fa.trim() || null,
        location_ps: form.location_ps.trim() || null,
        starts_at: form.starts_at,
        ends_at: form.ends_at || null,
        meeting_url: form.meeting_url.trim() || null,
        cover_image_url: form.cover_image_url.trim() || null,
        is_live: form.is_live,
        is_active: form.is_active,
        is_featured: form.is_featured,
        updated_at: new Date().toISOString(),
      };

      if (editingId) {
        const { error } = await supabase
          .from('bursiya_events')
          .update(payload)
          .eq('id', editingId);

        if (error) {
          console.error('Update event error:', error);
          alert(error.message || 'Failed to update event.');
          return;
        }
      } else {
        const { error } = await supabase
          .from('bursiya_events')
          .insert({
            ...payload,
            created_at: new Date().toISOString(),
          });

        if (error) {
          console.error('Create event error:', error);
          alert(error.message || 'Failed to create event.');
          return;
        }
      }

      await loadEvents();
      resetForm();
    } catch (error) {
      console.error('Error saving event:', error);
      alert('Failed to save event.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm('Delete this event?');
    if (!confirmed) return;

    try {
      const { error } = await supabase
        .from('bursiya_events')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Delete event error:', error);
        alert(error.message || 'Failed to delete event.');
        return;
      }

      if (editingId === id) resetForm();
      await loadEvents();
    } catch (error) {
      console.error('Error deleting event:', error);
      alert('Failed to delete event.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Events Management
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Create and manage Bursiya live events and information sessions
            </p>
          </div>

          <button
            onClick={resetForm}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm text-white"
            type="button"
          >
            <Plus className="h-4 w-4" />
            New Event
          </button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_1.4fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-slate-500" />
            <h2 className="text-lg font-semibold text-slate-900">
              {editingId ? 'Edit Event' : 'Create Event'}
            </h2>
          </div>

          <div className="space-y-4">
            <input
              value={form.slug}
              onChange={(e) => handleChange('slug', e.target.value)}
              placeholder="Slug"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm"
            />

            <input
              value={form.title_en}
              onChange={(e) => handleChange('title_en', e.target.value)}
              placeholder="Title (English)"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm"
            />

            <input
              value={form.title_fa}
              onChange={(e) => handleChange('title_fa', e.target.value)}
              placeholder="Title (Dari/Farsi)"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm"
            />

            <input
              value={form.title_ps}
              onChange={(e) => handleChange('title_ps', e.target.value)}
              placeholder="Title (Pashto)"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm"
            />

            <textarea
              value={form.summary_en}
              onChange={(e) => handleChange('summary_en', e.target.value)}
              placeholder="Summary (English)"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm"
              rows={3}
            />

            <textarea
              value={form.summary_fa}
              onChange={(e) => handleChange('summary_fa', e.target.value)}
              placeholder="Summary (Dari/Farsi)"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm"
              rows={3}
            />

            <textarea
              value={form.summary_ps}
              onChange={(e) => handleChange('summary_ps', e.target.value)}
              placeholder="Summary (Pashto)"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm"
              rows={3}
            />

            <textarea
              value={form.description_en}
              onChange={(e) => handleChange('description_en', e.target.value)}
              placeholder="Description (English)"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm"
              rows={5}
            />

            <textarea
              value={form.description_fa}
              onChange={(e) => handleChange('description_fa', e.target.value)}
              placeholder="Description (Dari/Farsi)"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm"
              rows={5}
            />

            <textarea
              value={form.description_ps}
              onChange={(e) => handleChange('description_ps', e.target.value)}
              placeholder="Description (Pashto)"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm"
              rows={5}
            />

            <input
              value={form.location_en}
              onChange={(e) => handleChange('location_en', e.target.value)}
              placeholder="Location (English)"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm"
            />

            <input
              value={form.location_fa}
              onChange={(e) => handleChange('location_fa', e.target.value)}
              placeholder="Location (Dari/Farsi)"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm"
            />

            <input
              value={form.location_ps}
              onChange={(e) => handleChange('location_ps', e.target.value)}
              placeholder="Location (Pashto)"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm"
            />

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Starts At
                </label>
                <input
                  type="datetime-local"
                  value={form.starts_at}
                  onChange={(e) => handleChange('starts_at', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Ends At
                </label>
                <input
                  type="datetime-local"
                  value={form.ends_at}
                  onChange={(e) => handleChange('ends_at', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm"
                />
              </div>
            </div>

            <input
              value={form.meeting_url}
              onChange={(e) => handleChange('meeting_url', e.target.value)}
              placeholder="Meeting URL"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm"
            />

            <div className="space-y-3 rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4 text-slate-500" />
                <p className="text-sm font-medium text-slate-700">
                  Cover Image
                </p>
              </div>

              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-4 text-sm text-slate-600 hover:bg-slate-50">
                <Upload className="h-4 w-4" />
                {uploading ? 'Uploading...' : 'Upload image'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      void handleImageUpload(file);
                    }
                    e.currentTarget.value = '';
                  }}
                />
              </label>

              <input
                value={form.cover_image_url}
                onChange={(e) => handleChange('cover_image_url', e.target.value)}
                placeholder="Cover Image URL"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm"
              />

              {form.cover_image_url ? (
                <div className="overflow-hidden rounded-xl border border-slate-200">
                  <img
                    src={form.cover_image_url}
                    alt="Event cover preview"
                    className="h-44 w-full object-cover"
                  />
                </div>
              ) : null}
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm">
                <input
                  type="checkbox"
                  checked={form.is_live}
                  onChange={(e) => handleChange('is_live', e.target.checked)}
                />
                Live
              </label>

              <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => handleChange('is_active', e.target.checked)}
                />
                Active
              </label>

              <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) => handleChange('is_featured', e.target.checked)}
                />
                Featured
              </label>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={handleSave}
                disabled={saving || uploading}
                type="button"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm text-white disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {editingId ? 'Update Event' : 'Create Event'}
              </button>

              <button
                onClick={resetForm}
                type="button"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-5 py-3 text-sm text-slate-700"
              >
                <X className="h-4 w-4" />
                Clear
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            Existing Events
          </h2>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-slate-500" />
            </div>
          ) : events.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
              No events yet
            </div>
          ) : (
            <div className="space-y-3">
              {events.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">
                        {item.title_en || item.slug}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        /{locale}/events/{item.slug}
                      </p>
                      {item.starts_at ? (
                        <p className="mt-1 text-xs text-slate-500">
                          {new Date(item.starts_at).toLocaleString()}
                        </p>
                      ) : null}

                      {item.cover_image_url ? (
                        <div className="mt-3">
                          <img
                            src={item.cover_image_url}
                            alt={item.title_en || item.slug}
                            className="h-24 w-full max-w-xs rounded-lg object-cover border border-slate-200"
                          />
                        </div>
                      ) : null}

                      <div className="mt-2 flex flex-wrap gap-2">
                        {item.is_live ? (
                          <span className="rounded-full bg-red-100 px-2 py-1 text-xs text-red-700">
                            Live
                          </span>
                        ) : null}
                        {item.is_active ? (
                          <span className="rounded-full bg-green-100 px-2 py-1 text-xs text-green-700">
                            Active
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-700">
                            Inactive
                          </span>
                        )}
                        {item.is_featured ? (
                          <span className="rounded-full bg-indigo-100 px-2 py-1 text-xs text-indigo-700">
                            Featured
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {item.cover_image_url ? (
                        <a
                          href={item.cover_image_url}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                          title="Open image"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      ) : null}

                      <button
                        onClick={() => handleEdit(item)}
                        type="button"
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>

                      <button
                        onClick={() => handleDelete(item.id)}
                        type="button"
                        className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}