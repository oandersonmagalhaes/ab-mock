import { User } from '@/domain/entities/User';
import { SessionInfo } from '@/domain/value-objects/SessionInfo';

export interface NextAuthProvider {
  getSession(token: string): Promise<SessionInfo | null>;
  createSession(user: User): Promise<string>;
  destroySession(token: string): Promise<void>;
  handleCallback(provider: string, credentials: any): Promise<User>;
}
