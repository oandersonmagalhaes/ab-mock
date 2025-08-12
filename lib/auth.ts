import NextAuth from 'next-auth';
import GitHub from 'next-auth/providers/github';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { prisma } from '@/lib/db';

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    GitHub({
      clientId: process.env.GITHUB_ID!,
      clientSecret: process.env.GITHUB_SECRET!,
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      if (session?.user && token?.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
    async signIn({ user, account: _account, profile: _profile }) {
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
            .catch(err => {
              console.error('Failed to create workspace member:', err);
            });
        }
      }

      return true;
    },
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  session: {
    strategy: 'jwt',
  },
});
