'use client';

import { use } from 'react';
import { useRouter } from 'next/navigation';
import UniversityForm from '@/components/forms/university-form';

export default function CreateUniversityPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const router = useRouter();
  const { locale } = use(params);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">
          Create University
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Add a new partner university for Bursiya.
        </p>
      </div>

      <UniversityForm
        mode="create"
        locale={locale}
        onSaved={() => router.push(`/${locale}/admin/universities`)}
      />
    </div>
  );
}