import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export default auth(req => {
  if (process.env.SKIP_AUTH === 'true') {
    return NextResponse.next();
  }

  const isLoggedIn = !!req.auth;
  const isAuthPage = req.nextUrl.pathname.startsWith('/auth');
  const isApiRoute = req.nextUrl.pathname.startsWith('/api');
  const isPublicApi =
    req.nextUrl.pathname.startsWith('/api/auth') ||
    req.nextUrl.pathname.startsWith('/api/mock');

  if (isAuthPage || (isApiRoute && isPublicApi)) {
    return NextResponse.next();
  }

  if (!isLoggedIn) {
    const url = new URL('/auth/signin', req.url);
    url.searchParams.set('callbackUrl', req.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
});

export const config = {
  matcher: ['/((?!_next/static|_next/image|mock|favicon.ico|logo.png).*)'],
};
