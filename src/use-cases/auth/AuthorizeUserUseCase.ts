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
    const sessionInfo = await this.getValidSession(sessionToken);
    if (!sessionInfo) {
      return null;
    }

    const hasPermission = await this.checkPermission(
      sessionInfo.user,
      resource,
      action
    );
    if (!hasPermission) {
      throw new Error('Insufficient permissions');
    }

    return sessionInfo.user;
  }

  private async getValidSession(
    sessionToken: string
  ): Promise<SessionInfo | null> {
    const session = await this.sessionRepository.findByToken(sessionToken);
    if (!session) {
      return null;
    }

    if (session.isExpired()) {
      return null;
    }

    const user = await this.userRepository.findById(session.userId);
    if (!user) {
      return null;
    }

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
