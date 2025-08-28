export class MockRoute {
  constructor(
    public readonly id: string,
    public readonly collectionId: string,
    public readonly method: string,
    public readonly path: string,
    public readonly status: number = 200,
    public readonly delayMs: number = 0,
    public readonly headersJson: string = '{}',
    public readonly bodyTemplate: string = '{}',
    public readonly enabled: boolean = true,
    public readonly version: number = 1,
    public readonly createdAt: Date = new Date(),
    public readonly updatedAt: Date = new Date()
  ) {}

  static create(data: {
    id: string;
    collectionId: string;
    method: string;
    path: string;
    status?: number;
    delayMs?: number;
    headersJson?: string;
    bodyTemplate?: string;
    enabled?: boolean;
  }): MockRoute {
    return new MockRoute(
      data.id,
      data.collectionId,
      data.method,
      data.path,
      data.status ?? 200,
      data.delayMs ?? 0,
      data.headersJson ?? '{}',
      data.bodyTemplate ?? '{}',
      data.enabled ?? true
    );
  }

  updateConfiguration(data: {
    status?: number;
    delayMs?: number;
    headersJson?: string;
    bodyTemplate?: string;
    enabled?: boolean;
    path?: string;
    method?: string;
  }): MockRoute {
    return new MockRoute(
      this.id,
      this.collectionId,
      data.method ?? this.method,
      data.path ?? this.path,
      data.status ?? this.status,
      data.delayMs ?? this.delayMs,
      data.headersJson ?? this.headersJson,
      data.bodyTemplate ?? this.bodyTemplate,
      data.enabled ?? this.enabled,
      this.version + 1,
      this.createdAt,
      new Date()
    );
  }
}
