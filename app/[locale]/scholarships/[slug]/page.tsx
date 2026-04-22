import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { scholarshipsService } from '@/services/scholarships.service';
import ScholarshipDetail from '@/components/ui/scholarship-detail';

type Props = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ payment?: string }>;
};

function buildDescription(scholarship: any) {
  const raw =
    scholarship?.description ||
    scholarship?.meta_description ||
    scholarship?.eligibility ||
    scholarship?.howToApply ||
    '';

  const text = String(raw).trim();
  if (!text) {
    return scholarship?.title
      ? `Apply for ${scholarship.title} on Bursiya.`
      : 'Explore scholarship opportunities on Bursiya.';
  }

  return text.length > 160 ? `${text.slice(0, 157)}...` : text;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const { locale, slug } = await params;

    const scholarship =
      (await scholarshipsService.getBySlug(slug, locale)) ||
      (await scholarshipsService.getById(slug, locale));

    if (!scholarship) {
      return {
        title: 'Scholarship Not Found | Bursiya',
        description: 'The requested scholarship could not be found.',
      };
    }

    const title = scholarship?.title
      ? `${scholarship.title} | Bursiya`
      : 'Scholarship | Bursiya';

    return {
      title,
      description: buildDescription(scholarship),
      openGraph: {
        title,
        description: buildDescription(scholarship),
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description: buildDescription(scholarship),
      },
    };
  } catch (error) {
    return {
      title: 'Scholarship Not Found | Bursiya',
      description: 'The requested scholarship could not be found.',
    };
  }
}

export default async function ScholarshipPage({ params, searchParams }: Props) {
  try {
    const { locale, slug } = await params;
    const { payment } = await searchParams;

    setRequestLocale(locale);

    if (!slug || slug.trim() === '') {
      notFound();
    }

    const scholarship =
      (await scholarshipsService.getBySlug(slug, locale)) ||
      (await scholarshipsService.getById(slug, locale));

    if (!scholarship) {
      console.error('Scholarship not found for slug or id:', slug);
      notFound();
    }

    if (payment === 'success') {
      console.log('Payment successful for scholarship:', scholarship.id);
    }

    if (payment === 'cancelled') {
      console.log('Payment cancelled for scholarship:', scholarship.id);
    }

    return <ScholarshipDetail scholarship={scholarship} />;
  } catch (error) {
    console.error('Failed to load scholarship page:', error);
    notFound();
  }
}