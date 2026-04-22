'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

function toCsv(rows: any[]) {
  const headers = [
    'full_name',
    'email',
    'phone',
    'whatsapp',
    'country',
    'city',
    'study_level',
    'school_name',
    'field_of_study',
    'purpose',
    'message',
    'preferred_language',
    'status',
    'admin_notes',
    'created_at'
  ];

  const escapeCell = (value: unknown) =>
    `"${String(value ?? '').replace(/"/g, '""')}"`;

  const lines = [
    headers.join(','),
    ...rows.map((row) =>
      headers.map((key) => escapeCell(row[key])).join(',')
    ),
  ];

  return lines.join('\n');
}

export default function AdminContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const supabase = useMemo(() => createClient(), []);
  const [locale, setLocale] = useState('en');
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    params.then((p) => setLocale(p.locale));
    void loadItems();
  }, []);

  const loadItems = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('contact_submissions')
        .select('*')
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

  const filtered = items.filter((item) => {
    const statusOk = statusFilter === 'all' || item.status === statusFilter;
    const q = search.trim().toLowerCase();
    const searchOk =
      !q ||
      String(item.full_name || '').toLowerCase().includes(q) ||
      String(item.email || '').toLowerCase().includes(q) ||
      String(item.study_level || '').toLowerCase().includes(q) ||
      String(item.school_name || '').toLowerCase().includes(q);

    return statusOk && searchOk;
  });

  const exportCsv = () => {
    const csv = toCsv(filtered);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'bursiya-contact-submissions.csv';
    a.click();

    URL.revokeObjectURL(url);
  };

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase
      .from('contact_submissions')
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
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
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Contact Submissions
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage student inquiries and export submissions as CSV
            </p>
          </div>

          <button
            onClick={exportCsv}
            className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
            type="button"
          >
            Export CSV
          </button>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-[1fr_220px]">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, study level..."
            className="rounded-2xl border border-slate-300 px-4 py-3 text-sm"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-2xl border border-slate-300 px-4 py-3 text-sm"
          >
            <option value="all">All status</option>
            <option value="new">New</option>
            <option value="reviewed">Reviewed</option>
            <option value="contacted">Contacted</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        {loading ? (
          <div className="py-10 text-center text-slate-500">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
            No submissions found.
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 p-5"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="space-y-2">
                    <h3 className="font-semibold text-slate-900">
                      {item.full_name}
                    </h3>

                    <p className="text-sm text-slate-600">{item.email}</p>

                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                        {item.study_level}
                      </span>
                      {item.status ? (
                        <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
                          {item.status}
                        </span>
                      ) : null}
                    </div>

                    {item.school_name ? (
                      <p className="text-sm text-slate-500">
                        School/Institution: {item.school_name}
                      </p>
                    ) : null}

                    {item.field_of_study ? (
                      <p className="text-sm text-slate-500">
                        Field: {item.field_of_study}
                      </p>
                    ) : null}

                    {item.message ? (
                      <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-700">
                        {item.message}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => updateStatus(item.id, 'reviewed')}
                      className="rounded-xl border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50"
                    >
                      Mark Reviewed
                    </button>
                    <button
                      type="button"
                      onClick={() => updateStatus(item.id, 'contacted')}
                      className="rounded-xl border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50"
                    >
                      Mark Contacted
                    </button>
                    <button
                      type="button"
                      onClick={() => updateStatus(item.id, 'archived')}
                      className="rounded-xl border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50"
                    >
                      Archive
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}