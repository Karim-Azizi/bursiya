import { getTranslations, setRequestLocale } from 'next-intl/server';
import ContactForm from '@/components/forms/contact-form';

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('ContactPage');

  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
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

      <ContactForm locale={locale} />
    </section>
  );
}