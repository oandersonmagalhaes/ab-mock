export class MockRule {
  constructor(
    public readonly id: string,
    public readonly routeId: string,
    public readonly name: string = '',
    public readonly order: number = 0,
    public readonly enabled: boolean = true,
    public readonly whenJson: string = '{}',
    public readonly status: number = 200,
    public readonly delayMs: number = 0,
    public readonly headersJson: string = '{}',
    public readonly bodyTemplate: string = '{}',
    public readonly proxyURL?: string,
    public readonly proxyEnabled: boolean = false,
    public readonly createdAt: Date = new Date(),
    public readonly updatedAt: Date = new Date()
  ) {}

  static create(data: {
    id: string;
    routeId: string;
    name?: string;
    order?: number;
    enabled?: boolean;
    whenJson?: string;
    status?: number;
    delayMs?: number;
    headersJson?: string;
    bodyTemplate?: string;
    proxyURL?: string;
    proxyEnabled?: boolean;
  }): MockRule {
    return new MockRule(
      data.id,
      data.routeId,
      data.name ?? '',
      data.order ?? 0,
      data.enabled ?? true,
      data.whenJson ?? '{}',
      data.status ?? 200,
      data.delayMs ?? 0,
      data.headersJson ?? '{}',
      data.bodyTemplate ?? '{}',
      data.proxyURL,
      data.proxyEnabled ?? false
    );
  }

  updateConfiguration(data: {
    name?: string;
    order?: number;
    enabled?: boolean;
    whenJson?: string;
    status?: number;
    delayMs?: number;
    headersJson?: string;
    bodyTemplate?: string;
    proxyURL?: string;
    proxyEnabled?: boolean;
  }): MockRule {
    return new MockRule(
      this.id,
      this.routeId,
      data.name ?? this.name,
      data.order ?? this.order,
      data.enabled ?? this.enabled,
      data.whenJson ?? this.whenJson,
      data.status ?? this.status,
      data.delayMs ?? this.delayMs,
      data.headersJson ?? this.headersJson,
      data.bodyTemplate ?? this.bodyTemplate,
      data.proxyURL ?? this.proxyURL,
      data.proxyEnabled ?? this.proxyEnabled,
      this.createdAt,
      new Date()
    );
  }
}
