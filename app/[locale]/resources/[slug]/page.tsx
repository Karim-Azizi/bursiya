import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { resourcesService } from '@/services/resources.service';

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

function buildDescription(resource: any) {
  const raw = String(resource?.seoDescription || resource?.excerpt || '').trim();
  if (!raw) return 'Explore Bursiya resources.';
  return raw.length > 160 ? `${raw.slice(0, 157)}...` : raw;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const resource = await resourcesService.getBySlug(slug, locale);

  if (!resource) {
    return {
      title: 'Resource Not Found | Bursiya',
      description: 'The requested resource could not be found.',
    };
  }

  const title = `${resource.seoTitle || resource.title} | Bursiya`;

  return {
    title,
    description: buildDescription(resource),
    openGraph: {
      title,
      description: buildDescription(resource),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: buildDescription(resource),
    },
  };
}

export default async function ResourceDetailPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('ResourcesPage');
  const resource = await resourcesService.getBySlug(slug, locale);

  if (!resource) notFound();

  return (
    <section className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-6">
        <Link
          href={`/${locale}/resources`}
          className="inline-flex items-center rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          {t('backToResources')}
        </Link>
      </div>

      <article className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        {resource.coverImageUrl ? (
          <img
            src={resource.coverImageUrl}
            alt={resource.title}
            className="mb-6 h-72 w-full rounded-3xl object-cover"
          />
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          {resource.category ? (
            <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
              {resource.category}
            </span>
          ) : null}

          {resource.isFeatured ? (
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
              {t('featured')}
            </span>
          ) : null}
        </div>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
          {resource.title}
        </h1>

        {resource.excerpt ? (
          <p className="mt-4 text-lg leading-8 text-slate-600">
            {resource.excerpt}
          </p>
        ) : null}

        {resource.content ? (
          <div className="mt-8 whitespace-pre-line text-sm leading-7 text-slate-700">
            {resource.content}
          </div>
        ) : null}

        <div className="mt-8 flex flex-wrap gap-3">
          {resource.externalUrl ? (
            <a
              href={resource.externalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              {t('visitLink')}
            </a>
          ) : null}

          {resource.fileUrl ? (
            <a
              href={resource.fileUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center rounded-2xl border border-slate-300 px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              {t('downloadFile')}
            </a>
          ) : null}
        </div>
      </article>
    </section>
  );
}