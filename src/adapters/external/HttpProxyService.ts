import { ProxyService } from '@/domain/services/ProxyService';
import { MockRequest } from '@/domain/value-objects/MatchResult';
import { MockResponse } from '@/domain/value-objects/MockResponse';

export class HttpProxyService implements ProxyService {
  async makeRequest(
    proxyURL: string,
    originalRequest: MockRequest,
    params: Record<string, string>
  ): Promise<MockResponse> {
    console.log('HttpProxyService.makeRequest called with:', {
      proxyURL,
      method: originalRequest.method,
      path: originalRequest.path,
      params,
    });

    try {
      // Replace path parameters in the proxy URL
      let targetURL = proxyURL;
      Object.entries(params).forEach(([key, value]) => {
        targetURL = targetURL.replace(`:${key}`, value);
      });

      // Add query parameters to the target URL
      const url = new URL(targetURL);
      if (originalRequest.query) {
        Object.entries(originalRequest.query).forEach(([key, value]) => {
          url.searchParams.set(key, value);
        });
      }

      // Prepare the request options
      const requestOptions: RequestInit = {
        method: originalRequest.method,
        headers: this.filterHeaders(originalRequest.headers),
      };

      // Add body for non-GET requests
      if (originalRequest.method !== 'GET' && originalRequest.body) {
        if (typeof originalRequest.body === 'string') {
          requestOptions.body = originalRequest.body;
        } else {
          requestOptions.body = JSON.stringify(originalRequest.body);
        }
      }

      // Make the proxy request
      const response = await fetch(url.toString(), requestOptions);

      // Extract response headers
      const responseHeaders: Record<string, string> = {};
      response.headers.forEach((value, key) => {
        // Filter out headers that shouldn't be proxied
        if (!this.shouldFilterResponseHeader(key)) {
          responseHeaders[key] = value;
        }
      });

      // Get response body
      const body = await response.text();

      return MockResponse.create({
        status: response.status,
        headers: responseHeaders,
        body,
        delayMs: 0,
      });
    } catch (error) {
      // Return error response if proxy request fails
      return MockResponse.create({
        status: 502,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          error: 'Proxy request failed',
          message: error instanceof Error ? error.message : 'Unknown error',
        }),
        delayMs: 0,
      });
    }
  }

  private filterHeaders(
    headers: Record<string, string>
  ): Record<string, string> {
    const filtered: Record<string, string> = {};
    const headersToFilter = [
      'host',
      'connection',
      'keep-alive',
      'proxy-authenticate',
      'proxy-authorization',
      'te',
      'trailers',
      'transfer-encoding',
      'upgrade',
    ];

    Object.entries(headers).forEach(([key, value]) => {
      if (!headersToFilter.includes(key.toLowerCase())) {
        filtered[key] = value;
      }
    });

    return filtered;
  }

  private shouldFilterResponseHeader(headerName: string): boolean {
    const headersToFilter = [
      'connection',
      'keep-alive',
      'proxy-authenticate',
      'proxy-authorization',
      'te',
      'trailers',
      'transfer-encoding',
      'upgrade',
      'server',
    ];

    return headersToFilter.includes(headerName.toLowerCase());
  }
}
