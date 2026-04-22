import { createClient } from '@/lib/supabase/server';

export const contactService = {
  async create(payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
    locale: 'en' | 'fa' | 'ps';
  }) {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('contact_messages')
      .insert({
        name: payload.name,
        email: payload.email,
        subject: payload.subject,
        message: payload.message,
        locale: payload.locale,
      })
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  },
};