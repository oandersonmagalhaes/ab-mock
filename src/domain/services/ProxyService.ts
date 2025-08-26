import { MockRequest } from '@/domain/value-objects/MatchResult';
import { MockResponse } from '@/domain/value-objects/MockResponse';

export interface ProxyService {
  makeRequest(
    proxyURL: string,
    originalRequest: MockRequest,
    params: Record<string, string>
  ): Promise<MockResponse>;
}
