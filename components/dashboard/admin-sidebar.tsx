'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  GraduationCap,
  Building2,
  Landmark,
  Tags,
  Languages,
  Search,
  Settings,
  ChevronRight,
  LogOut,
  Users,
  Shield,
  Activity,
  Menu,
  X,
  ChevronLeft,
  Calendar,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import Logo from '../Bursiya/Logo';

type AdminSidebarProps = {
  locale: string;
};

type MenuItem = {
  href: string;
  label: string;
  icon: any;
  match?: 'exact' | 'prefix';
};

export function AdminSidebar({ locale }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations('AdminSidebar');

  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const supabase = createClient();

  const tr = (key: string, fallback: string) => {
    try {
      return t(key as any);
    } catch {
      return fallback;
    }
  };

  useEffect(() => {
    void loadUserInfo();

    const savedState = localStorage.getItem('sidebarCollapsed');
    if (savedState !== null) {
      setIsCollapsed(savedState === 'true');
    }
  }, []);

  const loadUserInfo = async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        router.push(`/${locale}/login`);
        return;
      }

      const { data: adminUser } = await supabase
        .from('admin_users')
        .select('full_name, email')
        .eq('auth_user_id', session.user.id)
        .single();

      if (adminUser) {
        setUserName(adminUser.full_name || adminUser.email || 'User');
        setUserEmail(adminUser.email || '');
      } else {
        setUserName(session.user.email || 'User');
        setUserEmail(session.user.email || '');
      }
    } catch (error) {
      console.error('Error loading user:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push(`/${locale}/login`);
  };

  const toggleSidebar = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    localStorage.setItem('sidebarCollapsed', String(newState));
  };

  const isActiveLink = (item: MenuItem) => {
    if (item.match === 'prefix') {
      return pathname === item.href || pathname.startsWith(`${item.href}/`);
    }
    return pathname === item.href;
  };

  const menuGroups = useMemo(
    () => [
      {
        group: tr('groups.overview', 'Overview'),
        items: [
          {
            href: `/${locale}/admin/dashboard`,
            label: tr('dashboard', 'Dashboard'),
            icon: LayoutDashboard,
            match: 'exact' as const,
          },
        ],
      },
      {
        group: tr('groups.scholarships', 'Scholarships'),
        items: [
          {
            href: `/${locale}/admin/scholarships`,
            label: tr('scholarships', 'Scholarships'),
            icon: GraduationCap,
            match: 'prefix' as const,
          },
          {
            href: `/${locale}/admin/providers`,
            label: tr('providers', 'Providers'),
            icon: Building2,
            match: 'prefix' as const,
          },
          {

            href: `/${locale}/admin/resources`,
      
            label: tr('resources', 'Resources'),
      
            icon: Search,
      
            match: 'prefix' as const,
      
          },
          {
            href: `/${locale}/admin/universities`,
            label: tr('universities', 'Universities'),
            icon: Landmark,
            match: 'prefix' as const,
          },
          {
            href: `/${locale}/admin/events`,
            label: tr('events', 'Events'),
            icon: Calendar,
            match: 'prefix' as const,
          },
          {
            href: `/${locale}/admin/contact`,
            label: tr('contactSubmissions', 'Contact'),
            icon: Users,
            match: 'prefix' as const,
          },
          {
            href: `/${locale}/admin/organizations`,
            label: tr('organizations', 'Organizations'),
            icon: Building2,
            match: 'prefix' as const,
          },
          {
            href: `/${locale}/admin/taxonomy`,
            label: tr('taxonomy', 'Taxonomy'),
            icon: Tags,
            match: 'prefix' as const,
          },
          {
            href: `/${locale}/admin/translations`,
            label: tr('translations', 'Translations'),
            icon: Languages,
            match: 'prefix' as const,
          },
        ],
      },
      {
        group: tr('groups.users', 'Users'),
        items: [
          {
            href: `/${locale}/admin/users`,
            label: tr('users', 'Users'),
            icon: Users,
            match: 'prefix' as const,
          },
          {
            href: `/${locale}/admin/users/roles`,
            label: tr('roles', 'Roles'),
            icon: Shield,
            match: 'prefix' as const,
          },
        ],
      },
      {
        group: tr('groups.system', 'System'),
        items: [
          {
            href: `/${locale}/admin/search-seo`,
            label: tr('searchSeo', 'Search & SEO'),
            icon: Search,
            match: 'prefix' as const,
          },
          {
            href: `/${locale}/admin/audit-logs`,
            label: tr('auditLogs', 'Audit Logs'),
            icon: Activity,
            match: 'prefix' as const,
          },
          {
            href: `/${locale}/admin/settings`,
            label: tr('settings', 'Settings'),
            icon: Settings,
            match: 'prefix' as const,
          },
        ],
      },
    ],
    [locale, pathname]
  );

  const SidebarContent = () => (
    <>
      <div className="absolute left-0 top-0 flex h-full w-1 flex-col">
        <div className="flex-1 bg-black" />
        <div className="flex-1 bg-red-600" />
        <div className="flex-1 bg-green-600" />
      </div>

      <div
        className={`border-b border-slate-200 ${
          isCollapsed ? 'px-3 py-4' : 'px-5 py-5'
        }`}
      >
        <div className={isCollapsed ? 'flex justify-center' : 'flex items-center gap-3'}>
          {isCollapsed ? (
            <Logo
              variant="circle"
              size={36}
              href={`/${locale}/admin/dashboard`}
            />
          ) : (
            <Logo
              variant="full"
              size={42}
              href={`/${locale}/admin/dashboard`}
            />
          )}
        </div>
      </div>

      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-20 hidden h-6 w-6 items-center justify-center rounded-full border bg-white shadow-sm xl:flex"
        type="button"
        aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {isCollapsed ? (
          <ChevronRight className="h-3 w-3" />
        ) : (
          <ChevronLeft className="h-3 w-3" />
        )}
      </button>

      <div
        className={`border-b border-slate-200 ${
          isCollapsed ? 'p-2' : 'p-4'
        }`}
      >
        <div
          className={`flex items-center ${
            isCollapsed ? 'justify-center' : 'gap-3'
          }`}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
            {userName.charAt(0).toUpperCase()}
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">
                {userName}
              </p>
              <p className="truncate text-xs text-slate-500">{userEmail}</p>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto px-2 py-4">
        {menuGroups.map((group) => (
          <div key={group.group}>
            {!isCollapsed && (
              <p className="px-3 text-xs font-semibold uppercase text-slate-400">
                {group.group}
              </p>
            )}

            <div className="mt-2 space-y-1">
              {group.items.map((item) => {
                const active = isActiveLink(item);
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={isCollapsed ? item.label : undefined}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                    onClick={() => {
                      if (isMobileOpen) setIsMobileOpen(false);
                    }}
                  >
                    <Icon
                      className={`h-4 w-4 ${
                        active ? 'text-white' : 'text-slate-500'
                      }`}
                    />
                    {!isCollapsed && <span>{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-slate-200 p-3">
        <button
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
          type="button"
        >
          <LogOut className="h-4 w-4" />
          {!isCollapsed && tr('logout', 'Logout')}
        </button>
      </div>
    </>
  );

  if (loading) {
    return (
      <aside className="hidden w-[280px] items-center justify-center border-r border-slate-200 bg-white xl:flex">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-black border-t-transparent" />
      </aside>
    );
  }

  return (
    <>
      <button
        onClick={() => setIsMobileOpen(true)}
        className="fixed bottom-4 right-4 z-50 h-12 w-12 rounded-full bg-black text-white shadow-lg xl:hidden"
        type="button"
        aria-label="Open sidebar"
      >
        <Menu className="h-5 w-5" />
      </button>

      <aside
        className={`relative hidden flex-col border-r border-slate-200 bg-white transition-all xl:flex ${
          isCollapsed ? 'w-[80px]' : 'w-[260px]'
        }`}
      >
        <SidebarContent />
      </aside>

      {isMobileOpen && (
        <>
          <div
            className="fixed inset-0 z-50 bg-black/40 xl:hidden"
            onClick={() => setIsMobileOpen(false)}
          />
          <aside className="fixed left-0 top-0 z-50 flex h-full w-[260px] flex-col border-r bg-white xl:hidden">
            <div className="flex justify-end p-3">
              <button
                onClick={() => setIsMobileOpen(false)}
                type="button"
                aria-label="Close sidebar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <SidebarContent />
          </aside>
        </>
      )}
    </>
  );
}