'use client';

import Link from 'next/link';
import { useLocale } from 'next-intl';

type LogoProps = {
  variant?: 'full' | 'circle';
  size?: number;
  href?: string;
  showText?: boolean;
  className?: string;
};

export default function Logo({
  variant = 'full',
  size = 48,
  href,
  showText = true,
  className = '',
}: LogoProps) {
  const locale = useLocale();

  // ✅ FIX: always respect current locale
  const finalHref = href || `/${locale}`;

  const isCircle = variant === 'circle';

  return (
    <Link href={finalHref} className={`inline-flex items-center ${className}`}>
      <div
        className={`flex items-center ${isCircle ? 'justify-center' : 'gap-3'}`}
        style={{ height: size }}
      >
        {/* ICON */}
        <div
          className={`relative flex items-center justify-center ${
            isCircle ? 'rounded-full' : 'rounded-xl'
          } shadow-md`}
          style={{
            width: size,
            height: size,
            background:
              'radial-gradient(circle at 30% 30%, #0f3b6d, #081a2f)',
          }}
        >
          <svg viewBox="0 0 100 100" className="w-[75%] h-[75%]">
            <defs>
              <radialGradient id="globe" cx="30%" cy="30%">
                <stop offset="0%" stopColor="#60a5fa" />
                <stop offset="100%" stopColor="#1d4ed8" />
              </radialGradient>

              <linearGradient id="gold" x1="0" x2="1">
                <stop offset="0%" stopColor="#fcd34d" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>
            </defs>

            <circle cx="50" cy="55" r="24" fill="url(#globe)" />

            <ellipse cx="43" cy="47" rx="10" ry="6" fill="white" opacity="0.15" />

            <path
              d="M42 50c4-5 10-6 14-4c3 2 4 5 2 7c-3 3-8 5-13 3c-3-1-4-3-3-6z"
              fill="#93c5fd"
              opacity="0.8"
            />

            <ellipse
              cx="50"
              cy="55"
              rx="36"
              ry="14"
              fill="none"
              stroke="url(#gold)"
              strokeWidth="5"
              transform="rotate(-12 50 55)"
            />

            <polygon points="28,30 50,20 72,30 50,38" fill="#0f172a" />

            <rect x="46" y="30" width="8" height="8" fill="#0f172a" />

            <line
              x1="30"
              y1="30"
              x2="30"
              y2="44"
              stroke="#facc15"
              strokeWidth="2"
            />
            <circle cx="30" cy="46" r="2.5" fill="#facc15" />
          </svg>
        </div>

        {/* TEXT */}
        {!isCircle && showText && (
          <div className="leading-tight select-none">
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              Bursiya
            </h1>
            <p className="text-xs text-slate-500">
              Global Scholarships Platform
            </p>
          </div>
        )}
      </div>
    </Link>
  );
}