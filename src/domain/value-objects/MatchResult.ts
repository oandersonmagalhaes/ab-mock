export class MatchResult {
  constructor(
    public readonly ok: boolean,
    public readonly params: Record<string, string> = {}
  ) {}

  static success(params: Record<string, string> = {}): MatchResult {
    return new MatchResult(true, params);
  }

  static failure(): MatchResult {
    return new MatchResult(false, {});
  }
}

// src/domain/value-objects/MockRequest.ts
export class MockRequest {
  constructor(
    public readonly method: string,
    public readonly path: string,
    public readonly headers: Record<string, string>,
    public readonly body?: any,
    public readonly query?: Record<string, string>
  ) {}

  static create(data: {
    method: string;
    path: string;
    headers: Record<string, string>;
    body?: any;
    query?: Record<string, string>;
  }): MockRequest {
    return new MockRequest(
      data.method,
      data.path,
      data.headers,
      data.body,
      data.query
    );
  }
}
