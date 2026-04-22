'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLocale } from 'next-intl';
import {
  GraduationCap,
  Globe,
  Mail,
  ShieldCheck,
  ArrowUpRight,
} from 'lucide-react';

// ✅ USE YOUR NEW LOGO
import Logo from '@/components/Bursiya/Logo';

export default function Footer() {
  const pathname = usePathname();
  const locale = useLocale();

  const isAdminRoute = pathname.startsWith(`/${locale}/admin`);
  if (isAdminRoute) return null;

  const quickLinks = [
    { label: 'Home', href: `/${locale}` },
    { label: 'Scholarships', href: `/${locale}/scholarships` },
    { label: 'Universities', href: `/${locale}/universities` },
    { label: 'Events', href: `/${locale}/events` },
    { label: 'Resources', href: `/${locale}/resources` },
    { label: 'Contact', href: `/${locale}/contact` },
  ];

  const infoLinks = [
    { label: 'Privacy Policy', href: `/${locale}/privacy` },
    { label: 'Terms of Service', href: `/${locale}/terms` },
  ];

  return (
    <footer className="mt-20 border-t border-slate-200 bg-gradient-to-b from-white to-slate-50">
      <div className="container mx-auto px-4">

        {/* ================= TOP ================= */}
        <div className="grid gap-12 py-14 lg:grid-cols-[1.4fr_1fr_1fr]">

          {/* ===== BRAND ===== */}
          <div className="max-w-md">

            {/* ✅ LOGO */}
            <Logo size={44} />

            <p className="mt-5 text-sm leading-7 text-slate-600">
              Bursiya is a modern global scholarship platform helping students
              discover verified opportunities with multilingual access and
              structured academic information.
            </p>

            {/* BADGES */}
            <div className="mt-6 flex flex-wrap gap-3">

              <div className="badge">
                <GraduationCap className="icon" />
                Scholarship Platform
              </div>

              <div className="badge">
                <Globe className="icon" />
                Global Access
              </div>

              <div className="badge">
                <ShieldCheck className="icon" />
                Verified Data
              </div>

            </div>
          </div>

          {/* ===== EXPLORE ===== */}
          <div>
            <h3 className="footer-title">
              Explore
            </h3>

            <div className="mt-4 space-y-2">
              {quickLinks.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="footer-link"
                >
                  {item.label}
                  <ArrowUpRight className="arrow" />
                </Link>
              ))}
            </div>
          </div>

          {/* ===== INFO ===== */}
          <div>
            <h3 className="footer-title">
              Information
            </h3>

            <div className="mt-4 space-y-2">
              {infoLinks.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="footer-link"
                >
                  {item.label}
                  <ArrowUpRight className="arrow" />
                </Link>
              ))}

              {/* CONTACT */}
              <div className="pt-5">
                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                  <Mail className="h-4 w-4 text-indigo-600" />
                  <span className="text-sm text-slate-600">
                    support@bursiya.com
                  </span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* ================= BOTTOM ================= */}
        <div className="flex flex-col gap-4 border-t border-slate-200 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">

          <p className="font-medium text-slate-600">
            © {new Date().getFullYear()} Bursiya
          </p>

          <p className="text-slate-500">
            Built for global students • Afghanistan to the world
          </p>

        </div>
      </div>

      {/* ================= STYLES ================= */}
      <style jsx>{`
        .badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          border-radius: 999px;
          border: 1px solid #e2e8f0;
          background: white;
          padding: 6px 12px;
          font-size: 12px;
          color: #475569;
          font-weight: 500;
        }

        .icon {
          width: 14px;
          height: 14px;
          color: #6366f1;
        }

        .footer-title {
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.15em;
          color: #94a3b8;
        }

        .footer-link {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 14px;
          color: #475569;
          transition: all 0.2s;
        }

        .footer-link:hover {
          color: #4f46e5;
        }

        .arrow {
          width: 14px;
          height: 14px;
          opacity: 0;
          transition: 0.2s;
        }

        .footer-link:hover .arrow {
          opacity: 1;
        }
      `}</style>
    </footer>
  );
}