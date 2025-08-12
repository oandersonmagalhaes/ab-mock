import {
  describe,
  it,
  expect,
  jest,
  beforeEach,
  afterEach,
} from '@jest/globals';
import { NextRequest } from 'next/server';
import {
  GET,
  POST,
  PUT,
  PATCH,
  DELETE,
  OPTIONS,
  HEAD,
  TRACE,
  CONNECT,
} from './route';

// Mock das dependências
jest.mock('@/lib/db', () => ({
  prisma: {
    environment: {
      findFirst: jest.fn(),
    },
    collection: {
      findUnique: jest.fn(),
    },
    mockRoute: {
      findMany: jest.fn(),
    },
    mockRule: {
      findMany: jest.fn(),
    },
  },
}));

jest.mock('@/lib/matcher', () => ({
  matchPath: jest.fn(),
}));

jest.mock('@/lib/template', () => ({
  renderTemplate: jest.fn(),
}));

jest.mock('@/lib/conditions', () => ({
  matchWhen: jest.fn(),
}));

import { prisma } from '@/lib/db';
import { matchPath } from '@/lib/matcher';
import { renderTemplate } from '@/lib/template';
import { matchWhen } from '@/lib/conditions';

// Helpers para criar mocks
const mockPrisma = prisma as any;
const mockMatchPath = matchPath as jest.MockedFunction<typeof matchPath>;
const mockRenderTemplate = renderTemplate as jest.MockedFunction<
  typeof renderTemplate
>;
const mockMatchWhen = matchWhen as jest.MockedFunction<typeof matchWhen>;

