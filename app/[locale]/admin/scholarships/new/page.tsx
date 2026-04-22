'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/client';
import { 
  ChevronLeft, ChevronRight, Save, Info, Calendar, Users, 
  Award, FileCheck, Settings, MapPin, Languages, UserCheck,
  Plus, Trash2, CheckCircle, AlertCircle, GraduationCap,
  DollarSign, Globe, BookOpen, Shield, Mail, Phone,
  FileText, Link as LinkIcon, Sparkles, Rocket, Eye,
  Clock, Flag, Heart, Briefcase, Download, Send
} from 'lucide-react';

// ============================================
// COMPLETE SCHEMA DEFINITION (100% of original fields)
// ============================================
const scholarshipSchema = z.object({
  // Basic Information
  title_en: z.string().min(1, 'English title is required'),
  title_fa: z.string().optional(),
  title_ps: z.string().optional(),
  slug: z.string().optional(),
  provider_name: z.string().min(1, 'Provider name is required'),
  provider_website: z.string().optional(),
  provider_logo: z.string().optional(),
  host_institution: z.string().optional(),
  program_duration: z.string().optional(),
  
  // Location
  country: z.string().min(1, 'Country is required'),
  city: z.string().optional(),
  
  // Dates
  deadline_type: z.enum(['fixed', 'rolling', 'open']),
  deadline_date: z.string().optional(),
  rolling_deadline_info: z.string().optional(),
  application_open_date: z.string().optional(),
  notification_date: z.string().optional(),
  
  // Funding
  funding_type: z.enum(['fully_funded', 'partial_funding', 'tuition_only', 'stipend_only', 'other']),
  funding_percentage: z.number().optional(),
  funding_amount: z.number().optional(),
  funding_currency: z.string().optional(),
  coverage_details: z.array(z.string()).default([]),
  
  // Benefits
  benefits: z.array(z.object({
    category: z.string(),
    description: z.string(),
    amount: z.number().optional(),
  })).default([]),
  
  // Nationality
  eligible_nationalities: z.array(z.string()).default([]),
  open_to_all_nationalities: z.boolean().default(false),
  
  // Academic
  eligible_degrees: z.array(z.string()).default([]),
  eligible_fields: z.array(z.string()).default([]),
  all_fields_accepted: z.boolean().default(false),
  gpa_required: z.number().optional(),
  gpa_required_enabled: z.boolean().default(false),
  age_limits: z.record(z.string(), z.number().optional()).default({}),
  
  // Language
  language_requirements: z.array(z.object({
    language: z.string(),
    test_name: z.string().optional(),
    min_score: z.number().optional(),
    is_mandatory: z.boolean().default(true),
  })).default([]),
  
  // Documents
  documents: z.array(z.object({
    name: z.string(),
    required: z.boolean().default(true),
    notes: z.string().optional(),
  })).default([]),
  
  // Application
  application_type: z.enum(['online_form', 'email', 'university_portal', 'other']),
  application_url: z.string().optional(),
  application_email: z.string().optional(),
  application_fee: z.number().optional(),
  application_deadline_same: z.boolean().default(true),
  application_deadline: z.string().optional(),
  application_instructions: z.string().optional(),
  
  // Additional Requirements
  requires_offer_letter: z.boolean().default(false),
  requires_acceptance_letter: z.boolean().default(false),
  requires_recommendation: z.boolean().default(false),
  recommendation_count: z.number().default(0),
  selection_criteria: z.string().optional(),
  
  // Multilingual Content (EN, FA, PS)
  description_en: z.string().optional(),
  description_fa: z.string().optional(),
  description_ps: z.string().optional(),
  eligibility_criteria_en: z.string().optional(),
  eligibility_criteria_fa: z.string().optional(),
  eligibility_criteria_ps: z.string().optional(),
  how_to_apply_en: z.string().optional(),
  how_to_apply_fa: z.string().optional(),
  how_to_apply_ps: z.string().optional(),
  
  // Contact & SEO
  contact_email: z.string().optional(),
  contact_phone: z.string().optional(),
  source_url: z.string().optional(),
  is_featured: z.boolean().default(false),
  featured_priority: z.number().optional(),
  meta_title: z.string().optional(),
  meta_description: z.string().optional(),
  notes_internal: z.string().optional(),
});

type FormData = z.infer<typeof scholarshipSchema>;

// ============================================
// OPTIONS DATA (Complete)
// ============================================
const COUNTRIES = [
  'USA', 'UK', 'Canada', 'Australia', 'Germany', 'France', 'Netherlands', 
  'Sweden', 'Norway', 'Denmark', 'Finland', 'Switzerland', 'Italy', 'Spain',
  'Japan', 'China', 'South Korea', 'Singapore', 'UAE', 'Saudi Arabia',
  'Turkey', 'Malaysia', 'Thailand', 'Brazil', 'India', 'South Africa', 'Other'
];

