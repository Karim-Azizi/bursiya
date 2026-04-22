'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import {
  Calendar, MapPin, DollarSign, Building2,
  Globe, FileText, CheckCircle, Clock,
  ExternalLink, Share2, Bookmark, Award,
  GraduationCap, Languages, Shield,
  Mail, Phone, AlertCircle, ChevronRight,
  Sparkles, Target, Star, Lock, Eye
} from 'lucide-react';
import { useState, useEffect } from 'react';

interface ScholarshipDetailProps {
  scholarship: any;
}

export default function ScholarshipDetail({ scholarship }: ScholarshipDetailProps) {
  const locale = useLocale();
  const t = useTranslations('ScholarshipDetail');
  const sT = useTranslations('Scholarships');

  const [saved, setSaved] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [isLoadingPayment, setIsLoadingPayment] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const savedIds = JSON.parse(localStorage.getItem('savedScholarships') || '[]');
    setSaved(savedIds.includes(scholarship.id));
  }, [scholarship.id]);

  const deadline = scholarship.primary_deadline ? new Date(scholarship.primary_deadline) : null;
  const isExpired = deadline ? deadline.getTime() < Date.now() : false;
  const isDeadlineSoon = deadline
    ? (deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24) < 30
    : false;

  const isPremium = scholarship.is_featured || scholarship.funding_amount > 50000;
  const [showFullDetails, setShowFullDetails] = useState(!isPremium);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('payment') === 'success') {
        setShowFullDetails(true);
      }
    }
  }, []);

  const handleSave = () => {
    const savedIds = JSON.parse(localStorage.getItem('savedScholarships') || '[]');

    if (saved) {
      const newIds = savedIds.filter((id: string) => id !== scholarship.id);
      localStorage.setItem('savedScholarships', JSON.stringify(newIds));
    } else {
      savedIds.push(scholarship.id);
      localStorage.setItem('savedScholarships', JSON.stringify(savedIds));
    }

    setSaved(!saved);
  };

  const handleShare = async () => {
    if (navigator.share && isClient) {
      try {
        await navigator.share({
          title: scholarship.title,
          text: scholarship.description?.substring(0, 200),
          url: window.location.href,
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      await navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  const handleUnlockPremium = async () => {
    setIsLoadingPayment(true);

    try {
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          scholarshipId: scholarship.id,
          scholarshipTitle: scholarship.title,
          scholarshipSlug: scholarship.slug,
          price: 499,
          locale: ['en', 'fa', 'ps'].includes(locale) ? locale : 'en',
        }),
      });

      const data = await response.json();

      if (data.url) {
        window.location.href = data.url;
        return;
      }

      throw new Error(data?.error || 'Failed to create checkout session');
    } catch (error) {
      console.error('Payment error:', error);
      alert('Payment failed. Please try again.');
      setIsLoadingPayment(false);
    }
  };

  const handleTrackApplication = () => {
    console.log('Application clicked for scholarship:', scholarship.id);

    if (typeof window !== 'undefined') {
      // @ts-ignore
      gtag?.('event', 'apply_click', {
        scholarship_id: scholarship.id,
        scholarship_title: scholarship.title,
        provider: scholarship.provider_name,
      });
    }
  };

  const getFundingTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      fully_funded: 'bg-green-100 text-green-700',
      partial_funding: 'bg-blue-100 text-blue-700',
      tuition_only: 'bg-purple-100 text-purple-700',
      stipend_only: 'bg-orange-100 text-orange-700',
    };
    return colors[type] || 'bg-gray-100 text-gray-700';
  };

  const getFundingTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      fully_funded: sT('fully_funded'),
      partial_funding: sT('partial'),
      tuition_only: sT('tuition_only'),
      stipend_only: sT('stipend_only'),
    };
    return labels[type] || sT('partial');
  };

  const eligibleDegrees = scholarship.eligible_degrees || [];
  const eligibleFields = scholarship.eligible_fields || [];
  const languageRequirements = scholarship.language_requirements || [];
  const coverageDetails = scholarship.coverage_details || [];
  const ageLimits = scholarship.age_limits || {};

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-5xl mx-auto">
          <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
            <Link href={`/${locale}`} className="hover:text-indigo-600 transition">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link href={`/${locale}/scholarships`} className="hover:text-indigo-600 transition">
              {sT('all')}
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-gray-900 font-medium truncate">{scholarship.title}</span>
          </nav>

          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden mb-6">
            {scholarship.is_featured && (
              <div className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-6 py-2 text-sm font-medium flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  Featured Scholarship
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <Eye className="h-3 w-3" />
                  {scholarship.views_count || 0} views
                </div>
              </div>
            )}

            <div className="p-6 md:p-8">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="flex-1">
                  <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 mb-3">
                    {scholarship.title}
                  </h1>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Building2 className="h-4 w-4" />
                    <span>{t('by') || 'by'} {scholarship.provider_name || 'Unknown Provider'}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={handleSave}
                    className="p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition group"
                    aria-label="Save scholarship"
                  >
                    <Bookmark
                      className={`h-5 w-5 transition ${
                        saved
                          ? 'fill-indigo-600 text-indigo-600'
                          : 'text-gray-500 group-hover:text-indigo-600'
                      }`}
                    />
                  </button>

                  <button
                    onClick={handleShare}
                    className="p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition group"
                    aria-label="Share scholarship"
                  >
                    <Share2 className="h-5 w-5 text-gray-500 group-hover:text-indigo-600 transition" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-indigo-50 rounded-lg">
                  <Calendar className="h-5 w-5 text-indigo-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">
                    {t('application_deadline')}
                  </p>
                  {deadline ? (
                    <>
                      <p className={`font-semibold text-lg ${
                        isExpired ? 'text-red-600' : isDeadlineSoon ? 'text-orange-600' : 'text-gray-900'
                      }`}>
                        {deadline.toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </p>
                      {isDeadlineSoon && !isExpired && (
                        <span className="text-xs text-orange-500 mt-1 inline-block">
                          ⏰ Deadline approaching!
                        </span>
                      )}
                    </>
                  ) : (
                    <p className="font-semibold text-gray-900">{sT('no_deadline')}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-indigo-50 rounded-lg">
                  <MapPin className="h-5 w-5 text-indigo-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">{t('country')}</p>
                  <p className="font-semibold text-gray-900">
                    {scholarship.country || 'Global / Multiple Countries'}
                  </p>
                  {scholarship.city && <p className="text-sm text-gray-500">{scholarship.city}</p>}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-indigo-50 rounded-lg">
                  <DollarSign className="h-5 w-5 text-indigo-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">{t('funding_amount')}</p>
                  {scholarship.funding_amount > 0 ? (
                    <p className="font-semibold text-gray-900">
                      {scholarship.funding_currency || '$'}{scholarship.funding_amount.toLocaleString()}
                    </p>
                  ) : (
                    <p className="font-semibold text-gray-900">Varies</p>
                  )}
                  <span
                    className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full ${getFundingTypeColor(
                      scholarship.funding_type
                    )}`}
                  >
                    {getFundingTypeLabel(scholarship.funding_type)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {isPremium && !showFullDetails && (
            <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl border border-purple-200 p-6 mb-6 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full mb-4">
                <Star className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Premium Scholarship Details</h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                Unlock complete scholarship information including full eligibility criteria, application process, and exclusive benefits.
              </p>
              <button
                onClick={handleUnlockPremium}
                disabled={isLoadingPayment}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold rounded-xl hover:shadow-lg transition disabled:opacity-50"
              >
                {isLoadingPayment ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    Unlock for $4.99
                  </>
                )}
              </button>
              <p className="text-xs text-gray-400 mt-3">Secure payment via Stripe • Instant access</p>
            </div>
          )}

          {(showFullDetails || !isPremium) && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="border-b border-gray-100 px-6 py-4 bg-gradient-to-r from-gray-50 to-white">
                    <h2 className="text-xl font-semibold text-gray-900">{t('description')}</h2>
                  </div>
                  <div className="p-6">
                    <div className="prose prose-indigo max-w-none">
                      <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                        {scholarship.description || 'No description available.'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="border-b border-gray-100 px-6 py-4 bg-gradient-to-r from-gray-50 to-white">
                    <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                      <Target className="h-5 w-5 text-indigo-600" />
                      {t('eligibility_criteria')}
                    </h2>
                  </div>
                  <div className="p-6">
                    <div className="prose max-w-none mb-6">
                      <p className="text-gray-700 whitespace-pre-wrap">
                        {scholarship.eligibility_criteria || 'No specific eligibility criteria provided.'}
                      </p>
                    </div>

                    {eligibleDegrees.length > 0 && (
                      <div className="mb-4">
                        <p className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <GraduationCap className="h-4 w-4 text-indigo-600" />
                          Eligible Degrees:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {eligibleDegrees.map((degree: string) => (
                            <span
                              key={degree}
                              className="px-3 py-1 bg-indigo-50 text-indigo-700 text-sm rounded-full font-medium"
                            >
                              {degree.charAt(0).toUpperCase() + degree.slice(1)}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {eligibleFields.length > 0 && eligibleFields[0] !== 'All Fields' && (
                      <div className="mb-4">
                        <p className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <Target className="h-4 w-4 text-indigo-600" />
                          Eligible Fields of Study:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {eligibleFields.map((field: string) => (
                            <span key={field} className="px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded-full">
                              {field}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {scholarship.gpa_required && (
                      <div className="mb-4 p-3 bg-yellow-50 rounded-lg">
                        <p className="text-sm text-yellow-800">
                          <strong>Minimum GPA Required:</strong> {scholarship.gpa_required} / 4.0
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {scholarship.benefits && scholarship.benefits.length > 0 && (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="border-b border-gray-100 px-6 py-4 bg-gradient-to-r from-gray-50 to-white">
                      <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                        <Award className="h-5 w-5 text-indigo-600" />
                        {t('benefits')}
                      </h2>
                    </div>
                    <div className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {scholarship.benefits.map((benefit: any) => (
                          <div
                            key={benefit.id}
                            className="flex items-start gap-2 p-2 rounded-lg hover:bg-gray-50 transition"
                          >
                            <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                            <span className="text-gray-700">{benefit.benefit}</span>
                          </div>
                        ))}
                      </div>

                      {coverageDetails.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-100">
                          <p className="text-sm font-medium text-gray-700 mb-2">This scholarship covers:</p>
                          <div className="flex flex-wrap gap-2">
                            {coverageDetails.map((detail: string) => (
                              <span
                                key={detail}
                                className="px-2 py-1 bg-green-50 text-green-700 text-xs rounded-full"
                              >
                                {detail}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {scholarship.documents && scholarship.documents.length > 0 && (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="border-b border-gray-100 px-6 py-4 bg-gradient-to-r from-gray-50 to-white">
                      <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                        <FileText className="h-5 w-5 text-indigo-600" />
                        {t('required_documents')}
                      </h2>
                    </div>
                    <div className="p-6">
                      <div className="space-y-3">
                        {scholarship.documents.map((doc: any) => (
                          <div key={doc.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                            <FileText className="h-5 w-5 text-gray-400 flex-shrink-0 mt-0.5" />
                            <div>
                              <span className="font-medium text-gray-800">{doc.document_name}</span>
                              {doc.is_required && (
                                <span className="ml-2 text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded">
                                  Required
                                </span>
                              )}
                              {doc.notes && <p className="text-sm text-gray-500 mt-1">{doc.notes}</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden sticky top-24">
                  <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
                    <h3 className="text-white font-semibold text-lg">Apply Now</h3>
                  </div>
                  <div className="p-6">
                    {scholarship.application_url ? (
                      <>
                        <a
                          href={scholarship.application_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={handleTrackApplication}
                          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition shadow-md hover:shadow-lg"
                        >
                          {t('apply_now')} <ExternalLink className="h-4 w-4" />
                        </a>
                        <p className="text-xs text-gray-500 text-center mt-3">
                          You will be redirected to the official application page
                        </p>
                        <div className="mt-3 text-center">
                          <span className="text-[10px] text-gray-400">
                            🔗 We may earn a commission when you apply
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="text-center p-4 bg-gray-50 rounded-xl">
                        <AlertCircle className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-500">Application link coming soon</p>
                      </div>
                    )}
                  </div>
                </div>

                {languageRequirements.length > 0 && (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <Languages className="h-4 w-4 text-indigo-600" />
                      Language Requirements
                    </h3>
                    <div className="space-y-3">
                      {languageRequirements.map((req: any, idx: number) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                        >
                          <span className="font-medium text-gray-700">{req.language}</span>
                          {req.test_name && (
                            <span className="text-sm text-gray-500">
                              {req.test_name}: {req.min_score}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {Object.keys(ageLimits).length > 0 && (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <Clock className="h-4 w-4 text-indigo-600" />
                      Age Limits
                    </h3>
                    <div className="space-y-2">
                      {Object.entries(ageLimits).map(([degree, age]) => {
                        let displayText = '';

                        if (age === null || age === undefined || age === 0) {
                          displayText = 'No age limit';
                        } else if (typeof age === 'number') {
                          displayText = `${age} years max`;
                        } else {
                          displayText = `${age} years max`;
                        }

                        return (
                          <div key={degree} className="flex justify-between items-center">
                            <span className="text-sm text-gray-600 capitalize">
                              {degree === 'bachelor'
                                ? "Bachelor's"
                                : degree === 'master'
                                ? "Master's"
                                : degree === 'phd'
                                ? 'PhD'
                                : degree === 'postdoc'
                                ? 'Postdoc'
                                : degree}
                            </span>
                            <span className="font-medium text-gray-800">{displayText}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {(scholarship.requires_offer_letter ||
                  scholarship.requires_acceptance_letter ||
                  scholarship.requires_recommendation) && (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <Shield className="h-4 w-4 text-indigo-600" />
                      Additional Requirements
                    </h3>
                    <ul className="space-y-2">
                      {scholarship.requires_offer_letter && (
                        <li className="flex items-center gap-2 text-sm text-gray-600">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          Requires Offer Letter
                        </li>
                      )}
                      {scholarship.requires_acceptance_letter && (
                        <li className="flex items-center gap-2 text-sm text-gray-600">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          Requires Acceptance Letter
                        </li>
                      )}
                      {scholarship.requires_recommendation && (
                        <li className="flex items-center gap-2 text-sm text-gray-600">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          Requires {scholarship.recommendation_count} Recommendation Letter(s)
                        </li>
                      )}
                    </ul>
                  </div>
                )}

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-indigo-600" />
                    About the Provider
                  </h3>
                  <h4 className="font-medium text-gray-800">{scholarship.provider_name}</h4>
                  {scholarship.host_institution && (
                    <p className="text-sm text-gray-500 mt-1">Host: {scholarship.host_institution}</p>
                  )}
                  {scholarship.program_duration && (
                    <p className="text-sm text-gray-500">Duration: {scholarship.program_duration}</p>
                  )}
                  {scholarship.provider_website && (
                    <a
                      href={scholarship.provider_website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-700 text-sm mt-3"
                    >
                      <Globe className="h-3 w-3" /> Visit Website
                    </a>
                  )}
                </div>

                {(scholarship.contact_email || scholarship.contact_phone) && (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <Mail className="h-4 w-4 text-indigo-600" />
                      Contact Information
                    </h3>

                    {scholarship.contact_email && (
                      <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                        <Mail className="h-4 w-4" />
                        <a
                          href={`mailto:${scholarship.contact_email}`}
                          className="hover:text-indigo-600"
                        >
                          {scholarship.contact_email}
                        </a>
                      </div>
                    )}

                    {scholarship.contact_phone && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Phone className="h-4 w-4" />
                        <span>{scholarship.contact_phone}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}