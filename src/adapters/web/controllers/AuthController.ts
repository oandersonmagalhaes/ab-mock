import { User } from '@/domain/entities/User';
import { AuthorizeUserUseCase } from '@/use-cases/auth/AuthorizeUserUseCase';
import { GetAvailableProvidersUseCase } from '@/use-cases/auth/GetAvailableProvidersUseCase';
import { GetSessionUseCase } from '@/use-cases/auth/GetSessionUseCase';
import { SignInWithProviderUseCase } from '@/use-cases/auth/SignInWithProviderUseCase';
import { SignOutUseCase } from '@/use-cases/auth/SignOutUseCase';
import { NextRequest, NextResponse } from 'next/server';
import { decode } from 'next-auth/jwt';

export class AuthController {
  constructor(
    private signInWithProviderUseCase: SignInWithProviderUseCase,
    private getSessionUseCase: GetSessionUseCase,
    private signOutUseCase: SignOutUseCase,
    private getAvailableProvidersUseCase: GetAvailableProvidersUseCase,
    private authorizeUserUseCase: AuthorizeUserUseCase
  ) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async getProviders(req: NextRequest): Promise<NextResponse> {
    try {
      const providers = this.getAvailableProvidersUseCase.execute();
      return NextResponse.json(providers);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getSession(req: NextRequest): Promise<NextResponse> {
    try {
      const sessionToken = this.extractSessionToken(req);
      if (!sessionToken) {
        return NextResponse.json(null);
      }

      const sessionInfo = await this.getSessionUseCase.execute(sessionToken);

      if (!sessionInfo) {
        return NextResponse.json(null);
      }

      const sessionResponse = {
        user: {
          id: sessionInfo.user.id,
          email: sessionInfo.user.email,
          name: sessionInfo.user.name,
          image: sessionInfo.user.image,
        },
        expires: sessionInfo.expires.toISOString(),
      };

      return NextResponse.json(sessionResponse);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async signOut(req: NextRequest): Promise<NextResponse> {
    try {
      const sessionToken = this.extractSessionToken(req);
      if (sessionToken) {
        await this.signOutUseCase.execute(sessionToken);
      }

      return NextResponse.json({ success: true });
    } catch (error) {
      return this.handleError(error);
    }
  }

  async authorizeRequest(
    req: NextRequest,
    _resource: string,
    _action: string
  ): Promise<User | null> {
    try {
      const token = await this.getNextAuthToken(req);

      if (!token?.sub) {
        console.log('No valid NextAuth token found');
        return null;
      }

      console.log('NextAuth token found for user:', token.email);

      const user = User.create({
        id: token.sub,
        email: token.email!,
        name: token.name,
        image: token.picture,
        emailVerified: undefined,
      });

      console.log('Authorization successful for user:', user.email);
      return user;
    } catch (error) {
      console.error('Authorization error:', error);
      return null;
    }
  }

  private async getNextAuthToken(req: NextRequest): Promise<any> {
    try {
      // Get the session token from cookies
      const sessionToken = this.extractSessionToken(req);
      if (!sessionToken) {
        console.log('No session token found in cookies');
        return null;
      }

      console.log('Found session token, attempting to decode...');

      // Decode the JWT token
      const token = await decode({
        token: sessionToken,
        secret: process.env.NEXTAUTH_SECRET!,
        salt: 'authjs.session-token',
      });

      console.log('Token decoded successfully:', !!token);
      return token;
    } catch (error) {
      console.error('Error decoding NextAuth token:', error);
      return null;
    }
  }

  private extractSessionToken(req: NextRequest): string | null {
    // Try to get token from Authorization header
    const authHeader = req.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }

    // Try to get from cookie
    const cookieHeader = req.headers.get('cookie');
    if (cookieHeader) {
      // NextAuth.js uses different cookie names depending on the configuration
      // Let's try multiple possible cookie names
      const possibleCookieNames = [
        'next-auth.session-token',
        '__Secure-next-auth.session-token',
        'authjs.session-token',
        '__Secure-authjs.session-token',
      ];

      for (const cookieName of possibleCookieNames) {
        const sessionCookie = cookieHeader
          .split(';')
          .find(c => c.trim().startsWith(`${cookieName}=`));

        if (sessionCookie) {
          const token = sessionCookie.split('=')[1];
          return token;
        }
      }
    }

    return null;
  }

  private handleError(error: unknown): NextResponse {
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
