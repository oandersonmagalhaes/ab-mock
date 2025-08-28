import NextAuth from 'next-auth';
import GitHub from 'next-auth/providers/github';
import OktaProvider from 'next-auth/providers/okta';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { NextAuthProvider } from '@/ports/external/NextAuthProvider';
import { PrismaClient } from '@prisma/client';
import { ProviderConfigurationService } from '@/domain/services/ProviderConfigurationService';
import { AuthenticationService } from '@/domain/services/AuthenticationService';
import { UserCredentials } from '@/domain/value-objects/UserCredentials';
import { SessionInfo } from '@/domain/value-objects/SessionInfo';
import { User } from '@/domain/entities/User';

export class NextAuthAdapter implements NextAuthProvider {
  private nextAuthInstance: any;

  constructor(
    private prisma: PrismaClient,
    private providerConfigurationService: ProviderConfigurationService,
    private authenticationService: AuthenticationService
  ) {
    this.initializeNextAuth();
  }

  private initializeNextAuth() {
    const providers = this.buildProviders();
    const customAdapter = this.createCustomAdapter();

    this.nextAuthInstance = NextAuth({
      adapter: customAdapter,
      providers,
      callbacks: {
        async session({ session, token }) {
          if (session?.user && token?.sub) {
            session.user.id = token.sub;
          }
          return session;
        },
        signIn: async ({ user, account }) => {
          return this.handleSignInCallback(user as any, account as any);
        },
      },
      pages: {
        signIn: '/auth/signin',
        signOut: '/auth/signout',
        error: '/auth/error',
      },
      session: { strategy: 'jwt' },
      trustHost: true,
    });
  }

  private buildProviders(): any[] {
    const availableProviders =
      this.providerConfigurationService.getAvailableProviders();
    const nextAuthProviders: any[] = [];

    for (const provider of availableProviders) {
      switch (provider.id) {
        case 'github':
          nextAuthProviders.push(
            GitHub({
              clientId: provider.config.clientId,
              clientSecret: provider.config.clientSecret,
            })
          );
          break;

        case 'okta':
          nextAuthProviders.push(
            OktaProvider({
              clientId: provider.config.clientId,
              clientSecret: provider.config.clientSecret,
              issuer: provider.config.issuer,
              authorization: { params: { scope: 'openid email profile' } },
            })
          );
          break;
      }
    }

    return nextAuthProviders;
  }

  private createCustomAdapter() {
    const adapter = PrismaAdapter(this.prisma);
    const originalCreateUser = adapter.createUser;

    adapter.createUser = async user => {
      const existingUser = await this.prisma.user.findUnique({
        where: { email: user.email! },
      });

      if (existingUser) {
        return {
          id: existingUser.id,
          email: existingUser.email!,
          emailVerified: existingUser.emailVerified,
          name: existingUser.name,
          image: existingUser.image,
        };
      }

      return originalCreateUser!(user);
    };

    return adapter;
  }

  private async handleSignInCallback(
    user: any,
    account: any
  ): Promise<boolean> {
    if (!user.email) return false;

    try {
      const credentials = UserCredentials.create({
        email: user.email,
        provider: account.provider,
        providerAccountId: account.providerAccountId,
        profile: account,
      });

      await this.authenticationService.authenticateWithProvider(credentials);
      return true;
    } catch (error) {
      console.error('Error in signIn callback:', error);
      return false;
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async getSession(token: string): Promise<SessionInfo | null> {
    // Delegate to NextAuth for session management
    return null; // Implementation depends on how you want to integrate
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async createSession(user: User): Promise<string> {
    // Delegate to NextAuth
    return 'session-token'; // Placeholder
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async destroySession(token: string): Promise<void> {
    // Delegate to NextAuth
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async handleCallback(provider: string, credentials: any): Promise<User> {
    // Handle OAuth callback
    throw new Error('Not implemented');
  }

  getHandlers() {
    return this.nextAuthInstance.handlers;
  }

  getAuth() {
    return this.nextAuthInstance.auth;
  }

  getSignIn() {
    return this.nextAuthInstance.signIn;
  }

  getSignOut() {
    return this.nextAuthInstance.signOut;
  }
}
