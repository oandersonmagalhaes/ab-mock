import { describe, it, expect } from '@jest/globals';
import { matchWhen } from './conditions';

describe('conditions.ts', () => {
  describe('matchWhen', () => {
    describe('When parsing invalid JSON', () => {
      it('Then should return false', () => {
        const ctx = {
          params: {},
          query: {},
          headers: {},
          body: {},
        };

        expect(matchWhen('invalid json', ctx)).toBe(false);
        expect(matchWhen('{invalid', ctx)).toBe(false);
        expect(matchWhen('', ctx)).toBe(true); // empty string becomes {}
      });
    });

    describe('When matching params', () => {
      it('Then should match exact values', () => {
        const ctx = {
          params: { id: '123', type: 'user' },
          query: {},
          headers: {},
          body: {},
        };

        expect(matchWhen('{"params": {"id": "123"}}', ctx)).toBe(true);
        expect(matchWhen('{"params": {"id": "456"}}', ctx)).toBe(false);
        expect(
          matchWhen('{"params": {"id": "123", "type": "user"}}', ctx)
        ).toBe(true);
        expect(
          matchWhen('{"params": {"id": "123", "type": "admin"}}', ctx)
        ).toBe(false);
      });

      it('Then should handle missing params gracefully', () => {
        const ctx = {
          params: { id: '123' },
          query: {},
          headers: {},
          body: {},
        };

        expect(matchWhen('{"params": {"nonexistent": "value"}}', ctx)).toBe(
          false
        );
      });
    });

    describe('When matching query parameters', () => {
      it('Then should match exact values', () => {
        const ctx = {
          params: {},
          query: { search: 'test', limit: '10' },
          headers: {},
          body: {},
        };

        expect(matchWhen('{"query": {"search": "test"}}', ctx)).toBe(true);
        expect(matchWhen('{"query": {"search": "other"}}', ctx)).toBe(false);
        expect(matchWhen('{"query": {"limit": "10"}}', ctx)).toBe(true);
      });
    });

    describe('When matching headers', () => {
      it('Then should match case-insensitively', () => {
        const ctx = {
          params: {},
          query: {},
          headers: {
            'Content-Type': 'application/json',
            authorization: 'Bearer token',
          },
          body: {},
        };

        expect(
          matchWhen('{"headers": {"content-type": "application/json"}}', ctx)
        ).toBe(true);
        expect(
          matchWhen('{"headers": {"Content-Type": "application/json"}}', ctx)
        ).toBe(true);
        expect(
          matchWhen('{"headers": {"CONTENT-TYPE": "application/json"}}', ctx)
        ).toBe(true);
        expect(
          matchWhen('{"headers": {"authorization": "Bearer token"}}', ctx)
        ).toBe(true);
      });

      it('Then should handle missing headers gracefully', () => {
        const ctx = {
          params: {},
          query: {},
          headers: {},
          body: {},
        };

        expect(
          matchWhen('{"headers": {"content-type": "application/json"}}', ctx)
        ).toBe(false);
      });
    });

    describe('When matching body', () => {
      it('Then should match exact values', () => {
        const ctx = {
          params: {},
          query: {},
          headers: {},
          body: { name: 'John', age: 30, active: true },
        };

        expect(matchWhen('{"body": {"name": "John"}}', ctx)).toBe(true);
        expect(matchWhen('{"body": {"age": 30}}', ctx)).toBe(true);
        expect(matchWhen('{"body": {"active": true}}', ctx)).toBe(true);
        expect(matchWhen('{"body": {"name": "Jane"}}', ctx)).toBe(false);
      });
    });

    describe('When using $eq operator', () => {
      it('Then should match equal values', () => {
        const ctx = {
          params: { id: '123' },
          query: { count: '5' },
          headers: {},
          body: { age: 25 },
        };

        expect(matchWhen('{"params": {"id": {"$eq": "123"}}}', ctx)).toBe(true);
        expect(matchWhen('{"params": {"id": {"$eq": "456"}}}', ctx)).toBe(
          false
        );
        expect(matchWhen('{"query": {"count": {"$eq": "5"}}}', ctx)).toBe(true);
        expect(matchWhen('{"body": {"age": {"$eq": 25}}}', ctx)).toBe(true);
      });
    });

    describe('When using $ne operator', () => {
      it('Then should match non-equal values', () => {
        const ctx = {
          params: { id: '123' },
          query: {},
          headers: {},
          body: { status: 'active' },
        };

        expect(matchWhen('{"params": {"id": {"$ne": "456"}}}', ctx)).toBe(true);
        expect(matchWhen('{"params": {"id": {"$ne": "123"}}}', ctx)).toBe(
          false
        );
        expect(
          matchWhen('{"body": {"status": {"$ne": "inactive"}}}', ctx)
        ).toBe(true);
        expect(matchWhen('{"body": {"status": {"$ne": "active"}}}', ctx)).toBe(
          false
        );
      });
    });

    describe('When using $in operator', () => {
      it('Then should match values in array', () => {
        const ctx = {
          params: { type: 'user' },
          query: { role: 'admin' },
          headers: {},
          body: { category: 'premium' },
        };

        expect(
          matchWhen('{"params": {"type": {"$in": ["user", "admin"]}}}', ctx)
        ).toBe(true);
        expect(
          matchWhen('{"params": {"type": {"$in": ["guest", "visitor"]}}}', ctx)
        ).toBe(false);
        expect(
          matchWhen('{"query": {"role": {"$in": ["admin", "moderator"]}}}', ctx)
        ).toBe(true);
        expect(
          matchWhen(
            '{"body": {"category": {"$in": ["basic", "premium"]}}}',
            ctx
          )
        ).toBe(true);
      });

      it('Then should handle invalid $in arrays', () => {
        const ctx = {
          params: { type: 'user' },
          query: {},
          headers: {},
          body: {},
        };

        expect(
          matchWhen('{"params": {"type": {"$in": "not-an-array"}}}', ctx)
        ).toBe(false);
        expect(matchWhen('{"params": {"type": {"$in": null}}}', ctx)).toBe(
          false
        );
      });
    });

    describe('When using $regex operator', () => {
      it('Then should match regex patterns', () => {
        const ctx = {
          params: { email: 'user@example.com' },
          query: { name: 'John Doe' },
          headers: {},
          body: { description: 'This is a test message' },
        };

        expect(
          matchWhen(
            '{"params": {"email": {"$regex": ".*@example\\\\.com"}}}',
            ctx
          )
        ).toBe(true);
        expect(
          matchWhen(
            '{"params": {"email": {"$regex": ".*@gmail\\\\.com"}}}',
            ctx
          )
        ).toBe(false);
        expect(matchWhen('{"query": {"name": {"$regex": "^John"}}}', ctx)).toBe(
          true
        );
        expect(
          matchWhen('{"body": {"description": {"$regex": "test"}}}', ctx)
        ).toBe(true);
      });

      it('Then should handle invalid regex patterns', () => {
        const ctx = {
          params: { text: 'hello' },
          query: {},
          headers: {},
          body: {},
        };

        expect(
          matchWhen('{"params": {"text": {"$regex": "[invalid"}}}', ctx)
        ).toBe(false);
      });

      it('Then should handle non-string values', () => {
        const ctx = {
          params: {},
          query: {},
          headers: {},
          body: { count: 123 },
        };

        expect(
          matchWhen('{"body": {"count": {"$regex": "\\\\d+"}}}', ctx)
        ).toBe(false);
      });
    });

    describe('When using $exists operator', () => {
      it('Then should check field existence', () => {
        const ctx = {
          params: { id: '123' },
          query: { search: 'test' },
          headers: {},
          body: { data: null, missing: undefined },
        };

        expect(matchWhen('{"params": {"id": {"$exists": true}}}', ctx)).toBe(
          true
        );
        expect(
          matchWhen('{"params": {"nonexistent": {"$exists": false}}}', ctx)
        ).toBe(true);
        expect(
          matchWhen('{"params": {"nonexistent": {"$exists": true}}}', ctx)
        ).toBe(false);
        expect(matchWhen('{"query": {"search": {"$exists": true}}}', ctx)).toBe(
          true
        );
        expect(matchWhen('{"body": {"data": {"$exists": true}}}', ctx)).toBe(
          true
        );
        expect(
          matchWhen('{"body": {"missing": {"$exists": false}}}', ctx)
        ).toBe(true);
      });
    });

    describe('When combining multiple operators', () => {
      it('Then should match all conditions', () => {
        const ctx = {
          params: { id: '123' },
          query: { type: 'user', active: 'true' },
          headers: { 'Content-Type': 'application/json' },
          body: { age: 25, name: 'John' },
        };

        const complexRule = JSON.stringify({
          params: { id: { $eq: '123' } },
          query: {
            type: { $in: ['user', 'admin'] },
            active: { $ne: 'false' },
          },
          headers: { 'content-type': { $regex: 'application/.*' } },
          body: {
            age: { $exists: true },
            name: 'John',
          },
        });

        expect(matchWhen(complexRule, ctx)).toBe(true);
      });

      it('Then should fail if any condition fails', () => {
        const ctx = {
          params: { id: '123' },
          query: { type: 'guest' },
          headers: {},
          body: {},
        };

        const complexRule = JSON.stringify({
          params: { id: '123' },
          query: { type: { $in: ['user', 'admin'] } },
        });

        expect(matchWhen(complexRule, ctx)).toBe(false);
      });
    });

    describe('When context has missing domains', () => {
      it('Then should handle undefined/null context gracefully', () => {
        const ctx = {
          params: {},
          query: {},
          headers: {},
          body: undefined,
        };

        expect(matchWhen('{"body": {"field": "value"}}', ctx)).toBe(false);
      });
    });

    describe('When using empty conditions', () => {
      it('Then should always match', () => {
        const ctx = {
          params: { id: '123' },
          query: { search: 'test' },
          headers: { 'Content-Type': 'application/json' },
          body: { data: 'value' },
        };

        expect(matchWhen('{}', ctx)).toBe(true);
        expect(matchWhen('{"params": {}}', ctx)).toBe(true);
        expect(matchWhen('{"query": {}}', ctx)).toBe(true);
        expect(matchWhen('{"headers": {}}', ctx)).toBe(true);
        expect(matchWhen('{"body": {}}', ctx)).toBe(true);
      });
    });

    describe('When dealing with type coercion', () => {
      it('Then should use loose equality comparison', () => {
        const ctx = {
          params: { count: '5' },
          query: { active: 'true' },
          headers: {},
          body: { zero: 0, empty: '' },
        };

        // String numbers should match numbers
        expect(matchWhen('{"params": {"count": 5}}', ctx)).toBe(true);
        expect(matchWhen('{"query": {"active": true}}', ctx)).toBe(false); // 'true' != true
        expect(matchWhen('{"body": {"zero": false}}', ctx)).toBe(true); // 0 == false
        expect(matchWhen('{"body": {"empty": false}}', ctx)).toBe(true); // '' == false
      });
    });

    describe('When headers is undefined or null', () => {
      it('Then should handle undefined headers gracefully', () => {
        const ctx = {
          params: {},
          query: {},
          headers: undefined as any,
          body: {},
        };

        expect(
          matchWhen('{"headers": {"content-type": "application/json"}}', ctx)
        ).toBe(false);
      });

      it('Then should handle null headers gracefully', () => {
        const ctx = {
          params: {},
          query: {},
          headers: null as any,
          body: {},
        };

        expect(
          matchWhen('{"headers": {"authorization": "Bearer token"}}', ctx)
        ).toBe(false);
      });
    });
  });
});
