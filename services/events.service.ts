import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';

type Row = Record<string, any>;

function pickLocalized(row: Row, base: string, locale: string) {
  if (locale === 'fa' && row[`${base}_fa`]) return row[`${base}_fa`];
  if (locale === 'ps' && row[`${base}_ps`]) return row[`${base}_ps`];
  return row[`${base}_en`] || row[base] || '';
}

function mapEvent(row: Row, locale: string) {
  const now = Date.now();
  const startsAt = row.starts_at || null;
  const endsAt = row.ends_at || null;

  const startTime = startsAt ? new Date(startsAt).getTime() : null;
  const endTime = endsAt ? new Date(endsAt).getTime() : null;

  const isUpcoming = startTime ? startTime > now : false;
  const isOngoing =
    startTime !== null &&
    endTime !== null &&
    startTime <= now &&
    endTime >= now;

  return {
    id: row.id,
    slug: row.slug,
    title: pickLocalized(row, 'title', locale),
    summary: pickLocalized(row, 'summary', locale),
    description: pickLocalized(row, 'description', locale),
    location: pickLocalized(row, 'location', locale),
    startsAt,
    endsAt,
    meetingUrl: row.meeting_url,
    coverImageUrl: row.cover_image_url,
    isLive: !!row.is_live,
    isActive: !!row.is_active,
    isFeatured: !!row.is_featured,
    isUpcoming,
    isOngoing,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const eventsService = {
  getAll: cache(async (locale: string = 'en') => {
    try {
      const supabase = await createClient();

      const { data, error } = await supabase
        .from('bursiya_events')
        .select('*')
        .eq('is_active', true)
        .order('is_featured', { ascending: false })
        .order('starts_at', { ascending: true });

      if (error) {
        console.error('Error fetching events:', error.message);
        return [];
      }

      return (data || []).map((row) => mapEvent(row, locale));
    } catch (err) {
      console.error('Unexpected error fetching events:', err);
      return [];
    }
  }),

  getFeatured: cache(async (locale: string = 'en', limit: number = 3) => {
    try {
      const supabase = await createClient();

      const { data, error } = await supabase
        .from('bursiya_events')
        .select('*')
        .eq('is_active', true)
        .eq('is_featured', true)
        .order('starts_at', { ascending: true })
        .limit(limit);

      if (error) {
        console.error('Error fetching featured events:', error.message);
        return [];
      }

      return (data || []).map((row) => mapEvent(row, locale));
    } catch (err) {
      console.error('Unexpected error fetching featured events:', err);
      return [];
    }
  }),

  getBySlug: cache(async (slug: string, locale: string = 'en') => {
    try {
      const supabase = await createClient();

      const { data, error } = await supabase
        .from('bursiya_events')
        .select('*')
        .eq('slug', slug)
        .eq('is_active', true)
        .maybeSingle();

      if (error) {
        console.error('Error fetching event by slug:', error.message);
        return null;
      }

      if (!data) return null;

      return mapEvent(data, locale);
    } catch (err) {
      console.error('Unexpected error fetching event by slug:', err);
      return null;
    }
  }),
};