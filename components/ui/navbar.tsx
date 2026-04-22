'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import {
  Menu,
  X,
  Globe,
  LogIn,
  User,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

// ✅ IMPORT NEW LOGO
import Logo from '@/components/Bursiya/Logo';

type NavItem = {
  name: string;
  href: string;
  match?: 'exact' | 'prefix';
};

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const languageMenuRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const languageButtonRef = useRef<HTMLButtonElement>(null);
  const userButtonRef = useRef<HTMLButtonElement>(null);

  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations('Navbar');

  const isAdminRoute = pathname.startsWith(`/${locale}/admin`);

  const navigation = useMemo<NavItem[]>(
    () => [
      { name: t('home'), href: `/${locale}`, match: 'exact' },
      {
        name: t('scholarships'),
        href: `/${locale}/scholarships`,
        match: 'prefix',
      },
      {
        name: t('how_it_works'),
        href: `/${locale}#how-it-works`,
        match: 'exact',
      },
      {
        name: t('universities'),
        href: `/${locale}/universities`,
        match: 'prefix',
      },
      { name: t('events'), href: `/${locale}/events`, match: 'prefix' },
      { name: t('resources'), href: `/${locale}/resources`, match: 'prefix' },
      { name: t('contact'), href: `/${locale}/contact`, match: 'prefix' },
    ],
    [locale, t]
  );

  const languages = useMemo(
    () => [
      { code: 'en', name: 'English', flag: '🇬🇧' },
      { code: 'fa', name: 'فارسی', flag: '🇦🇫' },
      { code: 'ps', name: 'پښتو', flag: '🇦🇫' },
    ],
    []
  );

  const currentLanguage =
    languages.find((l) => l.code === locale) || languages[0];

  const isActiveLink = (item: NavItem) => {
    if (item.href.includes('#')) {
      const [basePath] = item.href.split('#');
      return pathname === basePath;
    }

    if (item.match === 'prefix') {
      return pathname === item.href || pathname.startsWith(`${item.href}/`);
    }

    return pathname === item.href;
  };

  // ================= AUTH =================
  useEffect(() => {
    const supabase = createClient();

    const checkAuth = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        setIsLoggedIn(true);
        setUserEmail(user.email || '');
      } else {
        setIsLoggedIn(false);
      }
    };

    checkAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      if (user) {
        setIsLoggedIn(true);
        setUserEmail(user.email || '');
      } else {
        setIsLoggedIn(false);
        setUserEmail('');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // ================= CLICK OUTSIDE =================
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        languageMenuRef.current &&
        !languageMenuRef.current.contains(event.target as Node) &&
        languageButtonRef.current &&
        !languageButtonRef.current.contains(event.target as Node)
      ) {
        setShowLanguageMenu(false);
      }

      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node) &&
        userButtonRef.current &&
        !userButtonRef.current.contains(event.target as Node)
      ) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setIsOpen(false);
    setShowLanguageMenu(false);
    setShowUserMenu(false);
  }, [pathname]);

  // ================= ACTIONS =================
  const changeLanguage = (langCode: string) => {
    const currentPath =
      pathname === `/${locale}` ? pathname : pathname.replace(`/${locale}`, '');
    const nextPath =
      currentPath === '' ? `/${langCode}` : `/${langCode}${currentPath}`;

    router.push(nextPath);
    setShowLanguageMenu(false);
    setIsOpen(false);
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setIsLoggedIn(false);
    setUserEmail('');
    router.push(`/${locale}`);
    router.refresh();
  };

  if (isAdminRoute) return null;

  // ================= UI =================
  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur-xl">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* ===== LEFT ===== */}
          <div className="flex items-center gap-8">
            {/* ✅ NEW LOGO */}
            <Logo size={42} />

            {/* NAV LINKS */}
            <div className="hidden xl:flex items-center gap-1">
              {navigation.map((item) => {
                const active = isActiveLink(item);

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`px-3.5 py-2 rounded-xl text-sm font-medium transition ${
                      active
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-indigo-600'
                    }`}
                  >
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* ===== RIGHT ===== */}
          <div className="hidden lg:flex items-center gap-3">
            {/* LANGUAGE */}
            <div className="relative">
              <button
                ref={languageButtonRef}
                onClick={() => setShowLanguageMenu((prev) => !prev)}
                className="flex items-center gap-2 rounded-xl border px-3 py-2 text-sm hover:bg-slate-50"
              >
                <Globe className="h-4 w-4" />
                {currentLanguage.flag}
                <ChevronDown className="h-3 w-3" />
              </button>

              {showLanguageMenu && (
                <div
                  ref={languageMenuRef}
                  className="absolute right-0 mt-2 w-44 rounded-xl border bg-white shadow-lg"
                >
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => changeLanguage(lang.code)}
                      className="w-full text-left px-3 py-2 hover:bg-slate-100 text-sm"
                    >
                      {lang.flag} {lang.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* USER */}
            {isLoggedIn ? (
              <div className="relative">
                <button
                  ref={userButtonRef}
                  onClick={() => setShowUserMenu((prev) => !prev)}
                  className="flex items-center gap-2 rounded-xl border px-3 py-2 text-sm"
                >
                  <User className="h-4 w-4" />
                  {userEmail.split('@')[0]}
                  <ChevronDown className="h-3 w-3" />
                </button>

                {showUserMenu && (
                  <div
                    ref={userMenuRef}
                    className="absolute right-0 mt-2 w-52 rounded-xl border bg-white shadow-lg"
                  >
                    <Link
                      href={`/${locale}/admin/dashboard`}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-slate-100"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      {t('dashboard')}
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-3 py-2 text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4 inline mr-2" />
                      {t('logout')}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href={`/${locale}/login`}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm text-white"
              >
                <LogIn className="h-4 w-4" />
                {t('login')}
              </Link>
            )}
          </div>

          {/* MOBILE BUTTON */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden p-2 rounded-lg border"
          >
            {isOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* ===== MOBILE ===== */}
        {isOpen && (
          <div className="lg:hidden py-4 space-y-2 border-t">
            {navigation.map((item) => {
              const active = isActiveLink(item);

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`block px-3 py-2 rounded-lg transition ${
                    active
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </nav>
  );
}