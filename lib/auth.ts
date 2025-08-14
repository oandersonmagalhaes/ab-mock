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

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers,
  callbacks: {
    async session({ session, token }) {
      if (session?.user && token?.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
    async signIn({ user }) {
      if (!user.email) return false;

      const existingUser = await prisma.user.findUnique({
        where: { email: user.email },
        include: { workspaces: true },
      });

      if (!existingUser || existingUser.workspaces.length === 0) {
        const defaultWorkspace = await prisma.workspace.findFirst();
        if (defaultWorkspace && user.id) {
          await prisma.workspaceMember
            .create({
              data: {
                userId: user.id,
                workspaceId: defaultWorkspace.id,
                role: existingUser ? 'member' : 'owner',
              },
            })
            .catch((err: any) => {
              console.error('Failed to create workspace member:', err);
            });
        }
      }

      return true;
    },
  },
  pages: {
    signIn: '/auth/signin',
    signOut: '/auth/signout', // Adicionada página de signout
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
