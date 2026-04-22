import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';

export const providersService = {
  getAll: cache(async () => {
    try {
      const supabase = await createClient();

      const { data, error } = await supabase
        .from('providers_universities')
        .select(`
          *,
          countries (
            id,
            name
          )
        `)
        .eq('is_active', true)
        .order('name', { ascending: true });

      if (error) {
        console.error('Error fetching universities/providers:', error.message);
        return [];
      }

      return data || [];
    } catch (err) {
      console.error('Unexpected error fetching universities/providers:', err);
      return [];
    }
  }),

  getBySlug: cache(async (slug: string) => {
    try {
      const supabase = await createClient();

      const { data, error } = await supabase
        .from('providers_universities')
        .select(`
          *,
          countries (
            id,
            name
          )
        `)
        .eq('slug', slug)
        .eq('is_active', true)
        .maybeSingle();

      if (error) {
        console.error('Error fetching provider by slug:', error.message);
        return null;
      }

      return data || null;
    } catch (err) {
      console.error('Unexpected error fetching provider by slug:', err);
      return null;
    }
  }),
};