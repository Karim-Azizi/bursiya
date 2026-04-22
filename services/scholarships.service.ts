import { createClient } from '@/lib/supabase/server';
import { cache } from 'react';

type ScholarshipFilters = {
  country?: string;
  level?: string;
  type?: string;
  search?: string;
};

const isUuid = (value: string) =>
  /^[0-9a-fA-F-]{36}$/.test(value);

// ================= SAFE LOCALIZATION =================
function pickLocalizedField(row: any, base: string, locale: string) {
  if (!row) return '';

  const en = row?.[`${base}_en`];
  const fa = row?.[`${base}_fa`];
  const ps = row?.[`${base}_ps`];
  const fallback = row?.[base];

  if (locale === 'fa' && fa) return fa;
  if (locale === 'ps' && ps) return ps;
  if (locale === 'en' && en) return en;

  return en || fa || ps || fallback || '';
}

// ================= SAFE NORMALIZERS =================
function normalizeText(value: unknown) {
  return String(value || '').trim().toLowerCase();
}

function normalizeStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();

    if (!trimmed) return [];

    // JSON array string
    if (
      (trimmed.startsWith('[') && trimmed.endsWith(']')) ||
      (trimmed.startsWith('{') && trimmed.endsWith('}'))
    ) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((item) => String(item).trim()).filter(Boolean);
        }
      } catch {
        // fall through to delimiter-based parsing
      }
    }

    // Comma-separated or single value
    return trimmed
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function matchesLevel(row: any, level?: string) {
  if (!level || level === 'all') return true;

  const normalizedLevel = normalizeText(level);
  const degrees = normalizeStringArray(row?.eligible_degrees).map(normalizeText);

  return degrees.includes(normalizedLevel);
}

function matchesSearch(row: any, search?: string, locale: string = 'en') {
  if (!search?.trim()) return true;

  const q = normalizeText(search);

  const searchable = [
    row?.title,
    row?.title_en,
    row?.title_fa,
    row?.title_ps,
    pickLocalizedField(row, 'title', locale),
    row?.provider_name,
    row?.country,
    row?.city,
    row?.slug,
  ]
    .map((value) => normalizeText(value))
    .filter(Boolean);

  return searchable.some((value) => value.includes(q));
}

// ================= SAFE MAPPING =================
function mapScholarship(row: any, locale: string) {
  return {
    ...row,

    title: pickLocalizedField(row, 'title', locale),
    description: pickLocalizedField(row, 'description', locale),
    eligibility: pickLocalizedField(row, 'eligibility_criteria', locale),
    howToApply: pickLocalizedField(row, 'how_to_apply', locale),

    provider: row?.provider_name || null,
    deadline: row?.primary_deadline || row?.application_deadline || null,
    fundingType: row?.funding_type || null,
    fundingAmount: row?.funding_amount || null,
    currency: row?.funding_currency || null,
  };
}

// ================= FILTER HELPERS =================
function applyClientFilters(
  rows: any[],
  locale: string,
  filters?: ScholarshipFilters
) {
  return rows
    .filter((row) => {
      if (filters?.country && filters.country !== 'all') {
        if (String(row?.country || '') !== filters.country) return false;
      }

      if (filters?.type && filters.type !== 'all') {
        if (String(row?.funding_type || '') !== filters.type) return false;
      }

      if (!matchesLevel(row, filters?.level)) return false;
      if (!matchesSearch(row, filters?.search, locale)) return false;

      return true;
    })
    .map((item) => mapScholarship(item, locale));
}

// ================= SERVICE =================
export const scholarshipsService = {
  getAll: cache(async (locale: string = 'en', filters?: ScholarshipFilters) => {
    try {
      const supabase = await createClient();

      let query = supabase
        .from('scholarships')
        .select('*')
        .eq('is_active', true)
        .eq('status', 'published');

      // ✅ DB-safe filters only
      if (filters?.country && filters.country !== 'all') {
        query = query.eq('country', filters.country);
      }

      if (filters?.type && filters.type !== 'all') {
        query = query.eq('funding_type', filters.type);
      }

      const { data, error } = await query
        .order('is_featured', { ascending: false })
        .order('featured_priority', { ascending: false, nullsFirst: false })
        .order('primary_deadline', { ascending: true, nullsFirst: false })
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) {
        console.error('Error fetching scholarships:', error.message);
        return [];
      }

      return applyClientFilters(data || [], locale, filters);
    } catch (err) {
      console.error('Unexpected error fetching scholarships:', err);
      return [];
    }
  }),

  getFeatured: cache(async (locale: string = 'en', limit: number = 6) => {
    try {
      const supabase = await createClient();

      const { data, error } = await supabase
        .from('scholarships')
        .select('*')
        .eq('is_active', true)
        .eq('status', 'published')
        .eq('is_featured', true)
        .order('featured_priority', { ascending: false, nullsFirst: false })
        .order('primary_deadline', { ascending: true, nullsFirst: false })
        .limit(limit);

      if (error) {
        console.error('Error fetching featured scholarships:', error.message);
        return [];
      }

      return (data || []).map((item) => mapScholarship(item, locale));
    } catch (err) {
      console.error('Unexpected error fetching featured scholarships:', err);
      return [];
    }
  }),

  getBySlug: cache(async (slug: string, locale: string = 'en') => {
    try {
      const supabase = await createClient();

      if (!slug?.trim()) return null;

      const cleanSlug = slug.trim();

      let query = supabase.from('scholarships').select('*');

      if (isUuid(cleanSlug)) {
        query = query.eq('id', cleanSlug);
      } else {
        query = query.eq('slug', cleanSlug);
      }

      const { data, error } = await query.maybeSingle();

      if (error) {
        console.error('Error fetching scholarship:', error.message);
        return null;
      }

      if (!data) return null;

      return mapScholarship(data, locale);
    } catch (err) {
      console.error('Unexpected error in getBySlug:', err);
      return null;
    }
  }),

  search: cache(async (queryStr: string, locale: string = 'en') => {
    try {
      if (!queryStr?.trim() || queryStr.trim().length < 2) return [];

      const supabase = await createClient();
      const searchTerm = queryStr.trim();

      const { data, error } = await supabase
        .from('scholarships')
        .select('*')
        .eq('is_active', true)
        .eq('status', 'published')
        .order('is_featured', { ascending: false })
        .order('featured_priority', { ascending: false, nullsFirst: false })
        .limit(100);

      if (error) {
        console.error('Error searching scholarships:', error.message);
        return [];
      }

      return applyClientFilters(data || [], locale, { search: searchTerm }).slice(
        0,
        20
      );
    } catch (err) {
      console.error('Unexpected error searching scholarships:', err);
      return [];
    }
  }),

  getById: cache(async (id: string, locale: string = 'en') => {
    try {
      const supabase = await createClient();

      if (!id?.trim()) return null;

      const { data, error } = await supabase
        .from('scholarships')
        .select('*')
        .eq('id', id.trim())
        .maybeSingle();

      if (error) {
        console.error('Error fetching scholarship by ID:', error.message);
        return null;
      }

      return data ? mapScholarship(data, locale) : null;
    } catch (err) {
      console.error('Unexpected error in getById:', err);
      return null;
    }
  }),
};