import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';

const intlMiddleware = createMiddleware({
  locales: ['en', 'si', 'ta', 'ar', 'de', 'fr', 'ja', 'zh', 'ru'],
  defaultLocale: 'en'
});

export default function middleware(request: NextRequest) {
  const response = intlMiddleware(request);

  const protectedPath = /^\/(dashboard|provider|admin)/.test(request.nextUrl.pathname);
  const token = request.cookies.get('token')?.value;

  if (protectedPath && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return response;
}

export const config = {
  matcher: ['/', '/(dashboard|provider|admin)/:path*']
};
