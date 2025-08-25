import { User } from '../entities/User';

export class SessionInfo {
  constructor(
    public readonly user: User,
    public readonly expires: Date,
    public readonly accessToken?: string
  ) {}

  static create(
    user: User,
    expiresAt: Date,
    accessToken?: string
  ): SessionInfo {
    return new SessionInfo(user, expiresAt, accessToken);
  }

  isExpired(): boolean {
    return this.expires < new Date();
  }
}