const DEGREES = [
  { value: 'bachelor', label: 'Bachelor\'s Degree', typicalAge: 30 },
  { value: 'master', label: 'Master\'s Degree', typicalAge: 35 },
  { value: 'phd', label: 'PhD/Doctorate', typicalAge: 40 },
  { value: 'postdoc', label: 'Postdoctoral', typicalAge: 45 },
  { value: 'diploma', label: 'Diploma/Certificate', typicalAge: 35 },
];

const FIELDS = [
  'Engineering', 'Computer Science', 'Medicine', 'Business', 'Economics', 'Law',
  'Social Sciences', 'Humanities', 'Natural Sciences', 'Mathematics', 'Arts',
  'Education', 'Agriculture', 'Environmental Science', 'Architecture', 'Psychology'
];

const COVERAGE_OPTIONS = [
  'Full Tuition Fee', 'Partial Tuition Fee', 'Monthly Stipend', 
  'Accommodation', 'Health Insurance', 'Travel Expenses', 
  'Visa Fee', 'Books Allowance', 'Research Grant', 'Conference Travel'
];

const BENEFIT_CATEGORIES = [
  { value: 'tuition', label: 'Tuition Fee Coverage' },
  { value: 'stipend', label: 'Monthly Stipend/Living Allowance' },
  { value: 'accommodation', label: 'Accommodation/Housing' },
  { value: 'health_insurance', label: 'Health Insurance' },
  { value: 'flight', label: 'Airfare/Travel' },
  { value: 'visa', label: 'Visa Support' },
  { value: 'books', label: 'Books & Study Materials' },
  { value: 'other', label: 'Other Benefits' },
];

const LANGUAGES = ['English', 'French', 'German', 'Spanish', 'Chinese', 'Japanese', 'Korean', 'Italian', 'Russian', 'Arabic', 'Turkish'];

// ============================================
// 7 CONSOLIDATED STEPS
// ============================================
const STEPS = [
  { number: 1, name: 'Basic & Location', icon: Info, description: 'Title, provider, country' },
  { number: 2, name: 'Dates & Funding', icon: Calendar, description: 'Deadlines, budget, coverage' },
  { number: 3, name: 'Benefits & Documents', icon: Award, description: 'Benefits, required docs' },
  { number: 4, name: 'Eligibility', icon: Users, description: 'Nationality, academics, age' },
  { number: 5, name: 'Language & Application', icon: Languages, description: 'Tests, how to apply' },
  { number: 6, name: 'Multilingual Content', icon: Globe, description: 'EN / FA / PS translations' },
  { number: 7, name: 'Publish & SEO', icon: Rocket, description: 'Contact, SEO, publish' },
];

