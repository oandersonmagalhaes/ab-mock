export class AuthProvider {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly type: 'oauth' | 'credentials' | 'email',
    public readonly enabled: boolean,
    public readonly config: Record<string, any>
  ) {}

  static create(data: {
    id: string;
    name: string;
    type: 'oauth' | 'credentials' | 'email';
    enabled: boolean;
    config: Record<string, any>;
  }): AuthProvider {
    return new AuthProvider(
      data.id,
      data.name,
      data.type,
      data.enabled,
      data.config
    );
  }
}
