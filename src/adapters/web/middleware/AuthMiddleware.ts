import { NextAuthAdapter } from '@/adapters/external/NextAuthAdapter';
import { AuthorizeUserUseCase } from '@/use-cases/auth/AuthorizeUserUseCase';
import { NextRequest, NextResponse } from 'next/server';

export class AuthMiddleware {
  constructor(
    private authorizeUserUseCase: AuthorizeUserUseCase,
    private nextAuthAdapter: NextAuthAdapter
  ) {}

  async handle(req: NextRequest): Promise<NextResponse> {
    if (process.env.SKIP_AUTH === 'true') {
      return NextResponse.next();
    }

    const isAuthPage = req.nextUrl.pathname.startsWith('/auth');
    const isApiRoute = req.nextUrl.pathname.startsWith('/api');
    const isPublicApi =
      req.nextUrl.pathname.startsWith('/api/auth') ||
      req.nextUrl.pathname.startsWith('/api/mock');

    if (isAuthPage || (isApiRoute && isPublicApi)) {
      return NextResponse.next();
    }

    // Check authentication using NextAuth
    const session = await this.nextAuthAdapter.getAuth()(req);
    const isLoggedIn = !!session;

    if (!isLoggedIn) {
      const url = new URL('/auth/signin', req.url);
      url.searchParams.set('callbackUrl', req.nextUrl.pathname);
      return NextResponse.redirect(url);
    }

    return NextResponse.next();
  }
}
