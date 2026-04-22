'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useState, useEffect } from 'react';
import { Filter, X } from 'lucide-react';

export default function ScholarshipFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale = useLocale();
  const t = useTranslations('Filters');
  const sT = useTranslations('Scholarships');
  
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [filters, setFilters] = useState({
    country: searchParams.get('country') || 'all',
    level: searchParams.get('level') || 'all',
    type: searchParams.get('type') || 'all',
  });

  // Available options (can be fetched from database)
  const countries = [
    { value: 'all', label: t('all_countries') },
    { value: 'USA', label: 'USA' },
    { value: 'UK', label: 'United Kingdom' },
    { value: 'Canada', label: 'Canada' },
    { value: 'Australia', label: 'Australia' },
    { value: 'Germany', label: 'Germany' },
    { value: 'France', label: 'France' },
    { value: 'Netherlands', label: 'Netherlands' },
    { value: 'Sweden', label: 'Sweden' },
    { value: 'Japan', label: 'Japan' },
    { value: 'China', label: 'China' },
    { value: 'Other', label: t('all_countries') === 'All Countries' ? 'Other' : 'دیگر' },
  ];

  const levels = [
    { value: 'all', label: t('all_levels') },
    { value: 'bachelor', label: t('bachelor') },
    { value: 'master', label: t('master') },
    { value: 'phd', label: t('phd') },
    { value: 'postdoc', label: t('postdoc') },
  ];

  const fundingTypes = [
    { value: 'all', label: t('all_types') },
    { value: 'fully_funded', label: sT('fully_funded') },
    { value: 'partial_funding', label: sT('partial') },
    { value: 'tuition_only', label: sT('tuition_only') },
    { value: 'stipend_only', label: sT('stipend_only') },
  ];

  const updateFilters = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([k, v]) => {
      if (v && v !== 'all') {
        params.set(k, v);
      }
    });
    
    const searchParam = searchParams.get('search');
    if (searchParam) {
      params.set('search', searchParam);
    }
    
    router.push(`/${locale}/scholarships${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const resetFilters = () => {
    setFilters({ country: 'all', level: 'all', type: 'all' });
    const searchParam = searchParams.get('search');
    if (searchParam) {
      router.push(`/${locale}/scholarships?search=${searchParam}`);
    } else {
      router.push(`/${locale}/scholarships`);
    }
  };

  const hasActiveFilters = filters.country !== 'all' || filters.level !== 'all' || filters.type !== 'all';

  // Count active filters
  const activeCount = [filters.country, filters.level, filters.type].filter(f => f !== 'all').length;

  return (
    <>
      {/* Mobile Filter Button */}
      <div className="lg:hidden mb-4">
        <button
          onClick={() => setIsMobileOpen(true)}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg shadow-sm"
        >
          <Filter className="h-4 w-4" />
          <span>{t('filter') || 'Filters'}</span>
          {activeCount > 0 && (
            <span className="ml-1 px-2 py-0.5 bg-indigo-600 text-white text-xs rounded-full">
              {activeCount}
            </span>
          )}
        </button>
      </div>

      {/* Desktop Filters */}
      <div className="hidden lg:block bg-white rounded-xl shadow-sm border border-gray-100 p-5 sticky top-20">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Filter className="h-4 w-4 text-indigo-600" />
            {t('filter') || 'Filters'}
          </h3>
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
            >
              <X className="h-3 w-3" />
              {t('reset')}
            </button>
          )}
        </div>
        
        <div className="space-y-5">
          {/* Country Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('country')}
            </label>
            <select
              value={filters.country}
              onChange={(e) => updateFilters('country', e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-gray-700"
            >
              {countries.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {/* Level of Study Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('level')}
            </label>
            <select
              value={filters.level}
              onChange={(e) => updateFilters('level', e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-gray-700"
            >
              {levels.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          {/* Funding Type Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('funding_type')}
            </label>
            <select
              value={filters.type}
              onChange={(e) => updateFilters('type', e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-gray-700"
            >
              {fundingTypes.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Reset Button */}
        <button
          onClick={resetFilters}
          className="w-full mt-6 px-4 py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg transition text-sm font-medium border border-gray-200"
        >
          {t('reset')}
        </button>

        {/* Active Filters Display */}
        {hasActiveFilters && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-500 mb-2">Active filters:</p>
            <div className="flex flex-wrap gap-2">
              {filters.country !== 'all' && (
                <span className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs rounded-full">
                  {countries.find(c => c.value === filters.country)?.label}
                </span>
              )}
              {filters.level !== 'all' && (
                <span className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs rounded-full">
                  {levels.find(l => l.value === filters.level)?.label}
                </span>
              )}
              {filters.type !== 'all' && (
                <span className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs rounded-full">
                  {fundingTypes.find(f => f.value === filters.type)?.label}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Filter Modal */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setIsMobileOpen(false)} />
          <div className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-xl max-h-[80vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-100 p-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Filter className="h-4 w-4 text-indigo-600" />
                {t('filter') || 'Filters'}
              </h3>
              <button onClick={() => setIsMobileOpen(false)} className="p-1 rounded-full hover:bg-gray-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="p-4 space-y-5">
              {/* Country Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('country')}
                </label>
                <select
                  value={filters.country}
                  onChange={(e) => updateFilters('country', e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg"
                >
                  {countries.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Level Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('level')}
                </label>
                <select
                  value={filters.level}
                  onChange={(e) => updateFilters('level', e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg"
                >
                  {levels.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Funding Type Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('funding_type')}
                </label>
                <select
                  value={filters.type}
                  onChange={(e) => updateFilters('type', e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg"
                >
                  {fundingTypes.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="sticky bottom-0 bg-white border-t border-gray-100 p-4 flex gap-3">
              <button
                onClick={resetFilters}
                className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg font-medium"
              >
                {t('reset')}
              </button>
              <button
                onClick={() => setIsMobileOpen(false)}
                className="flex-1 px-4 py-2.5 bg-indigo-600 text-white rounded-lg font-medium"
              >
                {t('apply')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}