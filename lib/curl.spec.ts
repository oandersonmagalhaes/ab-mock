import { describe, it, expect } from '@jest/globals';
import { buildCurlExamples } from './curl';

describe('curl.ts', () => {
  describe('buildCurlExamples', () => {
    describe('When building basic curl examples', () => {
      it('Then should generate correct GET request', () => {
        const result = buildCurlExamples({
          collectionSlug: 'test-collection',
          method: 'GET',
          path: '/users',
          whenJson: '{}',
        });

        expect(result).toHaveLength(1);
        expect(result[0]).toContain('curl -i \\');
        expect(result[0]).toContain('-X GET \\');
        expect(result[0]).toContain(
          'http://localhost:3000/mock/test-collection/users'
        );
      });

      it('Then should generate correct POST request with body', () => {
        const result = buildCurlExamples({
          collectionSlug: 'api',
          method: 'POST',
          path: '/users',
          whenJson: '{"body": {"name": "John", "email": "john@example.com"}}',
        });

        expect(result).toHaveLength(1);
        expect(result[0]).toContain('-X POST \\');
        expect(result[0]).toContain("-H 'Content-Type: application/json' \\");
        expect(result[0]).toContain(
          '--data \'{"name":"John","email":"john@example.com"}\' \\'
        );
      });
    });

    describe('When using custom base URL', () => {
      it('Then should use provided base URL', () => {
        const result = buildCurlExamples({
          baseUrl: 'https://api.example.com',
          collectionSlug: 'v1',
          method: 'GET',
          path: '/health',
          whenJson: '{}',
        });

        expect(result[0]).toContain('https://api.example.com/mock/v1/health');
      });
    });

    describe('When handling path parameters', () => {
      it('Then should replace path parameters with sample values', () => {
        const result = buildCurlExamples({
          collectionSlug: 'users',
          method: 'GET',
          path: '/users/:id/posts/:postId',
          whenJson: '{"params": {"id": "123", "postId": "456"}}',
        });

        expect(result[0]).toContain('/users/123/posts/456');
      });

      it('Then should use default sample values for missing params', () => {
        const result = buildCurlExamples({
          collectionSlug: 'users',
          method: 'GET',
          path: '/users/:id',
          whenJson: '{}',
        });

        expect(result[0]).toContain('/users/sample-id');
      });

      it('Then should handle path parameter conditions', () => {
        const result = buildCurlExamples({
          collectionSlug: 'users',
          method: 'GET',
          path: '/users/:id',
          whenJson: '{"params": {"id": {"$eq": "user-123"}}}',
        });

        expect(result[0]).toContain('/users/user-123');
      });
    });

    describe('When handling query parameters', () => {
      it('Then should add query parameters to URL', () => {
        const result = buildCurlExamples({
          collectionSlug: 'api',
          method: 'GET',
          path: '/search',
          whenJson: '{"query": {"q": "test", "limit": "10"}}',
        });

        expect(result[0]).toContain('?q=test&limit=10');
      });

      it('Then should handle query parameter conditions', () => {
        const result = buildCurlExamples({
          collectionSlug: 'api',
          method: 'GET',
          path: '/users',
          whenJson:
            '{"query": {"status": {"$in": ["active", "pending"]}, "role": {"$ne": "admin"}}}',
        });

        expect(result[0]).toContain('status=active');
        expect(result[0]).toContain('role=admin123');
      });

      it('Then should handle query parameter conditions is empty', () => {
        const result = buildCurlExamples({
          collectionSlug: 'api',
          method: 'GET',
          path: '/users',
          whenJson: '{}',
        });

        expect(result[0]).not.toContain('?');
      });
    });

    describe('When handling headers', () => {
      it('Then should add custom headers', () => {
        const result = buildCurlExamples({
          collectionSlug: 'api',
          method: 'GET',
          path: '/secure',
          whenJson:
            '{"headers": {"Authorization": "Bearer token123", "X-Custom": "value"}}',
        });

        expect(result[0]).toContain("-H 'Authorization: Bearer token123' \\");
        expect(result[0]).toContain("-H 'X-Custom: value' \\");
      });

      it('Then should handle header conditions', () => {
        const result = buildCurlExamples({
          collectionSlug: 'api',
          method: 'GET',
          path: '/test',
          whenJson:
            '{"headers": {"Content-Type": {"$eq": "application/json"}, "User-Agent": {"$regex": "Mozilla.*"}}}',
        });

        expect(result[0]).toContain("-H 'Content-Type: application/json' \\");
        expect(result[0]).toContain("-H 'User-Agent: regex-match' \\");
      });
    });

    describe('When handling request body', () => {
      it('Then should add body for POST requests', () => {
        const result = buildCurlExamples({
          collectionSlug: 'api',
          method: 'POST',
          path: '/users',
          whenJson: '{"body": {"name": "Alice", "age": 30}}',
        });

        expect(result[0]).toContain('--data \'{"name":"Alice","age":30}\' \\');
        expect(result[0]).toContain("-H 'Content-Type: application/json' \\");
      });

      it('Then should add body for PUT requests', () => {
        const result = buildCurlExamples({
          collectionSlug: 'api',
          method: 'PUT',
          path: '/users/1',
          whenJson: '{"body": {"name": "Updated Name"}}',
        });

        expect(result[0]).toContain('--data \'{"name":"Updated Name"}\' \\');
      });

      it('Then should add body for PATCH requests', () => {
        const result = buildCurlExamples({
          collectionSlug: 'api',
          method: 'PATCH',
          path: '/users/1',
          whenJson: '{"body": {"status": "active"}}',
        });

        expect(result[0]).toContain('--data \'{"status":"active"}\' \\');
      });

      it('Then should not add body for GET requests', () => {
        const result = buildCurlExamples({
          collectionSlug: 'api',
          method: 'GET',
          path: '/users',
          whenJson: '{"body": {"name": "test"}}',
        });

        expect(result[0]).not.toContain('--data');
      });

      it('Then should not add body for DELETE requests', () => {
        const result = buildCurlExamples({
          collectionSlug: 'api',
          method: 'DELETE',
          path: '/users/1',
          whenJson: '{"body": {"confirm": true}}',
        });

        expect(result[0]).not.toContain('--data');
      });

      it('Then should not override existing Content-Type header', () => {
        const result = buildCurlExamples({
          collectionSlug: 'api',
          method: 'POST',
          path: '/upload',
          whenJson:
            '{"headers": {"Content-Type": "multipart/form-data"}, "body": {"file": "data"}}',
        });

        expect(result[0]).toContain(
          "-H 'Content-Type: multipart/form-data' \\"
        );
        expect(result[0]).not.toContain(
          "-H 'Content-Type: application/json' \\"
        );
      });

      it('Then should handle body conditions', () => {
        const result = buildCurlExamples({
          collectionSlug: 'api',
          method: 'POST',
          path: '/test',
          whenJson:
            '{"body": {"status": {"$eq": "active"}, "count": {"$in": [1, 2, 3]}, "exists": {"$exists": true}, "missing": {"$exists": false}, "empty": {"$in": []}}}',
        });

        expect(result[0]).toContain('"status":"active"');
        expect(result[0]).toContain('"count":1');
        expect(result[0]).toContain('"exists":"exists"');
        expect(result[0]).toContain('"empty":"value"'); // empty $in falls back to "value"
        expect(result[0]).not.toContain('"missing"'); // undefined values are omitted from JSON
      });
    });

    describe('When handling authorization conditions', () => {
      it('Then should generate alternative curl with bad auth when $ne is used', () => {
        const result = buildCurlExamples({
          collectionSlug: 'secure',
          method: 'GET',
          path: '/protected',
          whenJson:
            '{"headers": {"authorization": {"$ne": "Bearer valid-token"}}}',
        });

        expect(result).toHaveLength(2);
        expect(result[0]).not.toContain('Authorization');
        expect(result[1]).toContain("-H 'Authorization: Bearer xxx' \\");
      });

      it('Then should not generate alternative curl for other auth conditions', () => {
        const result = buildCurlExamples({
          collectionSlug: 'secure',
          method: 'GET',
          path: '/protected',
          whenJson:
            '{"headers": {"authorization": {"$eq": "Bearer valid-token"}}}',
        });

        expect(result).toHaveLength(1);
        expect(result[0]).toContain(
          "-H 'authorization: Bearer valid-token' \\"
        );
      });
    });

    describe('When handling path formatting', () => {
      it('Then should add leading slash if missing', () => {
        const result = buildCurlExamples({
          collectionSlug: 'api',
          method: 'GET',
          path: 'users',
          whenJson: '{}',
        });

        expect(result[0]).toContain('/mock/api/users');
      });

      it('Then should handle empty path', () => {
        const result = buildCurlExamples({
          collectionSlug: 'api',
          method: 'GET',
          path: '',
          whenJson: '{}',
        });

        expect(result[0]).toContain('/mock/api/');
      });

      it('Then should encode collection slug', () => {
        const result = buildCurlExamples({
          collectionSlug: 'my api v2',
          method: 'GET',
          path: '/test',
          whenJson: '{}',
        });

        expect(result[0]).toContain('/mock/my%20api%20v2/test');
      });

      it('Then should build URL without query string when no query params', () => {
        const result = buildCurlExamples({
          collectionSlug: 'api',
          method: 'GET',
          path: '/users',
          whenJson: '{}', // No query parameters
        });

        expect(result[0]).toContain("http://localhost:3000/mock/api/users'");
        expect(result[0]).not.toContain('?');
      });
    });

    describe('When handling invalid JSON', () => {
      it('Then should handle invalid whenJson gracefully', () => {
        const result = buildCurlExamples({
          collectionSlug: 'api',
          method: 'GET',
          path: '/test',
          whenJson: '{invalid json',
        });

        expect(result).toHaveLength(1);
        expect(result[0]).toContain('curl -i \\');
        expect(result[0]).toContain('-X GET \\');
      });

      it('Then should handle empty whenJson', () => {
        const result = buildCurlExamples({
          collectionSlug: 'api',
          method: 'GET',
          path: '/test',
          whenJson: '',
        });

        expect(result).toHaveLength(1);
        expect(result[0]).toContain('/mock/api/test');
      });
    });

    describe('When handling different HTTP methods', () => {
      const methods = [
        'GET',
        'POST',
        'PUT',
        'PATCH',
        'DELETE',
        'HEAD',
        'OPTIONS',
      ] as const;

      methods.forEach(method => {
        it(`Then should generate correct curl for ${method} method`, () => {
          const result = buildCurlExamples({
            collectionSlug: 'api',
            method,
            path: '/test',
            whenJson: '{}',
          });

          expect(result[0]).toContain(`-X ${method} \\`);
        });
      });
    });

    describe('When handling complex conditions', () => {
      it('Then should handle multiple condition types together', () => {
        const complexWhen = JSON.stringify({
          params: { id: { $eq: 'user-123' } },
          query: {
            status: { $in: ['active', 'pending'] },
            xpto: { $ne: 'xpto' },
          },
          headers: {
            'Content-Type': 'application/json',
            Authorization: { $regex: 'Bearer.*' },
          },
          body: {
            name: 'John',
            active: { $exists: true },
            score: { $in: [100, 200, 300] },
          },
        });

        const result = buildCurlExamples({
          collectionSlug: 'complex',
          method: 'POST',
          path: '/users/:id',
          whenJson: complexWhen,
        });

        expect(result[0]).toContain('/users/user-123');
        expect(result[0]).toContain('status=active');
        expect(result[0]).toContain('xpto=xpto123');
        expect(result[0]).toContain("-H 'Content-Type: application/json' \\");
        expect(result[0]).toContain("-H 'Authorization: regex-match' \\");
        expect(result[0]).toContain('"name":"John"');
        expect(result[0]).toContain('"active":"exists"');
        expect(result[0]).toContain('"score":100');
      });
    });

    describe('When handling special characters', () => {
      it('Then should properly encode path parameters', () => {
        const result = buildCurlExamples({
          collectionSlug: 'api',
          method: 'GET',
          path: '/users/:email',
          whenJson: '{"params": {"email": "user@example.com"}}',
        });

        expect(result[0]).toContain('/users/user%40example.com');
      });

      it('Then should handle special characters in body', () => {
        const result = buildCurlExamples({
          collectionSlug: 'api',
          method: 'POST',
          path: '/test',
          whenJson:
            '{"body": {"message": "Hello \\"World\\"!", "emoji": "🚀"}}',
        });

        expect(result[0]).toContain('"message":"Hello \\"World\\"!"');
        expect(result[0]).toContain('"emoji":"🚀"');
      });
    });
  });
});
