'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';

type Props = {
  locale: string;
};

type FormState = {
  full_name: string;
  email: string;
  phone: string;
  whatsapp: string;
  country: string;
  city: string;
  study_level: string;
  school_name: string;
  field_of_study: string;
  purpose: string;
  message: string;
};

const initialState: FormState = {
  full_name: '',
  email: '',
  phone: '',
  whatsapp: '',
  country: '',
  city: '',
  study_level: '',
  school_name: '',
  field_of_study: '',
  purpose: '',
  message: '',
};

export default function ContactForm({ locale }: Props) {
  const t = useTranslations('ContactPage');
  const [form, setForm] = useState<FormState>(initialState);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const studyLevels = useMemo(
    () => [
      { value: 'school_student', label: t('levels.school_student') },
      { value: 'grade_7', label: t('levels.grade_7') },
      { value: 'grade_8', label: t('levels.grade_8') },
      { value: 'grade_9', label: t('levels.grade_9') },
      { value: 'grade_10', label: t('levels.grade_10') },
      { value: 'grade_11', label: t('levels.grade_11') },
      { value: 'grade_12', label: t('levels.grade_12') },
      { value: 'high_school_graduate', label: t('levels.high_school_graduate') },
      { value: 'diploma', label: t('levels.diploma') },
      { value: 'bachelor', label: t('levels.bachelor') },
      { value: 'master', label: t('levels.master') },
      { value: 'phd', label: t('levels.phd') },
      { value: 'other', label: t('levels.other') }
    ],
    [t]
  );

  const purposes = useMemo(
    () => [
      { value: 'general_inquiry', label: t('purposes.general_inquiry') },
      { value: 'scholarship_guidance', label: t('purposes.scholarship_guidance') },
      { value: 'application_support', label: t('purposes.application_support') },
      { value: 'school_support', label: t('purposes.school_support') },
      { value: 'university_admission', label: t('purposes.university_admission') },
      { value: 'partnership', label: t('purposes.partnership') },
      { value: 'other', label: t('purposes.other') }
    ],
    [t]
  );

  const update = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccess('');
    setError('');

    try {
      const res = await fetch('/api/contact-submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, preferred_language: locale }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data?.error || t('form.error'));
        return;
      }

      setSuccess(t('form.success'));
      setForm(initialState);
    } catch {
      setError(t('form.error'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              {t('form.full_name')}
            </label>
            <input
              value={form.full_name}
              onChange={(e) => update('full_name', e.target.value)}
              required
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              {t('form.email')}
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              required
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              {t('form.phone')}
            </label>
            <input
              value={form.phone}
              onChange={(e) => update('phone', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              {t('form.whatsapp')}
            </label>
            <input
              value={form.whatsapp}
              onChange={(e) => update('whatsapp', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              {t('form.country')}
            </label>
            <input
              value={form.country}
              onChange={(e) => update('country', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              {t('form.city')}
            </label>
            <input
              value={form.city}
              onChange={(e) => update('city', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              {t('form.study_level')}
            </label>
            <select
              value={form.study_level}
              onChange={(e) => update('study_level', e.target.value)}
              required
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            >
              <option value="">{t('form.select_study_level')}</option>
              {studyLevels.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              {t('form.school_name')}
            </label>
            <input
              value={form.school_name}
              onChange={(e) => update('school_name', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
              placeholder={t('form.school_name_placeholder')}
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              {t('form.field_of_study')}
            </label>
            <input
              value={form.field_of_study}
              onChange={(e) => update('field_of_study', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              {t('form.purpose')}
            </label>
            <select
              value={form.purpose}
              onChange={(e) => update('purpose', e.target.value)}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            >
              <option value="">{t('form.select_purpose')}</option>
              {purposes.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              {t('form.message')}
            </label>
            <textarea
              value={form.message}
              onChange={(e) => update('message', e.target.value)}
              required
              rows={6}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm"
            />
          </div>
        </div>

        {success ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {success}
          </div>
        ) : null}

        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitting ? t('form.sending') : t('form.submit')}
        </button>
      </form>
    </div>
  );
}