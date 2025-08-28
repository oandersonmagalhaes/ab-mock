import { AccountRepository } from '@/ports/repositories/AccountRepository';
import { SessionRepository } from '@/ports/repositories/SessionRepository';
import { UserRepository } from '@/ports/repositories/UserRepository';
import { UserCredentials } from '../value-objects/UserCredentials';
import { SessionInfo } from '../value-objects/SessionInfo';
import { User } from '../entities/User';
import { AuthAccount } from '../entities/AuthAccount';
import { AuthSession } from '../entities/AuthSession';

export class AuthenticationService {
  constructor(
    private userRepository: UserRepository,
    private accountRepository: AccountRepository,
    private sessionRepository: SessionRepository
  ) {}

  async authenticateWithProvider(
    credentials: UserCredentials
  ): Promise<SessionInfo> {
    let user = await this.userRepository.findByEmail(credentials.email);

    // Create user if doesn't exist
    if (!user) {
      user = await this.createUserFromCredentials(credentials);
    }

    // Link account if not already linked
    await this.linkAccountToUser(user!.id, credentials);

    // Create session
    const session = await this.createSessionForUser(user);

    return SessionInfo.create(user!, session.expires);
  }

  private async createUserFromCredentials(
    credentials: UserCredentials
  ): Promise<User> {
    const userId = this.generateUserId();
    const user = User.create({
      id: userId,
      email: credentials.email,
      name: credentials.profile?.name,
      image: credentials.profile?.picture || credentials.profile?.avatar_url,
    });

    return this.userRepository.create(user);
  }

  private async linkAccountToUser(
    userId: string,
    credentials: UserCredentials
  ): Promise<void> {
    const existingAccount = await this.accountRepository.findByProviderAndUser(
      credentials.provider,
      credentials.providerAccountId,
      userId
    );

    if (!existingAccount) {
      const account = AuthAccount.create({
        id: this.generateAccountId(),
        userId,
        type: 'oauth',
        provider: credentials.provider,
        providerAccountId: credentials.providerAccountId,
        accessToken: credentials.profile?.access_token,
        refreshToken: credentials.profile?.refresh_token,
        expiresAt: credentials.profile?.expires_at,
        tokenType: credentials.profile?.token_type,
        scope: credentials.profile?.scope,
        idToken: credentials.profile?.id_token,
      });

      await this.accountRepository.create(account);
    }
  }

  private async createSessionForUser(user: User): Promise<AuthSession> {
    const sessionId = this.generateSessionId();
    const sessionToken = this.generateSessionToken();
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

    const session = AuthSession.create({
      id: sessionId,
      userId: user.id,
      expires: expiresAt,
      sessionToken,
    });

    return this.sessionRepository.create(session);
  }

  private generateUserId(): string {
    return 'user_' + Math.random().toString(36).substring(2, 15);
  }

  private generateAccountId(): string {
    return 'acc_' + Math.random().toString(36).substring(2, 15);
  }

  private generateSessionId(): string {
    return 'sess_' + Math.random().toString(36).substring(2, 15);
  }

  private generateSessionToken(): string {
    return Math.random().toString(36).substring(2, 50);
  }
}