// ============================================
// MAIN COMPONENT
// ============================================
export default function CreateScholarshipPage() {
  const router = useRouter();
  const params = useParams();
  const locale = typeof params?.locale === 'string' ? params.locale : 'en';
  const supabase = createClient();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const { register, control, handleSubmit, watch, setValue, getValues, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(scholarshipSchema),
    defaultValues: {
      deadline_type: 'fixed',
      funding_type: 'fully_funded',
      application_type: 'online_form',
      eligible_nationalities: [],
      eligible_degrees: [],
      eligible_fields: [],
      coverage_details: [],
      benefits: [],
      documents: [],
      language_requirements: [],
      is_featured: false,
      open_to_all_nationalities: false,
      all_fields_accepted: false,
      requires_offer_letter: false,
      requires_acceptance_letter: false,
      requires_recommendation: false,
      application_deadline_same: true,
      gpa_required_enabled: false,
      age_limits: {},
      funding_currency: 'USD',
    },
  });

  // Field Arrays
  const { fields: benefitFields, append: appendBenefit, remove: removeBenefit } = useFieldArray({ control, name: 'benefits' });
  const { fields: docFields, append: appendDoc, remove: removeDoc } = useFieldArray({ control, name: 'documents' });
  const { fields: langFields, append: appendLang, remove: removeLang } = useFieldArray({ control, name: 'language_requirements' });

  // Watchers
  const watchTitleEn = watch('title_en');
  const watchDeadlineType = watch('deadline_type');
  const watchFundingType = watch('funding_type');
  const watchOpenToAll = watch('open_to_all_nationalities');
  const watchAllFields = watch('all_fields_accepted');
  const watchAppSameDeadline = watch('application_deadline_same');
  const watchEligibleDegrees = watch('eligible_degrees');
  const watchRequiresRecommendation = watch('requires_recommendation');

  // Auto-generate slug from English title
  useEffect(() => {
    if (watchTitleEn) {
      const slug = watchTitleEn
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
      setValue('slug', slug);
    }
  }, [watchTitleEn, setValue]);

  // Initialize age limits based on selected degrees
  useEffect(() => {
    const currentLimits = getValues('age_limits') || {};
    const newLimits: Record<string, number | undefined> = {};
    watchEligibleDegrees.forEach(degree => {
      if (currentLimits[degree] !== undefined) {
        newLimits[degree] = currentLimits[degree];
      } else {
        const degreeInfo = DEGREES.find(d => d.value === degree);
        newLimits[degree] = degreeInfo?.typicalAge;
      }
    });
    setValue('age_limits', newLimits);
  }, [watchEligibleDegrees, setValue, getValues]);

  const nextStep = () => {
    setCurrentStep(prev => Math.min(prev + 1, 7));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const slug = data.slug || data.title_en.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      
      const insertData = {
        slug,
        title: data.title_en,
        description: data.description_en || null,
        provider_name: data.provider_name,
        provider_website: data.provider_website || null,
        provider_logo: data.provider_logo || null,
        host_institution: data.host_institution || null,
        program_duration: data.program_duration || null,
        country: data.country,
        city: data.city || null,
        deadline_type: data.deadline_type,
        primary_deadline: data.deadline_type === 'fixed' ? data.deadline_date : null,
        rolling_deadline_info: data.deadline_type === 'rolling' ? data.rolling_deadline_info : null,
        application_open_date: data.application_open_date || null,
        notification_date: data.notification_date || null,
        funding_type: data.funding_type,
        funding_percentage: data.funding_percentage || null,
        funding_amount: data.funding_amount || null,
        funding_currency: data.funding_currency || 'USD',
        coverage_details: data.coverage_details,
        eligible_nationalities: data.open_to_all_nationalities ? ['All Nationalities'] : data.eligible_nationalities,
        eligible_degrees: data.eligible_degrees,
        eligible_fields: data.all_fields_accepted ? ['All Fields'] : data.eligible_fields,
        age_limits: data.age_limits,
        gpa_required: data.gpa_required_enabled ? data.gpa_required : null,
        language_requirements: data.language_requirements,
        application_type: data.application_type,
        application_url: data.application_url || null,
        application_email: data.application_email || null,
        application_fee: data.application_fee || null,
        application_deadline: data.application_deadline_same ? data.deadline_date : data.application_deadline,
        application_instructions: data.application_instructions || null,
        requires_offer_letter: data.requires_offer_letter,
        requires_acceptance_letter: data.requires_acceptance_letter,
        requires_recommendation: data.requires_recommendation,
        recommendation_count: data.recommendation_count,
        selection_criteria: data.selection_criteria || null,
        how_to_apply: data.how_to_apply_en || null,
        eligibility_criteria: data.eligibility_criteria_en || null,
        contact_email: data.contact_email || null,
        contact_phone: data.contact_phone || null,
        source_url: data.source_url || null,
        is_featured: data.is_featured,
        featured_priority: data.featured_priority || null,
        status: 'published',
        published_at: new Date().toISOString(),
        meta_title: data.meta_title || null,
        meta_description: data.meta_description || null,
        notes_internal: data.notes_internal || null,
        is_active: true,
        views_count: 0,
        applications_count: 0,
      };

      const { data: scholarship, error: insertError } = await supabase
        .from('scholarships')
        .insert(insertData)
        .select('id')
        .single();

      if (insertError) throw new Error(insertError.message);

      // Insert Benefits
      const validBenefits = data.benefits.filter(b => b.description && b.description.trim());
      if (validBenefits.length > 0) {
        await supabase.from('scholarship_benefits').insert(
          validBenefits.map((b, i) => ({
            scholarship_id: scholarship.id,
            benefit: b.description,
            sort_order: i,
            locale: 'en'
          }))
        );
      }

      // Insert Documents
      const validDocs = data.documents.filter(d => d.name && d.name.trim());
      if (validDocs.length > 0) {
        await supabase.from('scholarship_documents').insert(
          validDocs.map(d => ({
            scholarship_id: scholarship.id,
            document_name: d.name,
            is_required: d.required,
            notes: d.notes || null,
            locale: 'en'
          }))
        );
      }

      setSuccess('Scholarship published successfully! Redirecting...');
      setTimeout(() => router.push(`/${locale}/admin/scholarships`), 2000);
      
    } catch (err: any) {
      console.error('Submit error:', err);
      setError(err.message || 'Failed to create scholarship');
      setLoading(false);
    }
  };

  const StepButton = ({ step, name, icon: Icon, description }: { step: number; name: string; icon: any; description: string }) => (
    <button
      type="button"
      onClick={() => setCurrentStep(step)}
      className="group flex flex-col items-center flex-1 focus:outline-none transition-all"
    >
      <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
        currentStep >= step 
          ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg' 
          : 'bg-gray-100 text-gray-500 group-hover:bg-gray-200'
      }`}>
        {currentStep > step ? <CheckCircle className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
      </div>
      <span className={`text-xs font-medium mt-2 text-center hidden lg:block transition-colors ${
        currentStep === step ? 'text-indigo-600' : 'text-gray-500'
      }`}>
        {name}
      </span>
      <span className="text-xs text-gray-400 hidden xl:block">{description}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 pt-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-2 text-sm text-indigo-600 mb-2">
                <Sparkles className="w-4 h-4" />
                <span>Create New Opportunity</span>
              </div>
              <h1 className="text-3xl lg:text-4xl font-bold text-slate-900">Create Scholarship</h1>
              <p className="text-slate-500 mt-2">Fill out the form below to publish a new scholarship opportunity</p>
            </div>
            <div className="bg-gradient-to-r from-indigo-50 to-violet-50 rounded-2xl px-6 py-3 text-center">
              <Rocket className="w-5 h-5 text-indigo-600 mx-auto mb-1" />
              <p className="text-xs text-slate-600">Auto-published</p>
              <p className="text-xs font-medium text-indigo-600">No draft mode</p>
            </div>
          </div>
        </div>

        {/* Progress Steps - 7 Steps */}
        <div className="mb-10 bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <div className="overflow-x-auto">
            <div className="flex items-center justify-between min-w-[700px]">
              {STEPS.map(step => (
                <StepButton key={step.number} step={step.number} name={step.name} icon={step.icon} description={step.description} />
              ))}
            </div>
            <div className="relative mt-4">
              <div className="absolute top-0 left-0 h-2 bg-gray-100 rounded-full w-full"></div>
              <div 
                className="absolute top-0 left-0 h-2 bg-gradient-to-r from-indigo-600 to-violet-600 rounded-full transition-all duration-500" 
                style={{ width: `${(currentStep / 7) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Error & Success Alerts */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-red-800">Error</p>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-4 flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-green-800">Success!</p>
              <p className="text-sm text-green-700">{success}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          {/* ============================================ */}
          {/* STEP 1: BASIC INFORMATION & LOCATION */}
          {/* ============================================ */}
          {currentStep === 1 && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 lg:p-8 space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
                  <Info className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">Basic Information & Location</h2>
                  <p className="text-sm text-slate-500">Essential details about the scholarship and where it's offered</p>
                </div>
              </div>
              
              <div className="grid gap-5 md:grid-cols-2">
                {/* Title Fields */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Scholarship Title (English) <span className="text-red-500">*</span>
                  </label>
                  <input className="w-full px-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500" {...register('title_en')} placeholder="e.g., Fulbright Foreign Student Program" />
                  {errors.title_en && <p className="text-red-500 text-sm mt-1">{errors.title_en.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Title (Persian)</label>
                  <input className="w-full px-4 py-2 border border-slate-300 rounded-xl" {...register('title_fa')} placeholder="عنوان بورسیه به فارسی" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Title (Pashto)</label>
                  <input className="w-full px-4 py-2 border border-slate-300 rounded-xl" {...register('title_ps')} placeholder="د بورسی سرلیک په پښتو" />
                </div>
                
                {/* Slug - Auto-generated */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Slug (URL)</label>
                  <input className="w-full px-4 py-2 border border-slate-300 rounded-xl bg-slate-50" {...register('slug')} placeholder="auto-generated from title" />
                </div>
                
                {/* Provider Information */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Provider/University Name <span className="text-red-500">*</span>
                  </label>
                  <input className="w-full px-4 py-2 border border-slate-300 rounded-xl" {...register('provider_name')} placeholder="e.g., Harvard University" />
                  {errors.provider_name && <p className="text-red-500 text-sm mt-1">{errors.provider_name.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Provider Website</label>
                  <input className="w-full px-4 py-2 border border-slate-300 rounded-xl" {...register('provider_website')} placeholder="https://" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Provider Logo URL</label>
                  <input className="w-full px-4 py-2 border border-slate-300 rounded-xl" {...register('provider_logo')} placeholder="https://" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Host Institution</label>
                  <input className="w-full px-4 py-2 border border-slate-300 rounded-xl" {...register('host_institution')} placeholder="If different from provider" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Program Duration</label>
                  <input className="w-full px-4 py-2 border border-slate-300 rounded-xl" {...register('program_duration')} placeholder="e.g., 2 years, 4 semesters" />
                </div>
                
                {/* Location */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Country <span className="text-red-500">*</span>
                  </label>
                  <select className="w-full px-4 py-2 border border-slate-300 rounded-xl" {...register('country')}>
                    <option value="">Select Country</option>
                    {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  {errors.country && <p className="text-red-500 text-sm mt-1">{errors.country.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">City</label>
                  <input className="w-full px-4 py-2 border border-slate-300 rounded-xl" {...register('city')} placeholder="e.g., Boston" />
                </div>
              </div>
            </div>
          )}

          {/* ============================================ */}
          {/* STEP 2: DATES & FUNDING */}
          {/* ============================================ */}
          {currentStep === 2 && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 lg:p-8 space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">Dates & Funding Details</h2>
                  <p className="text-sm text-slate-500">Deadlines, application timeline, and financial information</p>
                </div>
              </div>
              
              <div className="space-y-6">
                {/* Dates Section */}
                <div className="bg-slate-50 rounded-xl p-5">
                  <h3 className="font-medium text-slate-900 mb-4 flex items-center gap-2"><Clock className="w-4 h-4" /> Important Dates</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Deadline Type</label>
                      <div className="flex gap-4 flex-wrap">
                        <label className="flex items-center gap-2"><input type="radio" value="fixed" {...register('deadline_type')} /> Fixed Date</label>
                        <label className="flex items-center gap-2"><input type="radio" value="rolling" {...register('deadline_type')} /> Rolling Admission</label>
                        <label className="flex items-center gap-2"><input type="radio" value="open" {...register('deadline_type')} /> Open (No Deadline)</label>
                      </div>
                    </div>
                    {watchDeadlineType === 'fixed' && (
                      <div><label className="block text-sm font-medium text-slate-700 mb-1">Application Deadline Date</label><input type="date" className="w-full px-4 py-2 border border-slate-300 rounded-xl" {...register('deadline_date')} /></div>
                    )}
                    {watchDeadlineType === 'rolling' && (
                      <div className="md:col-span-2"><label className="block text-sm font-medium text-slate-700 mb-1">Rolling Deadline Information</label><textarea className="w-full px-4 py-2 border border-slate-300 rounded-xl" rows={2} {...register('rolling_deadline_info')} placeholder="e.g., Applications accepted year-round" /></div>
                    )}
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Application Open Date</label><input type="date" className="w-full px-4 py-2 border border-slate-300 rounded-xl" {...register('application_open_date')} /></div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Result Notification Date</label><input type="date" className="w-full px-4 py-2 border border-slate-300 rounded-xl" {...register('notification_date')} /></div>
                  </div>
                </div>

                {/* Funding Section */}
                <div className="bg-slate-50 rounded-xl p-5">
                  <h3 className="font-medium text-slate-900 mb-4 flex items-center gap-2"><DollarSign className="w-4 h-4" /> Funding Details</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Funding Type</label>
                      <select className="w-full px-4 py-2 border border-slate-300 rounded-xl" {...register('funding_type')}>
                        <option value="fully_funded">Fully Funded</option>
                        <option value="partial_funding">Partial Funding</option>
                        <option value="tuition_only">Tuition Fee Only</option>
                        <option value="stipend_only">Stipend Only</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    {watchFundingType === 'partial_funding' && (
                      <div><label className="block text-sm font-medium text-slate-700 mb-1">Funding Percentage (%)</label><input type="number" className="w-full px-4 py-2 border border-slate-300 rounded-xl" {...register('funding_percentage', { valueAsNumber: true })} /></div>
                    )}
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Funding Amount</label><input type="number" className="w-full px-4 py-2 border border-slate-300 rounded-xl" {...register('funding_amount', { valueAsNumber: true })} /></div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Currency</label><input className="w-full px-4 py-2 border border-slate-300 rounded-xl" {...register('funding_currency')} placeholder="USD" /></div>
                  </div>
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-slate-700 mb-2">What does the scholarship cover?</label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {COVERAGE_OPTIONS.map(option => (
                        <label key={option} className="flex items-center gap-2">
                          <input type="checkbox" value={option} {...register('coverage_details')} />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============================================ */}
          {/* STEP 3: BENEFITS & DOCUMENTS */}
          {/* ============================================ */}
          {currentStep === 3 && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 lg:p-8 space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
                  <Award className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">Benefits & Required Documents</h2>
                  <p className="text-sm text-slate-500">What students receive and what they need to submit</p>
                </div>
              </div>
              
              <div className="space-y-6">
                {/* Benefits Section */}
                <div className="bg-slate-50 rounded-xl p-5">
                  <h3 className="font-medium text-slate-900 mb-4 flex items-center gap-2"><Heart className="w-4 h-4" /> Scholarship Benefits</h3>
                  {benefitFields.map((field, index) => (
                    <div key={field.id} className="border rounded-lg p-4 mb-3 bg-white">
                      <div className="flex justify-between mb-2">
                        <span className="font-medium">Benefit #{index + 1}</span>
                        <button type="button" onClick={() => removeBenefit(index)} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
                      </div>
                      <div className="grid gap-3 md:grid-cols-3">
                        <select className="w-full px-3 py-2 border rounded-lg" {...register(`benefits.${index}.category`)}>
                          {BENEFIT_CATEGORIES.map(cat => <option key={cat.value} value={cat.value}>{cat.label}</option>)}
                        </select>
                        <input className="w-full px-3 py-2 border rounded-lg md:col-span-2" {...register(`benefits.${index}.description`)} placeholder="Description" />
                        <input type="number" className="w-full px-3 py-2 border rounded-lg" {...register(`benefits.${index}.amount`, { valueAsNumber: true })} placeholder="Amount (if applicable)" />
                      </div>
                    </div>
                  ))}
                  <button type="button" onClick={() => appendBenefit({ category: 'other', description: '', amount: undefined })} className="w-full py-2 border-2 border-dashed border-indigo-300 rounded-lg text-indigo-600 hover:bg-indigo-50 transition">
                    <Plus className="w-4 h-4 inline mr-2" /> Add Benefit
                  </button>
                </div>

                {/* Documents Section */}
                <div className="bg-slate-50 rounded-xl p-5">
                  <h3 className="font-medium text-slate-900 mb-4 flex items-center gap-2"><FileText className="w-4 h-4" /> Required Documents</h3>
                  {docFields.map((field, index) => (
                    <div key={field.id} className="flex gap-2 flex-wrap mb-3">
                      <input className="flex-1 px-3 py-2 border rounded-lg" {...register(`documents.${index}.name`)} placeholder="Document name" />
                      <label className="flex items-center gap-1 px-3"><input type="checkbox" {...register(`documents.${index}.required`)} /> Required</label>
                      <input className="flex-1 px-3 py-2 border rounded-lg" {...register(`documents.${index}.notes`)} placeholder="Notes" />
                      <button type="button" onClick={() => removeDoc(index)} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                  <button type="button" onClick={() => appendDoc({ name: '', required: true, notes: '' })} className="w-full py-2 border-2 border-dashed border-indigo-300 rounded-lg text-indigo-600 hover:bg-indigo-50 transition">
                    <Plus className="w-4 h-4 inline mr-2" /> Add Document
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ============================================ */}
          {/* STEP 4: ELIGIBILITY (Nationality, Academic, Age) */}
          {/* ============================================ */}
          {currentStep === 4 && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 lg:p-8 space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
                  <Users className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">Eligibility Requirements</h2>
                  <p className="text-sm text-slate-500">Nationality, academic background, and age requirements</p>
                </div>
              </div>
              
              <div className="space-y-6">
                {/* Nationality */}
                <div className="bg-slate-50 rounded-xl p-5">
                  <h3 className="font-medium text-slate-900 mb-4 flex items-center gap-2"><Flag className="w-4 h-4" /> Nationality Requirements</h3>
                  <label className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg mb-3">
                    <input type="checkbox" {...register('open_to_all_nationalities')} />
                    <span className="font-medium">Open to all nationalities</span>
                  </label>
                  {!watchOpenToAll && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Eligible Nationalities</label>
                      <select multiple className="w-full px-3 py-2 border rounded-lg h-48" {...register('eligible_nationalities')}>
                        {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <p className="text-xs text-gray-400 mt-1">Hold Ctrl/Cmd to select multiple</p>
                    </div>
                  )}
                </div>

                {/* Academic Eligibility */}
                <div className="bg-slate-50 rounded-xl p-5">
                  <h3 className="font-medium text-slate-900 mb-4 flex items-center gap-2"><GraduationCap className="w-4 h-4" /> Academic Eligibility</h3>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-slate-700 mb-2">Eligible Degrees</label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {DEGREES.map(degree => (
                        <label key={degree.value} className="flex items-center gap-2 p-2 border rounded-lg bg-white">
                          <input type="checkbox" value={degree.value} {...register('eligible_degrees')} />
                          <span>{degree.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Eligible Fields of Study</label>
                    <label className="flex items-center gap-2 mb-3 p-2 bg-blue-50 rounded-lg">
                      <input type="checkbox" {...register('all_fields_accepted')} />
                      <span>All fields of study accepted</span>
                    </label>
                    {!watchAllFields && (
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {FIELDS.map(field => (
                          <label key={field} className="flex items-center gap-2">
                            <input type="checkbox" value={field} {...register('eligible_fields')} />
                            <span className="text-sm">{field}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="mt-4">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" {...register('gpa_required_enabled')} />
                      <span>Minimum GPA Required</span>
                    </label>
                    {watch('gpa_required_enabled') && (
                      <input type="number" step="0.1" className="w-48 mt-2 px-3 py-2 border rounded-lg" {...register('gpa_required', { valueAsNumber: true })} placeholder="e.g., 3.0" />
                    )}
                  </div>
                </div>

                {/* Age Limits */}
                <div className="bg-slate-50 rounded-xl p-5">
                  <h3 className="font-medium text-slate-900 mb-4 flex items-center gap-2"><UserCheck className="w-4 h-4" /> Age Limits</h3>
                  {watchEligibleDegrees.length === 0 ? (
                    <div className="text-center py-6 bg-yellow-50 rounded-lg">
                      <AlertCircle className="w-10 h-10 text-yellow-500 mx-auto mb-2" />
                      <p>Please select degrees above first</p>
                    </div>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                      {watchEligibleDegrees.map((degreeValue) => {
                        const degreeInfo = DEGREES.find(d => d.value === degreeValue);
                        return (
                          <div key={degreeValue} className="border rounded-lg p-4 bg-white">
                            <label className="font-semibold">{degreeInfo?.label}</label>
                            <input type="number" className="w-full mt-2 px-3 py-2 border rounded-lg" {...register(`age_limits.${degreeValue}`, { valueAsNumber: true })} placeholder="Max age (leave empty for no limit)" />
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ============================================ */}
          {/* STEP 5: LANGUAGE & APPLICATION */}
          {/* ============================================ */}
          {currentStep === 5 && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 lg:p-8 space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
                  <Languages className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">Language & Application Process</h2>
                  <p className="text-sm text-slate-500">Language requirements and how to apply</p>
                </div>
              </div>
              
              <div className="space-y-6">
                {/* Language Requirements */}
                <div className="bg-slate-50 rounded-xl p-5">
                  <h3 className="font-medium text-slate-900 mb-4 flex items-center gap-2"><Languages className="w-4 h-4" /> Language Requirements</h3>
                  {langFields.map((field, index) => (
                    <div key={field.id} className="border rounded-lg p-4 mb-3 bg-white">
                      <div className="flex justify-between mb-2">
                        <span>Requirement #{index + 1}</span>
                        <button type="button" onClick={() => removeLang(index)} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
                      </div>
                      <div className="grid gap-3 md:grid-cols-4">
                        <select className="w-full px-3 py-2 border rounded-lg" {...register(`language_requirements.${index}.language`)}>
                          <option value="">Select Language</option>
                          {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                        </select>
                        <input className="w-full px-3 py-2 border rounded-lg" {...register(`language_requirements.${index}.test_name`)} placeholder="Test (IELTS/TOEFL)" />
                        <input type="number" className="w-full px-3 py-2 border rounded-lg" {...register(`language_requirements.${index}.min_score`, { valueAsNumber: true })} placeholder="Min score" />
                        <label className="flex items-center gap-2"><input type="checkbox" {...register(`language_requirements.${index}.is_mandatory`)} /> Mandatory</label>
                      </div>
                    </div>
                  ))}
                  <button type="button" onClick={() => appendLang({ language: '', test_name: '', min_score: undefined, is_mandatory: true })} className="w-full py-2 border-2 border-dashed border-indigo-300 rounded-lg text-indigo-600 hover:bg-indigo-50 transition">
                    <Plus className="w-4 h-4 inline mr-2" /> Add Language Requirement
                  </button>
                </div>

                {/* Application Process */}
                <div className="bg-slate-50 rounded-xl p-5">
                  <h3 className="font-medium text-slate-900 mb-4 flex items-center gap-2"><Send className="w-4 h-4" /> Application Process</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Application Method</label>
                      <select className="w-full px-3 py-2 border rounded-lg" {...register('application_type')}>
                        <option value="online_form">Online Application Form</option>
                        <option value="email">Send via Email</option>
                        <option value="university_portal">University Portal</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    {watch('application_type') === 'online_form' && <div><label className="block text-sm font-medium text-slate-700 mb-1">Application URL</label><input className="w-full px-3 py-2 border rounded-lg" {...register('application_url')} placeholder="https://" /></div>}
                    {watch('application_type') === 'email' && <div><label className="block text-sm font-medium text-slate-700 mb-1">Application Email</label><input className="w-full px-3 py-2 border rounded-lg" {...register('application_email')} placeholder="applications@university.edu" /></div>}
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Application Fee</label><input type="number" className="w-full px-3 py-2 border rounded-lg" {...register('application_fee', { valueAsNumber: true })} placeholder="Amount" /></div>
                  </div>
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Application Deadline</label>
                    <label className="flex items-center gap-2 mb-2"><input type="checkbox" {...register('application_deadline_same')} /> Same as scholarship deadline</label>
                    {!watchAppSameDeadline && <input type="date" className="w-auto px-3 py-2 border rounded-lg" {...register('application_deadline')} />}
                  </div>
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Application Instructions</label>
                    <textarea className="w-full px-3 py-2 border rounded-lg" rows={3} {...register('application_instructions')} placeholder="Step-by-step instructions..." />
                  </div>
                </div>

                {/* Additional Requirements */}
                <div className="bg-slate-50 rounded-xl p-5">
                  <h3 className="font-medium text-slate-900 mb-4 flex items-center gap-2"><Shield className="w-4 h-4" /> Additional Requirements</h3>
                  <div className="space-y-3">
                    <label className="flex items-center gap-2"><input type="checkbox" {...register('requires_offer_letter')} /> Requires Offer Letter</label>
                    <label className="flex items-center gap-2"><input type="checkbox" {...register('requires_acceptance_letter')} /> Requires Acceptance Letter</label>
                    <label className="flex items-center gap-2"><input type="checkbox" {...register('requires_recommendation')} /> Requires Recommendation Letters</label>
                    {watchRequiresRecommendation && (
                      <div className="ml-6"><input type="number" className="w-32 px-3 py-2 border rounded-lg" {...register('recommendation_count', { valueAsNumber: true })} placeholder="Number" /></div>
                    )}
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Selection Criteria</label><textarea className="w-full px-3 py-2 border rounded-lg" rows={3} {...register('selection_criteria')} placeholder="How are candidates selected?" /></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============================================ */}
          {/* STEP 6: MULTILINGUAL CONTENT (EN, FA, PS) */}
          {/* ============================================ */}
          {currentStep === 6 && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 lg:p-8 space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
                  <Globe className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">Multilingual Content</h2>
                  <p className="text-sm text-slate-500">English, Persian (Farsi), and Pashto translations</p>
                </div>
              </div>
              
              <div className="space-y-4">
                {/* English */}
                <div className="border rounded-xl p-5">
                  <h3 className="font-medium text-slate-900 mb-3 flex items-center gap-2"><Flag className="w-4 h-4" /> English (EN)</h3>
                  <textarea className="w-full px-3 py-2 border rounded-lg mb-3" rows={5} {...register('description_en')} placeholder="Full description of the scholarship..." />
                  <textarea className="w-full px-3 py-2 border rounded-lg mb-3" rows={4} {...register('eligibility_criteria_en')} placeholder="Eligibility criteria..." />
                  <textarea className="w-full px-3 py-2 border rounded-lg" rows={4} {...register('how_to_apply_en')} placeholder="How to apply instructions..." />
                </div>

                {/* Persian/Farsi */}
                <div className="border rounded-xl p-5">
                  <h3 className="font-medium text-slate-900 mb-3 flex items-center gap-2">فارسی (Persian/Farsi)</h3>
                  <textarea className="w-full px-3 py-2 border rounded-lg mb-3" rows={5} {...register('description_fa')} placeholder="توضیحات کامل بورسیه..." />
                  <textarea className="w-full px-3 py-2 border rounded-lg mb-3" rows={4} {...register('eligibility_criteria_fa')} placeholder="معیارهای صلاحیت..." />
                  <textarea className="w-full px-3 py-2 border rounded-lg" rows={4} {...register('how_to_apply_fa')} placeholder="دستورالعمل نحوه درخواست..." />
                </div>

                {/* Pashto */}
                <div className="border rounded-xl p-5">
                  <h3 className="font-medium text-slate-900 mb-3 flex items-center gap-2">پښتو (Pashto)</h3>
                  <textarea className="w-full px-3 py-2 border rounded-lg mb-3" rows={5} {...register('description_ps')} placeholder="بشپړ توضیحات..." />
                  <textarea className="w-full px-3 py-2 border rounded-lg mb-3" rows={4} {...register('eligibility_criteria_ps')} placeholder="د وړتیا معیارونه..." />
                  <textarea className="w-full px-3 py-2 border rounded-lg" rows={4} {...register('how_to_apply_ps')} placeholder="د غوښتنلیک لارښوونې..." />
                </div>
              </div>
            </div>
          )}

          {/* ============================================ */}
          {/* STEP 7: CONTACT, SEO & PUBLISH */}
          {/* ============================================ */}
          {currentStep === 7 && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 lg:p-8 space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
                  <Rocket className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">Contact, SEO & Publishing</h2>
                  <p className="text-sm text-slate-500">Final details before publishing</p>
                </div>
              </div>
              
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Contact Email</label>
                  <input className="w-full px-4 py-2 border border-slate-300 rounded-xl" {...register('contact_email')} placeholder="scholarships@university.edu" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Contact Phone</label>
                  <input className="w-full px-4 py-2 border border-slate-300 rounded-xl" {...register('contact_phone')} placeholder="+1 234 567 8900" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Source URL</label>
                  <input className="w-full px-4 py-2 border border-slate-300 rounded-xl" {...register('source_url')} placeholder="Original scholarship page URL" />
                </div>
                
                <div className="md:col-span-2 border-t pt-6">
                  <h3 className="font-medium text-slate-900 mb-4">SEO & Featured Settings</h3>
                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Meta Title</label>
                      <input className="w-full px-4 py-2 border border-slate-300 rounded-xl" {...register('meta_title')} placeholder="SEO title" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Meta Description</label>
                      <textarea className="w-full px-4 py-2 border border-slate-300 rounded-xl" rows={2} {...register('meta_description')} placeholder="SEO description" />
                    </div>
                    <div>
                      <label className="flex items-center gap-2 p-3 bg-indigo-50 rounded-lg">
                        <input type="checkbox" {...register('is_featured')} />
                        <span>Feature this scholarship on homepage</span>
                      </label>
                    </div>
                    {watch('is_featured') && (
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Priority (1-10)</label>
                        <input type="number" className="w-full px-4 py-2 border border-slate-300 rounded-xl" {...register('featured_priority', { valueAsNumber: true })} placeholder="Higher number = more priority" />
                      </div>
                    )}
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Internal Notes (Staff Only)</label>
                  <textarea className="w-full px-4 py-2 border border-slate-300 rounded-xl" rows={2} {...register('notes_internal')} placeholder="Private notes for admin reference" />
                </div>
              </div>

              {/* Publishing Notice */}
              <div className="bg-gradient-to-r from-emerald-50 to-green-50 rounded-xl p-4 border border-emerald-200">
                <div className="flex items-start gap-3">
                  <Rocket className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-emerald-800">Ready to Publish</p>
                    <p className="text-sm text-emerald-700">This scholarship will be published immediately and visible to the public. All information will be final.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between gap-4 mt-8">
            <button
              type="button"
              onClick={prevStep}
              disabled={currentStep === 1}
              className="flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-300 text-slate-700 font-medium hover:bg-slate-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous Step
            </button>
            
            {currentStep < 7 ? (
              <button
                type="button"
                onClick={nextStep}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-medium hover:from-indigo-700 hover:to-violet-700 transition shadow-lg hover:shadow-xl"
              >
                Next Step
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 text-white font-medium hover:from-emerald-700 hover:to-green-700 transition shadow-lg hover:shadow-xl disabled:opacity-50 text-lg"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Publishing Scholarship...
                  </>
                ) : (
                  <>
                    <Rocket className="w-5 h-5" />
                    Publish Scholarship Now
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}