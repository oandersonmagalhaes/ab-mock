import { describe, it, expect } from '@jest/globals';
import { matchPath } from './matcher';

describe('matcher.ts', () => {
  describe('matchPath', () => {
    describe('When matching exact paths', () => {
      it('Then should match identical paths', () => {
        const result = matchPath('/api/users', '/api/users');

        expect(result.ok).toBe(true);
        expect(result.params).toEqual({});
      });

      it('Then should not match different paths', () => {
        const result = matchPath('/api/users', '/api/posts');

        expect(result.ok).toBe(false);
        expect(result.params).toEqual({});
      });

      it('Then should handle empty paths', () => {
        const result = matchPath('', '');

        expect(result.ok).toBe(true);
        expect(result.params).toEqual({});
      });

      it('Then should handle root path', () => {
        const result = matchPath('/', '/');

        expect(result.ok).toBe(true);
        expect(result.params).toEqual({});
      });
    });

    describe('When matching paths with parameters', () => {
      it('Then should extract single parameter', () => {
        const result = matchPath('/api/users/:id', '/api/users/123');

        expect(result.ok).toBe(true);
        expect(result.params).toEqual({ id: '123' });
      });

      it('Then should extract multiple parameters', () => {
        const result = matchPath(
          '/api/users/:userId/posts/:postId',
          '/api/users/123/posts/456'
        );

        expect(result.ok).toBe(true);
        expect(result.params).toEqual({ userId: '123', postId: '456' });
      });

      it('Then should handle parameter names with underscores and numbers', () => {
        const result = matchPath(
          '/api/:user_id/:post_id2',
          '/api/abc123/def456'
        );

        expect(result.ok).toBe(true);
        expect(result.params).toEqual({
          user_id: 'abc123',
          post_id2: 'def456',
        });
      });

      it('Then should not match when parameter count differs', () => {
        const result = matchPath('/api/users/:id', '/api/users/123/extra');

        expect(result.ok).toBe(false);
        expect(result.params).toEqual({});
      });

      it('Then should handle parameter at the end', () => {
        const result = matchPath('/api/users/:id', '/api/users/abc-123');

        expect(result.ok).toBe(true);
        expect(result.params).toEqual({ id: 'abc-123' });
      });

      it('Then should handle parameter at the beginning', () => {
        const result = matchPath('/:type/users', '/admin/users');

        expect(result.ok).toBe(true);
        expect(result.params).toEqual({ type: 'admin' });
      });
    });

    describe('When matching paths with wildcards', () => {
      it('Then should match single wildcard', () => {
        const result = matchPath('/api/*', '/api/anything');

        expect(result.ok).toBe(true);
        expect(result.params).toEqual({});
      });

      it('Then should match wildcard with nested path', () => {
        const result = matchPath('/api/*', '/api/users/123/posts');

        expect(result.ok).toBe(true);
        expect(result.params).toEqual({});
      });

      it('Then should match multiple wildcards', () => {
        const result = matchPath('/*/api/*', '/v1/api/users/123');

        expect(result.ok).toBe(true);
        expect(result.params).toEqual({});
      });

      it('Then should match wildcard with parameters', () => {
        const result = matchPath('/api/*/users/:id', '/api/v1/users/123');

        expect(result.ok).toBe(true);
        expect(result.params).toEqual({ id: '123' });
      });

      it('Then should match wildcard at the end', () => {
        const result = matchPath('/api/users/*', '/api/users/123/posts/456');

        expect(result.ok).toBe(true);
        expect(result.params).toEqual({});
      });
    });

    describe('When handling edge cases with slashes', () => {
      it('Then should normalize multiple consecutive slashes in pattern', () => {
        const result = matchPath('/api//users///posts', '/api/users/posts');

        expect(result.ok).toBe(true);
        expect(result.params).toEqual({});
      });

      it('Then should handle trailing slash in pattern', () => {
        const result = matchPath('/api/users/', '/api/users');

        expect(result.ok).toBe(false);
        expect(result.params).toEqual({});
      });

      it('Then should handle trailing slash in pathname', () => {
        const result = matchPath('/api/users', '/api/users/');

        expect(result.ok).toBe(false);
        expect(result.params).toEqual({});
      });

      it('Then should match when both have trailing slash', () => {
        const result = matchPath('/api/users/', '/api/users/');

        expect(result.ok).toBe(true);
        expect(result.params).toEqual({});
      });
    });

    describe('When combining parameters and wildcards', () => {
      it('Then should extract parameters and match wildcards', () => {
        const result = matchPath(
          '/api/:version/*/users/:id',
          '/api/v1/internal/users/123'
        );

        expect(result.ok).toBe(true);
        expect(result.params).toEqual({ version: 'v1', id: '123' });
      });

      it('Then should handle complex patterns', () => {
        const result = matchPath(
          '/*/api/:version/users/:userId/posts/*',
          '/admin/api/v2/users/123/posts/456/comments'
        );

        expect(result.ok).toBe(true);
        expect(result.params).toEqual({ version: 'v2', userId: '123' });
      });
    });

    describe('When dealing with special characters', () => {
      it('Then should handle URLs with hyphens in values but not parameter names', () => {
        // Parameter names with hyphens are not supported by the current regex
        const result = matchPath(
          '/api/user-profiles/:userId',
          '/api/user-profiles/user-123'
        );

        expect(result.ok).toBe(true);
        expect(result.params).toEqual({ userId: 'user-123' });
      });
      it('Then should handle URLs with dots', () => {
        const result = matchPath(
          '/api/files/:filename',
          '/api/files/document.pdf'
        );

        expect(result.ok).toBe(true);
        expect(result.params).toEqual({ filename: 'document.pdf' });
      });

      it('Then should handle URLs with query-like strings', () => {
        const result = matchPath(
          '/api/search/:query',
          '/api/search/user=123&type=admin'
        );

        expect(result.ok).toBe(true);
        expect(result.params).toEqual({ query: 'user=123&type=admin' });
      });
    });

    describe('When matching fails', () => {
      it('Then should return false for completely different paths', () => {
        const result = matchPath('/api/users', '/web/dashboard');

        expect(result.ok).toBe(false);
        expect(result.params).toEqual({});
      });

      it('Then should return false when pattern is longer', () => {
        const result = matchPath('/api/users/posts', '/api/users');

        expect(result.ok).toBe(false);
        expect(result.params).toEqual({});
      });

      it('Then should return false when pathname is longer', () => {
        const result = matchPath('/api/users', '/api/users/posts');

        expect(result.ok).toBe(false);
        expect(result.params).toEqual({});
      });

      it('Then should return false for empty pattern with non-empty pathname', () => {
        const result = matchPath('', '/api/users');

        expect(result.ok).toBe(false);
        expect(result.params).toEqual({});
      });

      it('Then should return false for non-empty pattern with empty pathname', () => {
        const result = matchPath('/api/users', '');

        expect(result.ok).toBe(false);
        expect(result.params).toEqual({});
      });
    });

    describe('When handling complex real-world scenarios', () => {
      it('Then should match REST API endpoints', () => {
        const result = matchPath(
          '/api/v1/collections/:collectionId/items/:itemId',
          '/api/v1/collections/abc123/items/def456'
        );

        expect(result.ok).toBe(true);
        expect(result.params).toEqual({
          collectionId: 'abc123',
          itemId: 'def456',
        });
      });

      it('Then should match catch-all routes', () => {
        const result = matchPath('/mock/*', '/mock/api/v1/users/123/posts');

        expect(result.ok).toBe(true);
        expect(result.params).toEqual({});
      });

      it('Then should match dynamic admin routes', () => {
        const result = matchPath(
          '/admin/:section/:action/:id',
          '/admin/users/edit/123'
        );

        expect(result.ok).toBe(true);
        expect(result.params).toEqual({
          section: 'users',
          action: 'edit',
          id: '123',
        });
      });

      it('Then should match file paths with extensions', () => {
        const result = matchPath(
          '/assets/:type/:filename',
          '/assets/images/logo.png'
        );

        expect(result.ok).toBe(true);
        expect(result.params).toEqual({ type: 'images', filename: 'logo.png' });
      });
    });
  });
});
