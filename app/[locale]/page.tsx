import { setRequestLocale } from 'next-intl/server';
import { scholarshipsService } from '@/services/scholarships.service';
import HeroSection from '@/components/ui/hero-section';
import FeaturedScholarships from '@/components/ui/featured-scholarships';
import CategoriesSection from '@/components/ui/categories-section';
import HowItWorks from '@/components/ui/how-it-works';

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  
  let featuredScholarships = [];
  
  try {
    featuredScholarships = await scholarshipsService.getFeatured(locale, 6);
  } catch (error) {
    console.error('Failed to fetch featured scholarships:', error);
    featuredScholarships = [];
  }

  return (
    <>
      <HeroSection />
      <FeaturedScholarships scholarships={featuredScholarships} />
      <CategoriesSection />
      <HowItWorks />
    </>
  );
}