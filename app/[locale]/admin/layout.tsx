import { ReactNode } from 'react';
import { AdminSidebar } from '@/components/dashboard/admin-sidebar';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import {
  Bell,
  Search as SearchIcon,
  Settings as SettingsIcon,
  User,
} from 'lucide-react';

export default async function AdminLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  const supabase = await createClient();

  // 🔐 Protect admin routes
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/login`);
  }

  const userLabel =
    user.email?.split('@')[0]?.replace(/[._-]/g, ' ') || 'Admin';

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-slate-50 to-white text-slate-900 antialiased">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <AdminSidebar locale={locale} />

        {/* Main */}
        <main className="flex-1 min-w-0">

          {/* Header - Bursiya + Afghanistan Branding */}
          <header className="sticky top-0 z-40 backdrop-blur-md bg-white/85 border-b border-slate-200 shadow-sm">
            <div className="px-4 py-3 sm:px-6 lg:px-8">

              <div className="flex items-center justify-between">

                {/* LEFT - Branding */}
                <div className="flex items-center gap-4">

                  {/* Afghanistan Flag Indicator */}
                  <div className="flex h-8 w-2 overflow-hidden rounded-full shadow-sm">
                    <div className="flex-1 bg-black"></div>
                    <div className="flex-1 bg-red-600"></div>
                    <div className="flex-1 bg-green-600"></div>
                  </div>

                  {/* Title */}
                  <div className="flex flex-col leading-tight">
                    <h1 className="text-lg font-semibold tracking-tight text-slate-900">
                      Bursiya Admin
                    </h1>
                    <span className="text-xs text-slate-500">
                      Scholarship Management Platform
                    </span>
                  </div>
                </div>

                {/* RIGHT - Actions */}
                <div className="flex items-center gap-2">

                  {/* Search */}
                  <button className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition">
                    <SearchIcon className="h-5 w-5" />
                  </button>

                  {/* Notifications */}
                  <button className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition">
                    <Bell className="h-5 w-5" />
                    <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500"></span>
                  </button>

                  {/* Settings */}
                  <button className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition">
                    <SettingsIcon className="h-5 w-5" />
                  </button>

                  {/* User */}
                  <div className="flex items-center gap-3 ml-2 pl-3 border-l border-slate-200">
                    <div className="text-right hidden sm:block">
                      <p className="text-sm font-medium text-slate-900 capitalize">
                        {userLabel}
                      </p>
                      <p className="text-xs text-slate-500">
                        Administrator
                      </p>
                    </div>

                    {/* Avatar with Afghanistan Accent */}
                    <div className="relative h-9 w-9 rounded-full flex items-center justify-center shadow-md overflow-hidden">
                      <div className="absolute inset-0 flex">
                        <div className="flex-1 bg-black"></div>
                        <div className="flex-1 bg-red-600"></div>
                        <div className="flex-1 bg-green-600"></div>
                      </div>
                      <span className="relative text-sm font-semibold text-white">
                        {userLabel.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* Content */}
          <div className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <div className="mx-auto w-full">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}