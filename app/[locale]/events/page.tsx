import Link from 'next/link';
import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { CalendarDays, MapPin, ArrowRight, Radio } from 'lucide-react';
import { eventsService } from '@/services/events.service';

function getDateLocale(locale: string) {
  if (locale === 'fa') return 'fa-AF';
  if (locale === 'ps') return 'ps-AF';
  return 'en-US';
}

function formatDateTime(value: string, locale: string) {
  try {
    return new Intl.DateTimeFormat(getDateLocale(locale), {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value));
  } catch {
    return value;
  }
}

export default async function EventsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations('EventsPage');
  const events = await eventsService.getAll(locale);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-10 rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-indigo-50 p-8 shadow-sm">
        <div className="max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-sm ring-1 ring-slate-200">
            <Radio className="h-3.5 w-3.5 text-red-500" />
            Bursiya Events
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
            {t('title')}
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 md:text-base">
            {t('description')}
          </p>
        </div>
      </div>

      {events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600 shadow-sm">
          {t('empty')}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {events.map((event) => (
            <article
              key={event.id}
              className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative h-52 w-full overflow-hidden bg-slate-100">
                {event.coverImageUrl ? (
                  <Image
                    src={event.coverImageUrl}
                    alt={event.title || 'Event cover'}
                    fill
                    className="object-cover transition duration-300 group-hover:scale-[1.02]"
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-sm text-slate-500">
                    Bursiya Event
                  </div>
                )}

                <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                  {event.isLive ? (
                    <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700 shadow-sm">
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

              <div className="p-6">
                <h2 className="line-clamp-2 text-xl font-semibold text-slate-900">
                  {event.title}
                </h2>

                {event.summary ? (
                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
                    {event.summary}
                  </p>
                ) : null}

                <div className="mt-5 space-y-2 text-sm text-slate-500">
                  {event.startsAt ? (
                    <div className="flex items-start gap-2">
                      <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      <span>{formatDateTime(event.startsAt, locale)}</span>
                    </div>
                  ) : null}

                  {event.location ? (
                    <div className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      <span className="line-clamp-2">{event.location}</span>
                    </div>
                  ) : null}
                </div>

                <Link
                  href={`/${locale}/events/${event.slug}`}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
                >
                  {t('viewDetails')}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}