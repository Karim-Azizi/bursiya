'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import ResourceForm from '@/components/forms/resource-form';

export default function EditResourcePage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [locale, setLocale] = useState('en');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any | null>(null);

  useEffect(() => {
    params.then((p) => {
      setLocale(p.locale);
      void loadData(p.id);
    });
  }, []);

  const loadData = async (id: string) => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('resources')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (error) {
        alert(error.message);
        return;
      }

      setData(data);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="py-10 text-center text-slate-500">Loading...</div>;
  }

  if (!data) {
    return <div className="py-10 text-center text-slate-500">Resource not found.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">
          Edit Resource
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Update this resource.
        </p>
      </div>

      <ResourceForm
        mode="edit"
        locale={locale}
        initialData={data}
        onSaved={() => router.push(`/${locale}/admin/resources`)}
      />
    </div>
  );
}