'use client';

import Link from 'next/link';
import { useLocale } from 'next-intl';
import { GraduationCap, Microscope, Briefcase, Globe, Heart, Code } from 'lucide-react';

const categories = [
  { name: 'Bachelor\'s', icon: GraduationCap, href: '/scholarships?level=bachelor', color: 'bg-indigo-500' },
  { name: 'Master\'s', icon: GraduationCap, href: '/scholarships?level=master', color: 'bg-purple-500' },
  { name: 'PhD', icon: Microscope, href: '/scholarships?level=phd', color: 'bg-pink-500' },
  { name: 'Postdoc', icon: Briefcase, href: '/scholarships?level=postdoc', color: 'bg-orange-500' },
  { name: 'International', icon: Globe, href: '/scholarships?type=fully_funded', color: 'bg-green-500' },
  { name: 'Medical', icon: Heart, href: '/scholarships?fields=Medicine', color: 'bg-red-500' },
  { name: 'Engineering', icon: Code, href: '/scholarships?fields=Engineering', color: 'bg-blue-500' },
];

export default function CategoriesSection() {
  const locale = useLocale();

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Browse by Category
          </h2>
          <p className="text-gray-600">
            Find scholarships tailored to your field of study
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.map((category) => (
            <Link
              key={category.name}
              href={`/${locale}${category.href}`}
              className="group"
            >
              <div className="bg-white border border-gray-200 rounded-lg p-6 text-center hover:shadow-md transition-all hover:border-indigo-200">
                <div className={`${category.color} w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform`}>
                  <category.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="font-semibold text-gray-900">{category.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}