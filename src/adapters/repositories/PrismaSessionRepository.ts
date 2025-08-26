import { AuthSession } from '@/domain/entities/AuthSession';
import { SessionRepository } from '@/ports/repositories/SessionRepository';
import { PrismaClient } from '@prisma/client';

export class PrismaSessionRepository implements SessionRepository {
  constructor(private prisma: PrismaClient) {}

  async findById(id: string): Promise<AuthSession | null> {
    const session = await this.prisma.session.findUnique({ where: { id } });
    return session ? this.mapToDomain(session) : null;
  }

  async findByToken(sessionToken: string): Promise<AuthSession | null> {
    const session = await this.prisma.session.findUnique({
      where: { sessionToken },
    });

    console.log('Session found in database:', !!session);
    if (session) {
      console.log('Session details:', {
        id: session.id,
        userId: session.userId,
        expires: session.expires,
        sessionToken: session.sessionToken?.substring(0, 10) + '...',
      });
    }

    return session ? this.mapToDomain(session) : null;
  }

  async findByUserId(userId: string): Promise<AuthSession[]> {
    const sessions = await this.prisma.session.findMany({ where: { userId } });
    return sessions.map(this.mapToDomain);
  }

  async create(session: AuthSession): Promise<AuthSession> {
    const created = await this.prisma.session.create({
      data: {
        id: session.id,
        userId: session.userId,
        expires: session.expires,
        sessionToken: session.sessionToken,
      },
    });
    return this.mapToDomain(created);
  }

  async update(session: AuthSession): Promise<AuthSession> {
    const updated = await this.prisma.session.update({
      where: { id: session.id },
      data: {
        expires: session.expires,
      },
    });
    return this.mapToDomain(updated);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.session.delete({ where: { id } });
  }

  async deleteExpired(): Promise<void> {
    await this.prisma.session.deleteMany({
      where: {
        expires: {
          lt: new Date(),
        },
      },
    });
  }

  private mapToDomain(prismaSession: any): AuthSession {
    return AuthSession.create({
      id: prismaSession.id,
      userId: prismaSession.userId,
      expires: prismaSession.expires,
      sessionToken: prismaSession.sessionToken,
    });
  }
}
