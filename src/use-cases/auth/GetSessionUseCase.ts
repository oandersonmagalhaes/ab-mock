import { SessionInfo } from '@/domain/value-objects/SessionInfo';
import { SessionRepository } from '@/ports/repositories/SessionRepository';
import { UserRepository } from '@/ports/repositories/UserRepository';

export class GetSessionUseCase {
  constructor(
    private sessionRepository: SessionRepository,
    private userRepository: UserRepository
  ) {}

  async execute(sessionToken: string): Promise<SessionInfo | null> {
    const session = await this.sessionRepository.findByToken(sessionToken);

    if (!session || session.isExpired()) {
      return null;
    }

    const user = await this.userRepository.findById(session.userId);
    if (!user) {
      return null;
    }

    return SessionInfo.create(user, session.expires);
  }
}
