'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import UniversityForm from '@/components/forms/university-form';

export default function EditUniversityPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [locale, setLocale] = useState('en');
  const [id, setId] = useState('');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any | null>(null);

  useEffect(() => {
    params.then((p) => {
      setLocale(p.locale);
      setId(p.id);
      void loadData(p.id);
    });
  }, []);

  const loadData = async (recordId: string) => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('universities')
        .select('*')
        .eq('id', recordId)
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
    return <div className="py-10 text-center text-slate-500">University not found.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">
          Edit University
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Update university details and partnership information.
        </p>
      </div>

      <UniversityForm
        mode="edit"
        locale={locale}
        initialData={data}
        onSaved={() => router.push(`/${locale}/admin/universities`)}
      />
    </div>
  );
}