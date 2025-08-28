export class UserCredentials {
  constructor(
    public readonly email: string,
    public readonly provider: string,
    public readonly providerAccountId: string,
    public readonly profile?: Record<string, any>
  ) {}

  static create(data: {
    email: string;
    provider: string;
    providerAccountId: string;
    profile?: Record<string, any>;
  }): UserCredentials {
    return new UserCredentials(
      data.email,
      data.provider,
      data.providerAccountId,
      data.profile
    );
  }
}
