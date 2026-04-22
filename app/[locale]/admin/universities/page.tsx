'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function AdminUniversitiesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const supabase = useMemo(() => createClient(), []);
  const [locale, setLocale] = useState('en');
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    params.then((p) => setLocale(p.locale));
    void loadItems();
  }, []);

  const loadItems = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('universities')
        .select('*')
        .order('is_featured', { ascending: false })
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (error) {
        alert(error.message);
        return;
      }

      setItems(data || []);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm('Delete this university?');
    if (!confirmed) return;

    const { error } = await supabase
      .from('universities')
      .delete()
      .eq('id', id);

    if (error) {
      alert(error.message);
      return;
    }

    await loadItems();
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Universities
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage partner universities that provide scholarships and collaborate with Bursiya
            </p>
          </div>

          <Link
            href={`/${locale}/admin/universities/new`}
            className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            New University
          </Link>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        {loading ? (
          <div className="py-10 text-center text-slate-500">Loading...</div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
            No universities yet.
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 p-5 md:flex-row md:items-center md:justify-between"
              >
                <div className="flex items-start gap-4">
                  {item.logo_url ? (
                    <img
                      src={item.logo_url}
                      alt={item.name_en}
                      className="h-14 w-14 rounded-2xl border border-slate-200 object-contain bg-white p-2"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-500">
                      {(item.name_en || 'U').charAt(0)}
                    </div>
                  )}

                  <div>
                    <h3 className="font-semibold text-slate-900">
                      {item.name_en}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      /{locale}/universities/{item.slug}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {item.is_featured ? (
                        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                          Featured
                        </span>
                      ) : null}
                      {item.is_active ? (
                        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                          Active
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                          Inactive
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Link
                    href={`/${locale}/admin/universities/${item.id}/edit`}
                    className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    Edit
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="rounded-xl border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}