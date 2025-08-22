import NextAuth from 'next-auth';
import GitHub from 'next-auth/providers/github';
import OktaProvider from 'next-auth/providers/okta';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { prisma } from '@/lib/db';

const oktaProvider =
  process.env.OKTA_CLIENT_ID &&
  process.env.OKTA_CLIENT_SECRET &&
  process.env.OKTA_ISSUER
    ? OktaProvider({
        clientId: process.env.OKTA_CLIENT_ID,
        clientSecret: process.env.OKTA_CLIENT_SECRET,
        issuer: process.env.OKTA_ISSUER,
        authorization: { params: { scope: 'openid email profile' } },
      })
    : null;
const providers = [];

if (process.env.GITHUB_ID && process.env.GITHUB_SECRET) {
  providers.push(
    GitHub({
      clientId: process.env.GITHUB_ID,
      clientSecret: process.env.GITHUB_SECRET,
    })
  );
}

if (oktaProvider) {
  providers.push(oktaProvider as any);
}

const customAdapter = PrismaAdapter(prisma);

const originalCreateUser = customAdapter.createUser;
customAdapter.createUser = async user => {
  const existingUser = await prisma.user.findUnique({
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

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: customAdapter,
  providers,
  callbacks: {
    async session({ session, token }) {
      if (session?.user && token?.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
    async signIn({ user, account }) {
      if (!user.email) return false;

      try {
        const existingUser = await prisma.user.findUnique({
          where: { email: user.email },
        });

        if (existingUser && account) {
          const existingAccount = await prisma.account.findFirst({
            where: {
              userId: existingUser.id,
              provider: account.provider,
              providerAccountId: account.providerAccountId,
            },
          });

          if (!existingAccount) {
            await prisma.account.create({
              data: {
                userId: existingUser.id,
                type: account.type,
                provider: account.provider,
                providerAccountId: account.providerAccountId,
                refresh_token: account.refresh_token,
                access_token: account.access_token,
                expires_at: account.expires_at,
                token_type: account.token_type,
                scope: account.scope,
                id_token: account.id_token,
              },
            });
          }
        }

        return true;
      } catch (error) {
        console.error('Error in signIn callback:', error);
        return false;
      }
    },
  },
  experimental: {
    enableWebAuthn: false,
  },
  trustHost: true,
  pages: {
    signIn: '/auth/signin',
    signOut: '/auth/signout',
    error: '/auth/error',
  },
  session: {
    strategy: 'jwt',
  },
  events: {
    async signOut(message) {
      console.log('User signed out:', message);
    },
  },
});
