import { ProxyService } from '@/domain/services/ProxyService';
import { MockRequest } from '@/domain/value-objects/MatchResult';
import { MockResponse } from '@/domain/value-objects/MockResponse';
import { promises as dns } from 'dns';
import net from 'net';

export class HttpProxyService implements ProxyService {
  async makeRequest(
    proxyURL: string,
    originalRequest: MockRequest,
    params: Record<string, string>
  ): Promise<MockResponse> {
    try {
      // Replace path parameters in the proxy URL
      let targetURL = proxyURL;
      Object.entries(params).forEach(([key, value]) => {
        targetURL = targetURL.replace(`:${key}`, value);
      });

      // Add query parameters to the target URL
      const url = new URL(targetURL);

      // SSRF guard: only http(s) and only non-internal targets
      await this.assertSafeTarget(url);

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

  private async assertSafeTarget(url: URL): Promise<void> {
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      throw new Error('Only http(s) proxy URLs are allowed');
    }

    const hostname = url.hostname;
    if (!hostname) {
      throw new Error('Proxy URL must have a hostname');
    }

    // Reject obvious literal targets first
    if (this.isBlockedHostLiteral(hostname)) {
      throw new Error('Proxy target is not allowed');
    }

    // Resolve hostnames that are not IP literals and check each address
    if (!net.isIP(hostname)) {
      try {
        const records = await dns.lookup(hostname, { all: true });
        for (const { address } of records) {
          if (this.isBlockedIp(address)) {
            throw new Error('Proxy target resolves to a blocked address');
          }
        }
      } catch (err) {
        if (err instanceof Error && err.message.startsWith('Proxy target')) {
          throw err;
        }
        throw new Error('Failed to resolve proxy target');
      }
    } else if (this.isBlockedIp(hostname)) {
      throw new Error('Proxy target is not allowed');
    }
  }

  private isBlockedHostLiteral(hostname: string): boolean {
    const lowered = hostname.toLowerCase();
    if (
      lowered === 'localhost' ||
      lowered.endsWith('.localhost') ||
      lowered.endsWith('.internal') ||
      lowered.endsWith('.local')
    ) {
      return true;
    }
    return false;
  }

  private isBlockedIp(ip: string): boolean {
    const family = net.isIP(ip);
    if (family === 4) {
      const parts = ip.split('.').map(Number);
      const [a, b] = parts;
      if (a === 10) return true;
      if (a === 127) return true;
      if (a === 0) return true;
      if (a === 169 && b === 254) return true; // link-local (incl. 169.254.169.254)
      if (a === 172 && b >= 16 && b <= 31) return true;
      if (a === 192 && b === 168) return true;
      if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
      if (a >= 224) return true; // multicast / reserved
      return false;
    }
    if (family === 6) {
      const normalized = ip.toLowerCase();
      if (normalized === '::1' || normalized === '::') return true;
      if (normalized.startsWith('fe80:')) return true; // link-local
      if (normalized.startsWith('fc') || normalized.startsWith('fd'))
        return true; // unique local
      if (normalized.startsWith('::ffff:')) {
        const embedded = normalized.replace('::ffff:', '');
        if (net.isIP(embedded) === 4) return this.isBlockedIp(embedded);
      }
      return false;
    }
    return true;
  }

  private filterHeaders(
    headers: Record<string, string>
  ): Record<string, string> {
    const filtered: Record<string, string> = {};
    const headersToFilter = [
      'host',
      'connection',
      'cookie',
      'authorization',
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
