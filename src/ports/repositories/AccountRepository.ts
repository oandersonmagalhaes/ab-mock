import { AuthAccount } from '@/domain/entities/AuthAccount';

export interface AccountRepository {
  findById(id: string): Promise<AuthAccount | null>;
  findByProviderAndUser(
    provider: string,
    providerAccountId: string,
    userId: string
  ): Promise<AuthAccount | null>;
  findByUserId(userId: string): Promise<AuthAccount[]>;
  create(account: AuthAccount): Promise<AuthAccount>;
  update(account: AuthAccount): Promise<AuthAccount>;
  delete(id: string): Promise<void>;
}
