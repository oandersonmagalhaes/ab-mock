import { NextAuthAdapter } from '@/adapters/external/NextAuthAdapter';
import { AuthorizeUserUseCase } from '@/use-cases/auth/AuthorizeUserUseCase';
import { getClientIp, rateLimit } from '@/lib/rateLimit';
import { NextRequest, NextResponse } from 'next/server';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export class AuthMiddleware {
  constructor(
    private authorizeUserUseCase: AuthorizeUserUseCase,
    private nextAuthAdapter: NextAuthAdapter
  ) {}

  async handle(req: NextRequest): Promise<NextResponse> {
    if (
      process.env.SKIP_AUTH === 'true' &&
      process.env.NODE_ENV !== 'production'
    ) {
      return NextResponse.next();
    }

    const isAuthPage = req.nextUrl.pathname.startsWith('/auth');
    const isApiRoute = req.nextUrl.pathname.startsWith('/api');
    const isPublicApi =
      req.nextUrl.pathname.startsWith('/api/auth') ||
      req.nextUrl.pathname.startsWith('/api/mock');
    const isMockRoute = req.nextUrl.pathname.startsWith('/mock');

    // Public mock routes and public APIs get a coarse rate limit keyed
    // by client IP so a single attacker cannot flood the server or the
    // SSRF-guarded proxy with requests.
    if (isMockRoute || (isApiRoute && isPublicApi)) {
      const ip = getClientIp(req.headers);
      const limit = rateLimit(`public:${ip}`, 120, 60_000);
      if (!limit.allowed) {
        return new NextResponse(
          JSON.stringify({ error: 'rate_limited' }),
          {
            status: 429,
            headers: {
              'content-type': 'application/json',
              'retry-after': Math.ceil(
                (limit.resetAt - Date.now()) / 1000
              ).toString(),
            },
          }
        );
      }
    }

    if (isAuthPage || (isApiRoute && isPublicApi)) {
      return NextResponse.next();
    }

    // Admin API is cookie-authenticated; enforce a Origin/Referer
    // check for state-changing methods to close the CSRF gap that
    // SameSite=Lax cannot cover across subdomains.
    if (
      isApiRoute &&
      req.nextUrl.pathname.startsWith('/api/admin') &&
      !SAFE_METHODS.has(req.method)
    ) {
      const origin = req.headers.get('origin');
      const referer = req.headers.get('referer');
      const host = req.headers.get('host');
      const expected = host ? [`https://${host}`, `http://${host}`] : [];
      const sourceOk =
        (origin && expected.includes(origin)) ||
        (referer && expected.some(base => referer.startsWith(base)));
      if (!sourceOk) {
        return NextResponse.json(
          { error: 'csrf_forbidden' },
          { status: 403 }
        );
      }

      // Per-user/IP rate limit on admin mutations
      const ip = getClientIp(req.headers);
      const adminLimit = rateLimit(`admin:${ip}`, 60, 60_000);
      if (!adminLimit.allowed) {
        return NextResponse.json(
          { error: 'rate_limited' },
          { status: 429 }
        );
      }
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
