import { AuthAccount } from '@/domain/entities/AuthAccount';
import { AccountRepository } from '@/ports/repositories/AccountRepository';
import { PrismaClient } from '@prisma/client';

export class PrismaAccountRepository implements AccountRepository {
  constructor(private prisma: PrismaClient) {}

  async findById(id: string): Promise<AuthAccount | null> {
    const account = await this.prisma.account.findUnique({ where: { id } });
    return account ? this.mapToDomain(account) : null;
  }

  async findByProviderAndUser(
    provider: string,
    providerAccountId: string,
    userId: string
  ): Promise<AuthAccount | null> {
    const account = await this.prisma.account.findFirst({
      where: { provider, providerAccountId, userId },
    });
    return account ? this.mapToDomain(account) : null;
  }

  async findByUserId(userId: string): Promise<AuthAccount[]> {
    const accounts = await this.prisma.account.findMany({ where: { userId } });
    return accounts.map(this.mapToDomain);
  }

  async create(account: AuthAccount): Promise<AuthAccount> {
    const created = await this.prisma.account.create({
      data: {
        id: account.id,
        userId: account.userId,
        type: account.type,
        provider: account.provider,
        providerAccountId: account.providerAccountId,
        refresh_token: account.refreshToken,
        access_token: account.accessToken,
        expires_at: account.expiresAt,
        token_type: account.tokenType,
        scope: account.scope,
        id_token: account.idToken,
      },
    });
    return this.mapToDomain(created);
  }

  async update(account: AuthAccount): Promise<AuthAccount> {
    const updated = await this.prisma.account.update({
      where: { id: account.id },
      data: {
        refresh_token: account.refreshToken,
        access_token: account.accessToken,
        expires_at: account.expiresAt,
        token_type: account.tokenType,
        scope: account.scope,
        id_token: account.idToken,
      },
    });
    return this.mapToDomain(updated);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.account.delete({ where: { id } });
  }

  private mapToDomain(prismaAccount: any): AuthAccount {
    return AuthAccount.create({
      id: prismaAccount.id,
      userId: prismaAccount.userId,
      type: prismaAccount.type,
      provider: prismaAccount.provider,
      providerAccountId: prismaAccount.providerAccountId,
      refreshToken: prismaAccount.refresh_token,
      accessToken: prismaAccount.access_token,
      expiresAt: prismaAccount.expires_at,
      tokenType: prismaAccount.token_type,
      scope: prismaAccount.scope,
      idToken: prismaAccount.id_token,
    });
  }
}
