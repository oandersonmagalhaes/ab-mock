import { User } from '@/domain/entities/User';
import { SessionInfo } from '@/domain/value-objects/SessionInfo';
import { CollectionRepository } from '@/ports/repositories/CollectionRepository';
import { SessionRepository } from '@/ports/repositories/SessionRepository';
import { UserRepository } from '@/ports/repositories/UserRepository';

export class AuthorizeUserUseCase {
  constructor(
    private sessionRepository: SessionRepository,
    private userRepository: UserRepository,
    private collectionRepository: CollectionRepository
  ) {}

  async execute(
    sessionToken: string,
    resource: string,
    action: string
  ): Promise<User | null> {
    console.log('AuthorizeUserUseCase.execute:', {
      sessionToken: sessionToken?.substring(0, 10) + '...',
      resource,
      action,
    });

    const sessionInfo = await this.getValidSession(sessionToken);
    if (!sessionInfo) {
      console.log('No valid session found');
      return null;
    }

    console.log('Valid session found for user:', sessionInfo.user.email);

    const hasPermission = await this.checkPermission(
      sessionInfo.user,
      resource,
      action
    );
    if (!hasPermission) {
      console.log('Insufficient permissions for user:', sessionInfo.user.email);
      throw new Error('Insufficient permissions');
    }

    console.log('Authorization successful for user:', sessionInfo.user.email);
    return sessionInfo.user;
  }

  private async getValidSession(
    sessionToken: string
  ): Promise<SessionInfo | null> {
    console.log(
      'Getting session for token:',
      sessionToken?.substring(0, 10) + '...'
    );

    const session = await this.sessionRepository.findByToken(sessionToken);
    if (!session) {
      console.log('No session found in repository');
      return null;
    }

    if (session.isExpired()) {
      console.log('Session is expired');
      return null;
    }

    console.log('Session found, getting user:', session.userId);

    const user = await this.userRepository.findById(session.userId);
    if (!user) {
      console.log('User not found for session');
      return null;
    }

    console.log('Session and user validated successfully');
    return SessionInfo.create(user, session.expires);
  }

  private async checkPermission(
    user: User,
    resource: string,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    action: string
  ): Promise<boolean> {
    // Authenticated users pass the coarse-grained check for known
    // resources. Per-resource ownership (owner vs. non-owner, private
    // vs. public) is enforced inside each use case and must not rely
    // on this method to be the last line of defence.
    const knownResources = new Set(['collection', 'mock', 'rule']);
    return knownResources.has(resource);
  }
}
