'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import ScholarshipCard from './scholarship-card';

export default function FeaturedScholarships({ scholarships }: { scholarships: any[] }) {
  const locale = useLocale();
  const t = useTranslations('Home');

  if (!scholarships || scholarships.length === 0) {
    return null;
  }

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            {t('featured')}
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Hand-picked scholarships to help you achieve your academic goals
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {scholarships.map((scholarship: any) => (
            <ScholarshipCard key={scholarship.id} scholarship={scholarship} />
          ))}
        </div>

        <div className="text-center mt-12">
          <Link
            href={`/${locale}/scholarships`}
            className="inline-flex items-center px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition"
          >
            View All Scholarships
          </Link>
        </div>
      </div>
    </section>
  );
}