export class MockResponse {
  constructor(
    public readonly status: number,
    public readonly headers: Record<string, string>,
    public readonly body: string,
    public readonly delayMs: number = 0
  ) {}

  static create(data: {
    status: number;
    headers: Record<string, string>;
    body: string;
    delayMs?: number;
  }): MockResponse {
    return new MockResponse(
      data.status,
      data.headers,
      data.body,
      data.delayMs ?? 0
    );
  }
}
