import createMiddleware from 'next-intl/middleware';
import { routing } from '@/i18n/routing';
import { NextRequest, NextResponse } from 'next/server';

// Initialize next-intl middleware
const intlMiddleware = createMiddleware(routing);

export default function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();

  // ✅ HARD FIX: Convert invalid locale → valid
  if (url.pathname.startsWith('/en-GB')) {
    url.pathname = url.pathname.replace('/en-GB', '/en');
    return NextResponse.redirect(url);
  }

  // ✅ Continue with next-intl
  return intlMiddleware(request);
}

export const config = {
  matcher: [
    '/((?!api|trpc|_next|_vercel|.*\\..*).*)'
  ]
};