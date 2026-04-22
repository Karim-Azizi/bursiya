import Link from 'next/link';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { resourcesService } from '@/services/resources.service';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<{ search?: string; category?: string }>;
};

export default async function ResourcesPage({
  params,
  searchParams,
}: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const resolvedSearchParams = searchParams ? await searchParams : {};
  const search = resolvedSearchParams?.search?.trim() || '';
  const category = resolvedSearchParams?.category?.trim() || '';

  const t = await getTranslations('ResourcesPage');
  const resources = await resourcesService.getAll(locale, { search, category });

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
        <div className="grid gap-3 md:grid-cols-[1fr_220px_auto]">
          <input
            type="text"
            name="search"
            defaultValue={search}
            placeholder={t('searchPlaceholder')}
            className="rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          />

          <input
            type="text"
            name="category"
            defaultValue={category}
            placeholder={t('category')}
            className="rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          />

          <button
            type="submit"
            className="rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            {t('searchButton')}
          </button>
        </div>
      </form>

      {resources.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600 shadow-sm">
          {t('empty')}
        </div>
      ) : (
        <>
          <div className="mb-5 text-sm text-slate-500">
            {resources.length} {t('results')}
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {resources.map((item) => (
              <article
                key={item.id}
                className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                {item.coverImageUrl ? (
                  <img
                    src={item.coverImageUrl}
                    alt={item.title}
                    className="mb-4 h-48 w-full rounded-2xl object-cover"
                  />
                ) : null}

                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="line-clamp-2 text-xl font-semibold text-slate-900 transition group-hover:text-indigo-600">
                      {item.title}
                    </h2>

                    {item.category ? (
                      <p className="mt-2 text-sm text-slate-500">{item.category}</p>
                    ) : null}
                  </div>

                  {item.isFeatured ? (
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                      {t('featured')}
                    </span>
                  ) : null}
                </div>

                {item.excerpt ? (
                  <p className="mt-4 line-clamp-4 text-sm leading-6 text-slate-700">
                    {item.excerpt}
                  </p>
                ) : null}

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href={`/${locale}/resources/${item.slug}`}
                    className="inline-flex items-center rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
                  >
                    {t('viewDetails')}
                  </Link>

                  {item.externalUrl ? (
                    <a
                      href={item.externalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center rounded-2xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                    >
                      {t('visitLink')}
                    </a>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}