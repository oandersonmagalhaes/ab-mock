export class AuthSession {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly expires: Date,
    public readonly sessionToken: string,
    public readonly createdAt: Date = new Date(),
    public readonly updatedAt: Date = new Date()
  ) {}

  static create(data: {
    id: string;
    userId: string;
    expires: Date;
    sessionToken: string;
  }): AuthSession {
    return new AuthSession(
      data.id,
      data.userId,
      data.expires,
      data.sessionToken
    );
  }

  isExpired(): boolean {
    return this.expires < new Date();
  }

  isValid(): boolean {
    return !this.isExpired();
  }

  extend(expiresAt: Date): AuthSession {
    return new AuthSession(
      this.id,
      this.userId,
      expiresAt,
      this.sessionToken,
      this.createdAt,
      new Date()
    );
  }
}
