import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';

// Create the next-intl middleware
const intlMiddleware = createMiddleware({
  // A list of all locales that are supported
  locales: ['en', 'hi', 'es', 'fr', 'ar', 'zh'],
  
  // Used when no locale matches
  defaultLocale: 'en',
  
  // Don't prefix the default locale
  localePrefix: 'always'
});

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // First, let next-intl handle locale routing
  const intlResponse = intlMiddleware(request);
  
  // If next-intl wants to redirect, let it
  if (intlResponse && intlResponse.status !== 200) {
    return intlResponse;
  }
  
  // Extract locale from pathname (assuming structure: /[locale]/admin/...)
  const localeMatch = pathname.match(/^\/([^\/]+)/);
  const locale = localeMatch?.[1] || 'en';
  
  // Only protect admin routes - check after locale is handled
  if (pathname.includes('/admin')) {
    // Basic session check - full verification happens in admin layout
    const sessionCookie = request.cookies.get('session')?.value;
    
    if (!sessionCookie) {
      // No session cookie - redirect to sign in
      const signInUrl = new URL(`/${locale}/auth/sign-in`, request.url);
      return NextResponse.redirect(signInUrl);
    }
  }

  // Continue with the original response or next
  return intlResponse || NextResponse.next();
}

export const config = {
  // Match all pathnames except for
  // - the ones starting with `/api` (API routes)
  // - the ones starting with `/_next` (Next.js internals)
  // - the ones starting with `/.*\\..*` (files with extensions)
  matcher: ['/((?!api|_next|.*\\..*).*)']
};