import { SessionRepository } from '@/ports/repositories/SessionRepository';

export class SignOutUseCase {
  constructor(private sessionRepository: SessionRepository) {}

  async execute(sessionToken: string): Promise<void> {
    const session = await this.sessionRepository.findByToken(sessionToken);
    if (session) {
      await this.sessionRepository.delete(session.id);
    }
  }
}
