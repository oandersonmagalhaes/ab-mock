import { User } from '@/domain/entities/User';

export interface AuthProvider {
  authenticate(token: string): Promise<User | null>;
  createSession(user: User): Promise<string>;
  destroySession(token: string): Promise<void>;
}
