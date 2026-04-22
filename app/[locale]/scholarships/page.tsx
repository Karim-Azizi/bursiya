import Link from 'next/link';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { scholarshipsService } from '@/services/scholarships.service';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<{
    search?: string;
    country?: string;
    level?: string;
    type?: string;
  }>;
};

function formatDeadline(value?: string | null, locale: string = 'en') {
  if (!value) return null;

  try {
    const date = new Date(value);
    const localeMap: Record<string, string> = {
      en: 'en-US',
      fa: 'fa-AF',
      ps: 'ps-AF',
    };

    return new Intl.DateTimeFormat(localeMap[locale] || 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  } catch {
    return value;
  }
}

function formatFundingType(value?: string | null) {
  if (!value) return '';
  return value
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export default async function ScholarshipsPage({
  params,
  searchParams,
}: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const resolvedSearchParams = searchParams ? await searchParams : {};
  const t = await getTranslations('Scholarships');

  const filters = {
    search: resolvedSearchParams?.search || '',
    country: resolvedSearchParams?.country || '',
    level: resolvedSearchParams?.level || '',
    type: resolvedSearchParams?.type || '',
  };

  const scholarships = await scholarshipsService.getAll(locale, filters);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      {/* HERO */}
      <div className="mb-10 rounded-3xl border border-slate-200 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-6 py-10 text-white shadow-sm md:px-10">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            {t('all')}
          </h1>
          <p className="mt-3 text-sm text-white/90 md:text-base">
            Discover verified scholarship opportunities from around the world in
            English, Dari, and Pashto.
          </p>
        </div>
      </div>

      {/* FILTER / SEARCH */}
      <form className="mb-8 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <input
            type="text"
            name="search"
            defaultValue={filters.search}
            placeholder={t.has?.('search_placeholder') ? t('search_placeholder') : 'Search scholarships...'}
            className="rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 xl:col-span-2"
          />

          <input
            type="text"
            name="country"
            defaultValue={filters.country}
            placeholder={t.has?.('country') ? t('country') : 'Country'}
            className="rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          />

          <select
            name="level"
            defaultValue={filters.level}
            className="rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          >
            <option value="">{t.has?.('all') ? t('all') : 'All'}</option>
            <option value="bachelor">Bachelor</option>
            <option value="master">Master</option>
            <option value="phd">PhD</option>
            <option value="postdoc">Postdoc</option>
          </select>

          <select
            name="type"
            defaultValue={filters.type}
            className="rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          >
            <option value="">{t.has?.('all') ? t('all') : 'All'}</option>
            <option value="fully_funded">Fully Funded</option>
            <option value="partial_funding">Partial Funding</option>
            <option value="tuition_only">Tuition Only</option>
            <option value="stipend_only">Stipend Only</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="submit"
            className="inline-flex items-center rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            {t.has?.('apply') ? t('apply') : 'Search'}
          </button>

          <Link
            href={`/${locale}/scholarships`}
            className="inline-flex items-center rounded-2xl border border-slate-300 px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            {t.has?.('reset') ? t('reset') : 'Reset'}
          </Link>
        </div>
      </form>

      {/* RESULTS */}
      {scholarships.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600 shadow-sm">
          {t('no_scholarships')}
        </div>
      ) : (
        <>
          <div className="mb-5 text-sm text-slate-500">
            {t('found')} {scholarships.length} {t('opportunities')}
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {scholarships.map((item: any) => {
              const deadline = formatDeadline(item.primary_deadline || item.deadline, locale);
              const fundingType = formatFundingType(item.funding_type || item.fundingType);

              return (
                <article
                  key={item.id}
                  className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="line-clamp-2 text-xl font-semibold text-slate-900 transition group-hover:text-indigo-600">
                        {item.title}
                      </h2>

                      {(item.provider_name || item.provider) && (
                        <p className="mt-2 text-sm text-slate-500">
                          {t('by')} {item.provider_name || item.provider}
                        </p>
                      )}
                    </div>

                    {item.is_featured ? (
                      <span className="shrink-0 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                        {t('featured')}
                      </span>
                    ) : null}
                  </div>

                  {(item.country || item.city) && (
                    <p className="mt-3 text-sm text-slate-500">
                      {item.country}
                      {item.city ? ` • ${item.city}` : ''}
                    </p>
                  )}

                  {item.description ? (
                    <p className="mt-4 line-clamp-4 text-sm leading-6 text-slate-700">
                      {item.description}
                    </p>
                  ) : null}

                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl bg-slate-50 p-3">
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                        {t('deadline')}
                      </p>
                      <p className="mt-1 text-sm font-medium text-slate-800">
                        {deadline || t('no_deadline')}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-slate-50 p-3">
                      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                        {t('funding')}
                      </p>
                      <p className="mt-1 text-sm font-medium text-slate-800">
                        {fundingType || '—'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6">
                    <Link
                      href={`/${locale}/scholarships/${item.slug}`}
                      className="inline-flex items-center rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
                    >
                      {t('view_details')}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}