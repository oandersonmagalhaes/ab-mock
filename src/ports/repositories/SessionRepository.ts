import { AuthSession } from '@/domain/entities/AuthSession';

export interface SessionRepository {
  findById(id: string): Promise<AuthSession | null>;
  findByToken(sessionToken: string): Promise<AuthSession | null>;
  findByUserId(userId: string): Promise<AuthSession[]>;
  create(session: AuthSession): Promise<AuthSession>;
  update(session: AuthSession): Promise<AuthSession>;
  delete(id: string): Promise<void>;
  deleteExpired(): Promise<void>;
}
