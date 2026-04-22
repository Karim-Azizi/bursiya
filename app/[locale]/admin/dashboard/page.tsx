'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import {
  GraduationCap,
  Languages,
  Building2,
  Landmark,
  Tags,
  ShieldCheck,
  TrendingUp,
  Calendar,
  Eye,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

type DashboardData = {
  scholarships: number;
  translations: number;
  providers: number;
  organizations: number;
  taxonomy: number;
  auditLogs: number;
  seoRecords: number;
  searchIndex: number;
  redirects: number;
  events: number;
  recentScholarships: any[];
  recentTranslations: any[];
  recentEvents: any[];
};

export default function AdminDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const [locale, setLocale] = useState<string>('en');
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    params.then((p) => setLocale(p.locale));
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      const [
        scholarships,
        translations,
        providers,
        organizations,
        types,
        levels,
        tags,
        seo,
        searchIndex,
        redirects,
        auditLogs,
        events,
        recentScholarshipsData,
        recentTranslationsData,
        recentEventsData,
      ] = await Promise.all([
        supabase.from('scholarships').select('*', { count: 'exact', head: true }),
        supabase.from('scholarship_translations').select('*', { count: 'exact', head: true }),
        supabase.from('providers_universities').select('*', { count: 'exact', head: true }),
        supabase.from('organizations').select('*', { count: 'exact', head: true }),
        supabase.from('scholarship_types').select('*', { count: 'exact', head: true }),
        supabase.from('scholarship_levels').select('*', { count: 'exact', head: true }),
        supabase.from('scholarship_tags').select('*', { count: 'exact', head: true }),
        supabase.from('seo_meta').select('*', { count: 'exact', head: true }),
        supabase.from('search_index').select('*', { count: 'exact', head: true }),
        supabase.from('slug_redirects').select('*', { count: 'exact', head: true }),
        supabase.from('audit_logs').select('*', { count: 'exact', head: true }),
        supabase.from('bursiya_events').select('*', { count: 'exact', head: true }),
        supabase
          .from('scholarships')
          .select('id, slug, status, is_featured, is_fully_funded, primary_deadline, updated_at, created_at')
          .order('updated_at', { ascending: false })
          .limit(6),
        supabase
          .from('scholarship_translations')
          .select('scholarship_id, locale, title')
          .order('id', { ascending: false })
          .limit(24),
        supabase
          .from('bursiya_events')
          .select('id, slug, title_en, starts_at, is_live, is_active, updated_at')
          .order('updated_at', { ascending: false })
          .limit(6),
      ]);

      const titleMap = new Map();
      for (const row of recentTranslationsData.data || []) {
        const current = titleMap.get(row.scholarship_id) || {
          title: row.title || 'Untitled',
          locales: new Set(),
        };
        if (row.title && !current.title) current.title = row.title;
        current.locales.add(row.locale);
        titleMap.set(row.scholarship_id, current);
      }

      const recentWithTitles = (recentScholarshipsData.data || []).map((item: any) => ({
        ...item,
        titleInfo: titleMap.get(item.id),
      }));

      setData({
        scholarships: scholarships.count ?? 0,
        translations: translations.count ?? 0,
        providers: providers.count ?? 0,
        organizations: organizations.count ?? 0,
        taxonomy: (types.count ?? 0) + (levels.count ?? 0) + (tags.count ?? 0),
        auditLogs: auditLogs.count ?? 0,
        seoRecords: seo.count ?? 0,
        searchIndex: searchIndex.count ?? 0,
        redirects: redirects.count ?? 0,
        events: events.count ?? 0,
        recentScholarships: recentWithTitles,
        recentTranslations: recentTranslationsData.data || [],
        recentEvents: recentEventsData.data || [],
      });
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const statsCards = [
    {
      title: 'Scholarships',
      value: data?.scholarships || 0,
      icon: GraduationCap,
      accent: 'border-l-black',
    },
    {
      title: 'Translations',
      value: data?.translations || 0,
      icon: Languages,
      accent: 'border-l-red-600',
    },
    {
      title: 'Providers',
      value: data?.providers || 0,
      icon: Building2,
      accent: 'border-l-green-600',
    },
    {
      title: 'Organizations',
      value: data?.organizations || 0,
      icon: Landmark,
      accent: 'border-l-black',
    },
    {
      title: 'Taxonomy',
      value: data?.taxonomy || 0,
      icon: Tags,
      accent: 'border-l-red-600',
    },
    {
      title: 'Events',
      value: data?.events || 0,
      icon: Calendar,
      accent: 'border-l-green-600',
    },
    {
      title: 'Audit',
      value: data?.auditLogs || 0,
      icon: ShieldCheck,
      accent: 'border-l-black',
    },
  ];

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-black border-t-transparent"></div>
          <p className="mt-4 text-slate-500">Loading Bursiya dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      <div className="relative overflow-hidden rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
        <div className="absolute left-0 top-0 h-full w-1 flex flex-col">
          <div className="flex-1 bg-black"></div>
          <div className="flex-1 bg-red-600"></div>
          <div className="flex-1 bg-green-600"></div>
        </div>

        <div className="pl-4">
          <h1 className="text-2xl font-bold text-slate-900">
            Bursiya Scholarship Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage global scholarships for Afghan students
          </p>

          <div className="mt-4 flex gap-4 text-sm text-slate-600">
            <span className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {new Date().toLocaleDateString()}
            </span>
            <span className="flex items-center gap-1">
              <TrendingUp className="h-4 w-4" />
              System Active
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7">
        {statsCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.title}
              className={`border ${stat.accent} border-l-4 rounded-xl bg-white p-4 hover:shadow-md transition`}
            >
              <p className="text-xs text-slate-500">{stat.title}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {stat.value}
              </p>
              <Icon className="h-5 w-5 text-slate-400 mt-2" />
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="text-lg font-semibold mb-4">System Health</h3>
        <div className="space-y-3">
          {[
            { label: 'SEO', value: data?.seoRecords },
            { label: 'Search Index', value: data?.searchIndex },
            { label: 'Redirects', value: data?.redirects },
          ].map((item) => (
            <div key={item.label} className="flex justify-between text-sm">
              <span>{item.label}</span>
              <span className="font-semibold">{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-lg font-semibold mb-4">Recent Scholarships</h3>

          {data?.recentScholarships.length === 0 ? (
            <div className="text-center text-slate-500 py-6">
              No data yet
            </div>
          ) : (
            data?.recentScholarships.map((item: any) => (
              <div
                key={item.id}
                className="flex justify-between py-2 border-b last:border-none"
              >
                <div>
                  <p className="font-medium">
                    {item.titleInfo?.title || item.slug}
                  </p>
                  <p className="text-xs text-slate-500">
                    {new Date(item.updated_at).toLocaleDateString()}
                  </p>
                </div>
                <Eye className="h-4 w-4 text-slate-400" />
              </div>
            ))
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold">Recent Events</h3>
            <Link
              href={`/${locale}/admin/events`}
              className="text-sm font-medium text-indigo-600 hover:underline"
            >
              Manage Events
            </Link>
          </div>

          {data?.recentEvents.length === 0 ? (
            <div className="text-center text-slate-500 py-6">
              No events yet
            </div>
          ) : (
            data?.recentEvents.map((item: any) => (
              <div
                key={item.id}
                className="flex justify-between py-2 border-b last:border-none"
              >
                <div>
                  <p className="font-medium">
                    {item.title_en || item.slug}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.starts_at
                      ? new Date(item.starts_at).toLocaleDateString()
                      : 'No date'}
                  </p>
                </div>
                <Eye className="h-4 w-4 text-slate-400" />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}