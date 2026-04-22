import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import {
  CalendarDays,
  Clock3,
  MapPin,
  ArrowLeft,
  Radio,
  ExternalLink,
} from 'lucide-react';
import { eventsService } from '@/services/events.service';

function getDateLocale(locale: string) {
  if (locale === 'fa') return 'fa-AF';
  if (locale === 'ps') return 'ps-AF';
  return 'en-US';
}

function formatDateTime(value: string, locale: string) {
  try {
    return new Intl.DateTimeFormat(getDateLocale(locale), {
      dateStyle: 'full',
      timeStyle: 'short',
    }).format(new Date(value));
  } catch {
    return value;
  }
}

export default async function EventDetailsPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const t = await getTranslations('EventDetailsPage');
  const event = await eventsService.getBySlug(slug, locale);

  if (!event) {
    notFound();
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-6">
        <Link
          href={`/${locale}/events`}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('backToEvents')}
        </Link>
      </div>

      <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="relative h-64 w-full bg-slate-100 md:h-80">
          {event.coverImageUrl ? (
            <Image
              src={event.coverImageUrl}
              alt={event.title || 'Event cover'}
              fill
              className="object-cover"
              sizes="100vw"
              priority
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-500">
              Bursiya Event
            </div>
          )}

          <div className="absolute left-6 top-6 flex flex-wrap gap-2">
            {event.isLive ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700 shadow-sm">
                <Radio className="h-3.5 w-3.5" />
                {t('live')}
              </span>
            ) : null}

            {event.isFeatured ? (
              <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 shadow-sm">
                {t('featured')}
              </span>
            ) : null}
          </div>
        </div>

        <div className="p-6 md:p-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            {event.title}
          </h1>

          {event.summary ? (
            <p className="mt-4 text-base leading-7 text-slate-600 md:text-lg">
              {event.summary}
            </p>
          ) : null}

          <div className="mt-8 grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 md:grid-cols-2">
            {event.startsAt ? (
              <div className="flex items-start gap-3">
                <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {t('startsAt')}
                  </p>
                  <p className="text-sm text-slate-600">
                    {formatDateTime(event.startsAt, locale)}
                  </p>
                </div>
              </div>
            ) : null}

            {event.endsAt ? (
              <div className="flex items-start gap-3">
                <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {t('endsAt')}
                  </p>
                  <p className="text-sm text-slate-600">
                    {formatDateTime(event.endsAt, locale)}
                  </p>
                </div>
              </div>
            ) : null}

            {event.location ? (
              <div className="flex items-start gap-3 md:col-span-2">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {t('location')}
                  </p>
                  <p className="text-sm text-slate-600">{event.location}</p>
                </div>
              </div>
            ) : null}
          </div>

          {event.description ? (
            <div className="prose prose-slate mt-8 max-w-none whitespace-pre-line text-slate-700">
              {event.description}
            </div>
          ) : null}

          {event.meetingUrl ? (
            <div className="mt-8">
              <a
                href={event.meetingUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-700"
              >
                {t('joinEvent')}
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          ) : null}
        </div>
      </article>
    </section>
  );
}