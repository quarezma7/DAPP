// next-intl middleware — passthrough only.
// Locale is handled via cookie in src/i18n/request.ts, not URL prefixes.
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(_request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
