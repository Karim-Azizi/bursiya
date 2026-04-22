import Link from 'next/link';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { universitiesService } from '@/services/universities.service';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<{ search?: string }>;
};

export default async function UniversitiesPage({
  params,
  searchParams,
}: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const resolvedSearchParams = searchParams ? await searchParams : {};
  const search = resolvedSearchParams?.search?.trim() || '';

  const t = await getTranslations('UniversitiesPage');
  const universities = await universitiesService.getAll(locale, { search });

  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-10 rounded-3xl border border-slate-200 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-6 py-10 text-white shadow-sm md:px-10">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            {t('title')}
          </h1>
          <p className="mt-3 text-sm text-white/90 md:text-base">
            {t('description')}
          </p>
        </div>
      </div>

      <form className="mb-8 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-[1fr_auto]">
          <input
            type="text"
            name="search"
            defaultValue={search}
            placeholder={
              t.has?.('searchPlaceholder')
                ? t('searchPlaceholder')
                : 'Search universities...'
            }
            className="rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          />
          <button
            type="submit"
            className="rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            {t.has?.('searchButton') ? t('searchButton') : 'Search'}
          </button>
        </div>
      </form>

      {universities.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600 shadow-sm">
          {t('empty')}
        </div>
      ) : (
        <>
          <div className="mb-5 text-sm text-slate-500">
            {universities.length}{' '}
            {t.has?.('results') ? t('results') : 'results'}
          </div>

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {universities.map((item) => (
              <Link
                key={item.id}
                href={`/${locale}/universities/${item.slug}`}
                className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="flex h-full flex-col">
                  <div className="flex items-start justify-between gap-3">
                    {item.logoUrl ? (
                      <img
                        src={item.logoUrl}
                        alt={item.name}
                        className="h-14 w-14 rounded-2xl object-contain border border-slate-200 bg-white p-2"
                      />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-lg font-semibold text-slate-500">
                        {item.name?.charAt(0) || 'U'}
                      </div>
                    )}

                    {item.isFeatured ? (
                      <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                        {t.has?.('featured') ? t('featured') : 'Featured'}
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-4">
                    <h2 className="line-clamp-2 text-xl font-semibold text-slate-900 transition group-hover:text-indigo-600">
                      {item.name}
                    </h2>

                    {(item.country || item.city) && (
                      <p className="mt-2 text-sm text-slate-500">
                        {item.country}
                        {item.city ? ` • ${item.city}` : ''}
                      </p>
                    )}

                    {item.description ? (
                      <p className="mt-4 line-clamp-4 text-sm leading-6 text-slate-700">
                        {item.description}
                      </p>
                    ) : null}
                  </div>

                  <div className="mt-6 flex items-center justify-between">
                    <span className="inline-flex items-center rounded-xl bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 transition hover:bg-indigo-100">
                      {t.has?.('viewUniversity') ? t('viewUniversity') : 'View university'}
                    </span>

                    {item.website ? (
                      <span className="text-xs text-slate-400">
                        {t.has?.('websiteAvailable')
                          ? t('websiteAvailable')
                          : 'Website available'}
                      </span>
                    ) : null}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </section>
  );
}