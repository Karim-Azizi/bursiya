import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { universitiesService } from '@/services/universities.service';
import { scholarshipsService } from '@/services/scholarships.service';

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

function buildDescription(university: any) {
  const raw = String(university?.seoDescription || university?.description || '').trim();
  if (!raw) return `Explore university partnership details on Bursiya.`;
  return raw.length > 160 ? `${raw.slice(0, 157)}...` : raw;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const university = await universitiesService.getBySlug(slug, locale);

  if (!university) {
    return {
      title: 'University Not Found | Bursiya',
      description: 'The requested university could not be found.',
    };
  }

  const title = `${university.seoTitle || university.name} | Bursiya`;

  return {
    title,
    description: buildDescription(university),
    openGraph: {
      title,
      description: buildDescription(university),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: buildDescription(university),
    },
  };
}

export default async function UniversityDetailPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('UniversitiesPage');
  const university = await universitiesService.getBySlug(slug, locale);

  if (!university) notFound();

  const allScholarships = await scholarshipsService.getAll(locale);
  const relatedScholarships = allScholarships.filter((s: any) => {
    const provider = String(s.provider_name || s.provider || '').trim().toLowerCase();
    const universityName = String(university.name || '').trim().toLowerCase();
    return provider && universityName && provider === universityName;
  });

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6">
        <Link
          href={`/${locale}/universities`}
          className="inline-flex items-center rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          {t.has?.('backToUniversities')
            ? t('backToUniversities')
            : 'Back to universities'}
        </Link>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-5">
            {university.logoUrl ? (
              <img
                src={university.logoUrl}
                alt={university.name}
                className="h-20 w-20 rounded-3xl border border-slate-200 object-contain bg-white p-3"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-slate-200 bg-slate-50 text-2xl font-semibold text-slate-500">
                {university.name?.charAt(0) || 'U'}
              </div>
            )}

            <div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                {university.name}
              </h1>

              {(university.country || university.city) && (
                <p className="mt-2 text-sm text-slate-500">
                  {university.country}
                  {university.city ? ` • ${university.city}` : ''}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                {university.isFeatured ? (
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                    {t.has?.('featured') ? t('featured') : 'Featured'}
                  </span>
                ) : null}

                {university.acceptsBursiyaStudents ? (
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                    {t.has?.('collaborationBadge')
                      ? t('collaborationBadge')
                      : 'Bursiya partner'}
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          {university.website ? (
            <a
              href={university.website}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              {t('visitWebsite')}
            </a>
          ) : null}
        </div>

        {university.description ? (
          <div className="mt-8 rounded-2xl bg-slate-50 p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              {t.has?.('aboutUniversity') ? t('aboutUniversity') : 'About this university'}
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-700">
              {university.description}
            </p>
          </div>
        ) : null}

        <div className="mt-10">
          <h2 className="text-xl font-semibold text-slate-900">
            {t.has?.('relatedScholarships')
              ? t('relatedScholarships')
              : 'Scholarships from this university'}
          </h2>

          {relatedScholarships.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
              {t.has?.('noRelatedScholarships')
                ? t('noRelatedScholarships')
                : 'No scholarships found yet.'}
            </div>
          ) : (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {relatedScholarships.map((item: any) => (
                <Link
                  key={item.id}
                  href={`/${locale}/scholarships/${item.slug}`}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:bg-white hover:shadow-sm"
                >
                  <h3 className="font-semibold text-slate-900">{item.title}</h3>
                  {(item.country || item.city) && (
                    <p className="mt-2 text-sm text-slate-500">
                      {item.country}
                      {item.city ? ` • ${item.city}` : ''}
                    </p>
                  )}
                  {item.description ? (
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-700">
                      {item.description}
                    </p>
                  ) : null}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}