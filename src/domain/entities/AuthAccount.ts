export class AuthAccount {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly type: string,
    public readonly provider: string,
    public readonly providerAccountId: string,
    public readonly refreshToken?: string,
    public readonly accessToken?: string,
    public readonly expiresAt?: number,
    public readonly tokenType?: string,
    public readonly scope?: string,
    public readonly idToken?: string,
    public readonly createdAt: Date = new Date(),
    public readonly updatedAt: Date = new Date()
  ) {}

  static create(data: {
    id: string;
    userId: string;
    type: string;
    provider: string;
    providerAccountId: string;
    refreshToken?: string;
    accessToken?: string;
    expiresAt?: number;
    tokenType?: string;
    scope?: string;
    idToken?: string;
  }): AuthAccount {
    return new AuthAccount(
      data.id,
      data.userId,
      data.type,
      data.provider,
      data.providerAccountId,
      data.refreshToken,
      data.accessToken,
      data.expiresAt,
      data.tokenType,
      data.scope,
      data.idToken
    );
  }

  isAccessTokenExpired(): boolean {
    if (!this.expiresAt) return false;
    return this.expiresAt * 1000 < Date.now();
  }
}
