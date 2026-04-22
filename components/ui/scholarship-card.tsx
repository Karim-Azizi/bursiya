'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { Calendar, MapPin, DollarSign, ExternalLink } from 'lucide-react';

export default function ScholarshipCard({ scholarship }: { scholarship: any }) {
  const locale = useLocale();
  const t = useTranslations('Scholarships');
  
  const deadline = scholarship.primary_deadline ? new Date(scholarship.primary_deadline) : null;
  const isExpired = deadline ? deadline.getTime() < Date.now() : false;
  const isDeadlineSoon = deadline ? (deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24) < 30 : false;

  const getFundingTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      fully_funded: t('fully_funded'),
      partial_funding: t('partial'),
      tuition_only: t('tuition_only'),
      stipend_only: t('stipend_only'),
    };
    return types[type] || t('partial');
  };

  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 group">
      <div className="p-6">
        {/* Header */}
        <div className="flex justify-between items-start mb-3">
          <Link href={`/${locale}/scholarships/${scholarship.slug}`} className="flex-1">
            <h3 className="text-xl font-semibold text-gray-900 group-hover:text-indigo-600 transition line-clamp-2">
              {scholarship.title}
            </h3>
          </Link>
          {scholarship.is_featured && (
            <span className="ml-2 px-2 py-1 bg-gradient-to-r from-yellow-400 to-yellow-500 text-white text-xs font-semibold rounded-full shadow-sm">
              {t('featured')}
            </span>
          )}
        </div>

        {/* Provider */}
        <p className="text-gray-600 text-sm mb-3">
          {t('by')} {scholarship.provider_name || 'Unknown Provider'}
        </p>

        {/* Description */}
        <p className="text-gray-500 text-sm mb-4 line-clamp-2">
          {scholarship.description || 'No description available.'}
        </p>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {deadline && (
            <div className="flex items-center text-gray-600 text-sm">
              <Calendar className={`h-4 w-4 mr-2 flex-shrink-0 ${isExpired ? 'text-red-500' : isDeadlineSoon ? 'text-orange-500' : 'text-gray-400'}`} />
              <span className={isExpired ? 'text-red-500' : isDeadlineSoon ? 'text-orange-500' : ''}>
                {isExpired ? t('expired') : deadline.toLocaleDateString()}
              </span>
            </div>
          )}
          <div className="flex items-center text-gray-600 text-sm">
            <MapPin className="h-4 w-4 mr-2 flex-shrink-0 text-gray-400" />
            <span className="truncate">{scholarship.country || t('global')}</span>
          </div>
          {scholarship.funding_amount > 0 && (
            <div className="flex items-center text-gray-600 text-sm">
              <DollarSign className="h-4 w-4 mr-2 flex-shrink-0 text-gray-400" />
              <span>
                {scholarship.funding_currency || '$'}
                {scholarship.funding_amount.toLocaleString()}
              </span>
            </div>
          )}
          <div className="flex items-center text-gray-600 text-sm">
            <span className="capitalize">{getFundingTypeLabel(scholarship.funding_type)}</span>
          </div>
        </div>

        {/* Action Button */}
        <Link
          href={`/${locale}/scholarships/${scholarship.slug}`}
          className={`inline-flex items-center justify-center w-full px-4 py-2.5 rounded-lg transition-all duration-200 font-medium ${
            isExpired
              ? 'bg-gray-100 cursor-not-allowed text-gray-500'
              : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-md hover:shadow-lg'
          }`}
          onClick={(e) => isExpired && e.preventDefault()}
        >
          <span>{isExpired ? t('expired') : t('view_details')}</span>
          {!isExpired && <ExternalLink className="h-4 w-4 ml-2" />}
        </Link>
      </div>
    </div>
  );
}