import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';

type ResourceFilters = {
  search?: string;
  category?: string;
  featuredOnly?: boolean;
};

type Row = Record<string, any>;

function pickLocalized(row: Row, base: string, locale: string) {
  if (locale === 'fa' && row[`${base}_fa`]) return row[`${base}_fa`];
  if (locale === 'ps' && row[`${base}_ps`]) return row[`${base}_ps`];
  return row[`${base}_en`] || row[base] || '';
}

function mapResource(row: Row, locale: string) {
  return {
    id: row.id,
    slug: row.slug,
    title: pickLocalized(row, 'title', locale),
    excerpt: pickLocalized(row, 'excerpt', locale),
    content: pickLocalized(row, 'content', locale),
    seoTitle: pickLocalized(row, 'seo_title', locale) || pickLocalized(row, 'title', locale),
    seoDescription: pickLocalized(row, 'seo_description', locale) || pickLocalized(row, 'excerpt', locale),
    category: row.category || '',
    coverImageUrl: row.cover_image_url || '',
    externalUrl: row.external_url || '',
    fileUrl: row.file_url || '',
    resourceType: row.resource_type || 'article',
    isFeatured: !!row.is_featured,
    isActive: !!row.is_active,
    displayOrder: row.display_order ?? 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const resourcesService = {
  getAll: cache(async (locale: string = 'en', filters?: ResourceFilters) => {
    try {
      const supabase = await createClient();

      let query = supabase
        .from('resources')
        .select('*')
        .eq('is_active', true);

      if (filters?.search?.trim()) {
        const s = filters.search.trim();
        query = query.or(
          [
            `title_en.ilike.%${s}%`,
            `title_fa.ilike.%${s}%`,
            `title_ps.ilike.%${s}%`,
            `excerpt_en.ilike.%${s}%`,
            `excerpt_fa.ilike.%${s}%`,
            `excerpt_ps.ilike.%${s}%`,
            `category.ilike.%${s}%`,
          ].join(',')
        );
      }

      if (filters?.category && filters.category !== 'all') {
        query = query.eq('category', filters.category);
      }

      if (filters?.featuredOnly) {
        query = query.eq('is_featured', true);
      }

      const { data, error } = await query
        .order('is_featured', { ascending: false })
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching resources:', error.message);
        return [];
      }

      return (data || []).map((row) => mapResource(row, locale));
    } catch (err) {
      console.error('Unexpected error fetching resources:', err);
      return [];
    }
  }),

  getBySlug: cache(async (slug: string, locale: string = 'en') => {
    try {
      const supabase = await createClient();

      if (!slug?.trim()) return null;

      const { data, error } = await supabase
        .from('resources')
        .select('*')
        .eq('slug', slug.trim())
        .eq('is_active', true)
        .maybeSingle();

      if (error) {
        console.error('Error fetching resource by slug:', error.message);
        return null;
      }

      if (!data) return null;

      return mapResource(data, locale);
    } catch (err) {
      console.error('Unexpected error fetching resource by slug:', err);
      return null;
    }
  }),

  getFeatured: cache(async (locale: string = 'en', limit: number = 6) => {
    try {
      const supabase = await createClient();

      const { data, error } = await supabase
        .from('resources')
        .select('*')
        .eq('is_active', true)
        .eq('is_featured', true)
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Error fetching featured resources:', error.message);
        return [];
      }

      return (data || []).map((row) => mapResource(row, locale));
    } catch (err) {
      console.error('Unexpected error fetching featured resources:', err);
      return [];
    }
  }),
};