import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const LANDING_ONLY = process.env.NEXT_PUBLIC_LANDING_ONLY === 'true';

export function middleware(request: NextRequest) {
  if (!LANDING_ONLY) return NextResponse.next();

  const { pathname } = request.nextUrl;
  if (pathname.startsWith('/live')) {
    const url = request.nextUrl.clone();
    url.pathname = '/';
    url.hash = 'whitelist';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/live/:path*'],
};