'use client';

import { use } from 'react';
import { useRouter } from 'next/navigation';
import ResourceForm from '@/components/forms/resource-form';

export default function CreateResourcePage({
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
          Create Resource
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Add a new public resource for Bursiya users.
        </p>
      </div>

      <ResourceForm
        mode="create"
        locale={locale}
        onSaved={() => router.push(`/${locale}/admin/resources`)}
      />
    </div>
  );
}