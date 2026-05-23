import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export default auth((req) => {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith('/manage') || pathname.startsWith('/profile')) {
    if (!req.auth) {
      const signInUrl = new URL('/signin', req.url);
      signInUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(signInUrl);
    }
  }

  if (pathname.startsWith('/admin')) {
    if (!req.auth || (req.auth.user as Record<string, unknown>).role !== 'admin') {
      return NextResponse.redirect(new URL('/', req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ['/manage/:path*', '/profile/:path*', '/admin/:path*'],
};