describe('app/mock/[...slug]/route.ts', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const createMockRequest = (
    method: string,
    url: string,
    headers: Record<string, string> = {},
    body?: any
  ) => {
    const request = {
      method,
      nextUrl: new URL(url),
      headers: new Map(Object.entries(headers)),
      // @ts-ignore mock
      json: jest.fn().mockResolvedValue(body),
      // @ts-ignore mock
      formData: jest.fn().mockResolvedValue(new FormData()),
      // @ts-ignore mock
      text: jest.fn().mockResolvedValue(body || ''),
    } as any;

    return request as NextRequest;
  };

  const mockParams = { params: { slug: ['collection1', 'users', '123'] } };

  // Helper functions to create proper mock data
  const createMockEnvironment = (id = 'env-1', name = 'dev') => ({
    id,
    name,
    createdAt: new Date(),
    updatedAt: new Date(),
    workspaceId: 'workspace-1',
  });

  const createMockCollection = (id = 'col-1', slug = 'collection1') => ({
    id,
    name: slug,
    createdAt: new Date(),
    updatedAt: new Date(),
    workspaceId: 'workspace-1',
    slug,
    imageUrl: null,
  });

  const createMockRoute = (overrides = {}) => ({
    id: 'route-1',
    path: '/users/:id',
    method: 'GET',
    status: 200,
    headersJson: '{"content-type": "application/json"}',
    bodyTemplate: '{"id": "{{params.id}}", "name": "John Doe"}',
    delayMs: 0,
    enabled: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    environmentId: 'env-1',
    collectionId: 'col-1',
    version: 1,
    ...overrides,
  });

  const createMockRule = (overrides = {}) => ({
    id: 'rule-1',
    name: 'Special Rule',
    routeId: 'route-1',
    order: 1,
    whenJson: '{"params": {"id": "123"}}',
    status: 201,
    headersJson: '{"content-type": "application/json", "x-custom": "value"}',
    bodyTemplate: '{"id": "{{params.id}}", "name": "Special User"}',
    delayMs: 50,
    enabled: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  });

  describe('When environment parameter is provided', () => {
    it('Then should use env from query parameter', async () => {
      const request = createMockRequest(
        'GET',
        'http://localhost:3000/mock/collection1/users/123?env=staging'
      );

      mockPrisma.environment.findFirst.mockResolvedValue(
        createMockEnvironment('env-1', 'staging')
      );
      mockPrisma.collection.findUnique.mockResolvedValue(
        createMockCollection()
      );
      mockPrisma.mockRoute.findMany.mockResolvedValue([]);

      await GET(request, mockParams);

      expect(mockPrisma.environment.findFirst).toHaveBeenCalledWith({
        where: { name: 'staging' },
        select: { id: true },
      });
    });

    it('Then should use env from x-mock-env header when query param is missing', async () => {
      const request = createMockRequest(
        'GET',
        'http://localhost:3000/mock/collection1/users/123',
        { 'x-mock-env': 'production' }
      );

      mockPrisma.environment.findFirst.mockResolvedValue(
        createMockEnvironment('env-1', 'production')
      );
      mockPrisma.collection.findUnique.mockResolvedValue(
        createMockCollection()
      );
      mockPrisma.mockRoute.findMany.mockResolvedValue([]);

      await GET(request, mockParams);

      expect(mockPrisma.environment.findFirst).toHaveBeenCalledWith({
        where: { name: 'production' },
        select: { id: true },
      });
    });

    it("Then should default to 'dev' when no env is specified", async () => {
      const request = createMockRequest(
        'GET',
        'http://localhost:3000/mock/collection1/users/123'
      );

      mockPrisma.environment.findFirst.mockResolvedValue(
        createMockEnvironment()
      );
      mockPrisma.collection.findUnique.mockResolvedValue(
        createMockCollection()
      );
      mockPrisma.mockRoute.findMany.mockResolvedValue([]);

      await GET(request, mockParams);

      expect(mockPrisma.environment.findFirst).toHaveBeenCalledWith({
        where: { name: 'dev' },
        select: { id: true },
      });
    });
  });

  describe('When environment is not found', () => {
    it('Then should return 404 error', async () => {
      const request = createMockRequest(
        'GET',
        'http://localhost:3000/mock/collection1/users/123'
      );

      mockPrisma.environment.findFirst.mockResolvedValue(null);

      const response = await GET(request, mockParams);
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data).toEqual({ error: 'env not found' });
    });
  });

  describe('When no collection slug is provided', () => {
    it('Then should return 400 error', async () => {
      const request = createMockRequest('GET', 'http://localhost:3000/mock');
      const emptyParams = { params: { slug: [] } };

      // Mock environment to ensure it's found so we get to the collection check
      mockPrisma.environment.findFirst.mockResolvedValue(
        createMockEnvironment()
      );

      const response = await GET(request, emptyParams);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data).toEqual({ error: 'collection_required' });
    });
  });

  describe('When collection is not found', () => {
    it('Then should return 404 error', async () => {
      const request = createMockRequest(
        'GET',
        'http://localhost:3000/mock/nonexistent/users/123'
      );

      mockPrisma.environment.findFirst.mockResolvedValue(
        createMockEnvironment()
      );
      mockPrisma.collection.findUnique.mockResolvedValue(null);

      const response = await GET(request, mockParams);
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data).toEqual({ error: 'env_or_collection_not_found' });
    });
  });

  describe('When no matching route is found', () => {
    it('Then should return 404 error', async () => {
      const request = createMockRequest(
        'GET',
        'http://localhost:3000/mock/collection1/users/123'
      );

      mockPrisma.environment.findFirst.mockResolvedValue(
        createMockEnvironment()
      );
      mockPrisma.collection.findUnique.mockResolvedValue(
        createMockCollection()
      );
      mockPrisma.mockRoute.findMany.mockResolvedValue([]);

      const response = await GET(request, mockParams);
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data).toEqual({ error: 'No matching route found' });
    });
  });

  describe('When matching route is found', () => {
    it('Then should return mock response with route headers', async () => {
      const request = createMockRequest(
        'GET',
        'http://localhost:3000/mock/collection1/users/123'
      );
      const mockRoute = createMockRoute();

      mockPrisma.environment.findFirst.mockResolvedValue(
        createMockEnvironment()
      );
      mockPrisma.collection.findUnique.mockResolvedValue(
        createMockCollection()
      );
      mockPrisma.mockRoute.findMany.mockResolvedValue([mockRoute]);
      mockPrisma.mockRule.findMany.mockResolvedValue([]);

      mockMatchPath.mockReturnValue({ ok: true, params: { id: '123' } });
      mockRenderTemplate.mockReturnValue('{"id": "123", "name": "John Doe"}');

      const response = await GET(request, mockParams);
      const body = await response.text();

      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toBe('application/json');
      expect(response.headers.get('X-Mock-Route-Id')).toBe('route-1');
      expect(body).toBe('{"id": "123", "name": "John Doe"}');
    });

    it('Then should apply delay when specified', async () => {
      const routeWithDelay = createMockRoute({ delayMs: 100 });
      const request = createMockRequest(
        'GET',
        'http://localhost:3000/mock/collection1/users/123'
      );

      mockPrisma.environment.findFirst.mockResolvedValue(
        createMockEnvironment()
      );
      mockPrisma.collection.findUnique.mockResolvedValue(
        createMockCollection()
      );
      mockPrisma.mockRoute.findMany.mockResolvedValue([routeWithDelay]);
      mockPrisma.mockRule.findMany.mockResolvedValue([]);

      mockMatchPath.mockReturnValue({ ok: true, params: { id: '123' } });
      mockRenderTemplate.mockReturnValue('{"id": "123", "name": "John Doe"}');

      const startTime = Date.now();
      await GET(request, mockParams);
      const endTime = Date.now();

      expect(endTime - startTime).toBeGreaterThanOrEqual(100);
    });
  });

  describe('When matching rule is found', () => {
    it('Then should return rule response instead of route response', async () => {
      const request = createMockRequest(
        'GET',
        'http://localhost:3000/mock/collection1/users/123'
      );
      const mockRoute = createMockRoute();
      const mockRule = createMockRule();

      mockPrisma.environment.findFirst.mockResolvedValue(
        createMockEnvironment()
      );
      mockPrisma.collection.findUnique.mockResolvedValue(
        createMockCollection()
      );
      mockPrisma.mockRoute.findMany.mockResolvedValue([mockRoute]);
      mockPrisma.mockRule.findMany.mockResolvedValue([mockRule]);

      mockMatchPath.mockReturnValue({ ok: true, params: { id: '123' } });
      mockMatchWhen.mockReturnValue(true);
      mockRenderTemplate.mockReturnValue(
        '{"id": "123", "name": "Special User"}'
      );

      const response = await GET(request, mockParams);
      const body = await response.text();

      expect(response.status).toBe(201);
      expect(response.headers.get('x-custom')).toBe('value');
      expect(response.headers.get('X-Mock-Route-Id')).toBe('route-1');
      expect(response.headers.get('X-Mock-Rule-Id')).toBe('rule-1');
      expect(body).toBe('{"id": "123", "name": "Special User"}');
    });

    it('Then should apply rule delay when specified', async () => {
      const request = createMockRequest(
        'GET',
        'http://localhost:3000/mock/collection1/users/123'
      );
      const mockRoute = createMockRoute();
      const mockRule = createMockRule();

      mockPrisma.environment.findFirst.mockResolvedValue(
        createMockEnvironment()
      );
      mockPrisma.collection.findUnique.mockResolvedValue(
        createMockCollection()
      );
      mockPrisma.mockRoute.findMany.mockResolvedValue([mockRoute]);
      mockPrisma.mockRule.findMany.mockResolvedValue([mockRule]);

      mockMatchPath.mockReturnValue({ ok: true, params: { id: '123' } });
      mockMatchWhen.mockReturnValue(true);
      mockRenderTemplate.mockReturnValue(
        '{"id": "123", "name": "Special User"}'
      );

      const startTime = Date.now();
      await GET(request, mockParams);
      const endTime = Date.now();

      expect(endTime - startTime).toBeGreaterThanOrEqual(50);
    });

    it("Then should fall back to route when rule condition doesn't match", async () => {
      const request = createMockRequest(
        'GET',
        'http://localhost:3000/mock/collection1/users/456'
      );
      const mockRoute = createMockRoute();
      const mockRule = createMockRule();

      mockPrisma.environment.findFirst.mockResolvedValue(
        createMockEnvironment()
      );
      mockPrisma.collection.findUnique.mockResolvedValue(
        createMockCollection()
      );
      mockPrisma.mockRoute.findMany.mockResolvedValue([mockRoute]);
      mockPrisma.mockRule.findMany.mockResolvedValue([mockRule]);

      mockMatchPath.mockReturnValue({ ok: true, params: { id: '456' } });
      mockMatchWhen.mockReturnValue(false); // Rule doesn't match
      mockRenderTemplate.mockReturnValue(
        '{"id": "456", "name": "Default User"}'
      );

      const response = await GET(request, mockParams);
      const body = await response.text();

      expect(response.status).toBe(200); // Route status, not rule status
      expect(response.headers.get('X-Mock-Route-Id')).toBe('route-1');
      expect(response.headers.has('X-Mock-Rule-Id')).toBe(false);
      expect(body).toBe('{"id": "456", "name": "Default User"}');
    });
  });

  describe('When handling different HTTP methods', () => {
    it('Then should handle POST requests', async () => {
      const request = createMockRequest(
        'POST',
        'http://localhost:3000/mock/collection1/users/123'
      );
      const mockRoute = createMockRoute({ method: 'POST', status: 201 });

      mockPrisma.environment.findFirst.mockResolvedValue(
        createMockEnvironment()
      );
      mockPrisma.collection.findUnique.mockResolvedValue(
        createMockCollection()
      );
      mockPrisma.mockRoute.findMany.mockResolvedValue([mockRoute]);
      mockPrisma.mockRule.findMany.mockResolvedValue([]);

      mockMatchPath.mockReturnValue({ ok: true, params: { id: '123' } });
      mockRenderTemplate.mockReturnValue('{"created": true}');

      const response = await POST(request, mockParams);

      expect(response.status).toBe(201);
      expect(mockPrisma.mockRoute.findMany).toHaveBeenCalledWith({
        where: {
          environmentId: 'env-1',
          collectionId: 'col-1',
          method: 'POST',
          enabled: true,
        },
        orderBy: [{ path: 'desc' }, { updatedAt: 'desc' }],
      });
    });

    it.each([
      ['PUT', PUT],
      ['PATCH', PATCH],
      ['DELETE', DELETE],
      ['OPTIONS', OPTIONS],
      ['HEAD', HEAD],
      ['TRACE', TRACE],
      ['CONNECT', CONNECT],
    ])('Then should handle %s requests', async (method, handler) => {
      const routeForMethod = createMockRoute({ method, status: 201 });
      const request = createMockRequest(
        method,
        'http://localhost:3000/mock/collection1/users/123'
      );

      mockPrisma.environment.findFirst.mockResolvedValue(
        createMockEnvironment()
      );
      mockPrisma.collection.findUnique.mockResolvedValue(
        createMockCollection()
      );
      mockPrisma.mockRoute.findMany.mockResolvedValue([routeForMethod]);
      mockPrisma.mockRule.findMany.mockResolvedValue([]);

      mockMatchPath.mockReturnValue({ ok: true, params: { id: '123' } });
      mockRenderTemplate.mockReturnValue('{"created": true}');

      const response = await handler(request, mockParams);

      expect(response.status).toBe(201);
      expect(mockPrisma.mockRoute.findMany).toHaveBeenCalledWith({
        where: {
          environmentId: 'env-1',
          collectionId: 'col-1',
          method,
          enabled: true,
        },
        orderBy: [{ path: 'desc' }, { updatedAt: 'desc' }],
      });
    });
  });

  describe('When processing request body', () => {
    it('Then should parse JSON body', async () => {
      const jsonBody = { name: 'John' };
      const request = createMockRequest(
        'POST',
        'http://localhost:3000/mock/collection1/users',
        { 'content-type': 'application/json' },
        jsonBody
      );
      const mockRoute = createMockRoute({
        path: '/users',
        method: 'POST',
        bodyTemplate: '{"received": "{{body.name}}"}',
      });

      mockPrisma.environment.findFirst.mockResolvedValue(
        createMockEnvironment()
      );
      mockPrisma.collection.findUnique.mockResolvedValue(
        createMockCollection()
      );
      mockPrisma.mockRoute.findMany.mockResolvedValue([mockRoute]);
      mockPrisma.mockRule.findMany.mockResolvedValue([]);

      mockMatchPath.mockReturnValue({ ok: true, params: {} });
      mockRenderTemplate.mockReturnValue('{"received": "John"}');

      await POST(request, { params: { slug: ['collection1', 'users'] } });

      expect(mockRenderTemplate).toHaveBeenCalledWith(
        '{"received": "{{body.name}}"}',
        expect.objectContaining({
          body: jsonBody,
          headers: expect.any(Object),
          params: {},
          query: {},
        })
      );
    });

    it('Then should parse form data body', async () => {
      const request = createMockRequest(
        'POST',
        'http://localhost:3000/mock/collection1/users',
        { 'content-type': 'application/x-www-form-urlencoded' }
      );

      const mockRoute = createMockRoute({
        path: '/users',
        method: 'POST',
        bodyTemplate: '{"received": "{{body.name}}"}',
      });

      mockPrisma.environment.findFirst.mockResolvedValue(
        createMockEnvironment()
      );
      mockPrisma.collection.findUnique.mockResolvedValue(
        createMockCollection()
      );
      mockPrisma.mockRoute.findMany.mockResolvedValue([mockRoute]);
      mockPrisma.mockRule.findMany.mockResolvedValue([]);

      mockMatchPath.mockReturnValue({ ok: true, params: {} });
      mockRenderTemplate.mockReturnValue('{"received": "John"}');

      await POST(request, { params: { slug: ['collection1', 'users'] } });

      // Verifica se a função de renderização foi chamada
      expect(mockRenderTemplate).toHaveBeenCalledWith(
        '{"received": "{{body.name}}"}',
        expect.objectContaining({
          params: {},
          query: {},
          headers: expect.any(Object),
        })
      );
    });

    it('Then should handle text body as fallback', async () => {
      const textBody = 'plain text content';
      const request = createMockRequest(
        'POST',
        'http://localhost:3000/mock/collection1/users',
        { 'content-type': 'text/plain' },
        textBody
      );
      const mockRoute = createMockRoute({
        path: '/users',
        method: 'POST',
        bodyTemplate: '{"received": "{{body}}"}',
      });

      mockPrisma.environment.findFirst.mockResolvedValue(
        createMockEnvironment()
      );
      mockPrisma.collection.findUnique.mockResolvedValue(
        createMockCollection()
      );
      mockPrisma.mockRoute.findMany.mockResolvedValue([mockRoute]);
      mockPrisma.mockRule.findMany.mockResolvedValue([]);

      mockMatchPath.mockReturnValue({ ok: true, params: {} });
      mockRenderTemplate.mockReturnValue('{"received": "plain text content"}');

      await POST(request, { params: { slug: ['collection1', 'users'] } });

      expect(mockRenderTemplate).toHaveBeenCalledWith(
        '{"received": "{{body}}"}',
        expect.objectContaining({
          body: textBody,
        })
      );
    });
  });

  describe('When template rendering fails', () => {
    it('Then should handle JSON parsing errors gracefully', async () => {
      const mockRoute = createMockRoute({
        headersJson: '{invalid json}', // Invalid JSON
      });

      const request = createMockRequest(
        'GET',
        'http://localhost:3000/mock/collection1/users/123'
      );

      mockPrisma.environment.findFirst.mockResolvedValue(
        createMockEnvironment()
      );
      mockPrisma.collection.findUnique.mockResolvedValue(
        createMockCollection()
      );
      mockPrisma.mockRoute.findMany.mockResolvedValue([mockRoute]);
      mockPrisma.mockRule.findMany.mockResolvedValue([]);

      mockMatchPath.mockReturnValue({ ok: true, params: { id: '123' } });
      mockRenderTemplate.mockReturnValue('{"id": "123"}');

      const response = await GET(request, mockParams);

      expect(response.status).toBe(200);
      // Should use empty object as fallback for invalid JSON headers
      expect(Object.fromEntries(response.headers.entries())).not.toHaveProperty(
        'invalid'
      );
    });
  });

  describe('When multiple routes match', () => {
    it('Then should use the first matching route based on order', async () => {
      const route1 = createMockRoute({
        id: 'route-1',
        path: '/users/*',
        bodyTemplate: '{"source": "route1"}',
      });

      const route2 = createMockRoute({
        id: 'route-2',
        path: '/users/:id',
        status: 201,
        bodyTemplate: '{"source": "route2"}',
      });

      const request = createMockRequest(
        'GET',
        'http://localhost:3000/mock/collection1/users/123'
      );

      mockPrisma.environment.findFirst.mockResolvedValue(
        createMockEnvironment()
      );
      mockPrisma.collection.findUnique.mockResolvedValue(
        createMockCollection()
      );
      mockPrisma.mockRoute.findMany.mockResolvedValue([route1, route2]);
      mockPrisma.mockRule.findMany.mockResolvedValue([]);

      // First route matches
      mockMatchPath
        .mockReturnValueOnce({ ok: true, params: {} })
        .mockReturnValueOnce({ ok: true, params: { id: '123' } });

      mockRenderTemplate.mockReturnValue('{"source": "route1"}');

      const response = await GET(request, mockParams);
      const body = await response.text();

      expect(response.status).toBe(200);
      expect(response.headers.get('X-Mock-Route-Id')).toBe('route-1');
      expect(body).toBe('{"source": "route1"}');
    });
  });
});
