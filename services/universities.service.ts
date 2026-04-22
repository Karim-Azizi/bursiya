import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';

type UniversityFilters = {
  search?: string;
  featuredOnly?: boolean;
};

type Row = Record<string, any>;

function pickLocalized(row: Row, base: string, locale: string) {
  if (locale === 'fa' && row[`${base}_fa`]) return row[`${base}_fa`];
  if (locale === 'ps' && row[`${base}_ps`]) return row[`${base}_ps`];
  return row[`${base}_en`] || row[base] || '';
}

function mapUniversity(row: Row, locale: string) {
  return {
    id: row.id,
    slug: row.slug,
    name: pickLocalized(row, 'name', locale),
    description: pickLocalized(row, 'description', locale),
    seoTitle:
      pickLocalized(row, 'seo_title', locale) ||
      pickLocalized(row, 'name', locale),
    seoDescription:
      pickLocalized(row, 'seo_description', locale) ||
      pickLocalized(row, 'description', locale),
    country: row.country || '',
    city: row.city || '',
    website: row.website || '',
    logoUrl: row.logo_url || '',
    partnershipType: row.partnership_type || 'collaboration',
    acceptsBursiyaStudents: !!row.accepts_bursiya_students,
    isFeatured: !!row.is_featured,
    isActive: !!row.is_active,
    displayOrder: row.display_order ?? 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const universitiesService = {
  getAll: cache(async (locale: string = 'en', filters?: UniversityFilters) => {
    try {
      const supabase = await createClient();

      let query = supabase
        .from('universities')
        .select('*')
        .eq('is_active', true);

      if (filters?.search?.trim()) {
        const s = filters.search.trim();
        query = query.or(
          [
            `name_en.ilike.%${s}%`,
            `name_fa.ilike.%${s}%`,
            `name_ps.ilike.%${s}%`,
            `country.ilike.%${s}%`,
            `city.ilike.%${s}%`,
          ].join(',')
        );
      }

      if (filters?.featuredOnly) {
        query = query.eq('is_featured', true);
      }

      const { data, error } = await query
        .order('is_featured', { ascending: false })
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching universities:', error.message);
        return [];
      }

      return (data || []).map((row) => mapUniversity(row, locale));
    } catch (err) {
      console.error('Unexpected error fetching universities:', err);
      return [];
    }
  }),

  getBySlug: cache(async (slug: string, locale: string = 'en') => {
    try {
      const supabase = await createClient();

      if (!slug?.trim()) return null;

      const { data, error } = await supabase
        .from('universities')
        .select('*')
        .eq('slug', slug.trim())
        .eq('is_active', true)
        .maybeSingle();

      if (error) {
        console.error('Error fetching university by slug:', error.message);
        return null;
      }

      if (!data) return null;

      return mapUniversity(data, locale);
    } catch (err) {
      console.error('Unexpected error fetching university by slug:', err);
      return null;
    }
  }),

  getFeatured: cache(async (locale: string = 'en', limit: number = 6) => {
    try {
      const supabase = await createClient();

      const { data, error } = await supabase
        .from('universities')
        .select('*')
        .eq('is_active', true)
        .eq('is_featured', true)
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Error fetching featured universities:', error.message);
        return [];
      }

      return (data || []).map((row) => mapUniversity(row, locale));
    } catch (err) {
      console.error('Unexpected error fetching featured universities:', err);
      return [];
    }
  }),
};