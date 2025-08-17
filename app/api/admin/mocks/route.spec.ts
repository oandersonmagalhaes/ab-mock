import {
  describe,
  it,
  expect,
  jest,
  beforeEach,
  afterEach,
} from '@jest/globals';
import { NextRequest } from 'next/server';
import { GET, POST } from './route';

// Mock dependencies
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
      create: jest.fn(),
    },
    mockRule: {
      create: jest.fn(),
    },
  },
}));

jest.mock('@/lib/events', () => ({
  bus: {
    publish: jest.fn(),
  },
}));

import { prisma } from '@/lib/db';
import { bus } from '@/lib/events';

const mockPrisma = prisma as any;
const mockBus = bus as any;

describe('app/api/admin/mocks/route.ts', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const createMockRequest = (
    method: string = 'GET',
    url: string = 'http://localhost:3000/api/admin/mocks',
    body: any = {}
  ) => {
    const request = {
      method,
      nextUrl: new URL(url),
      headers: new Map(),
      json: jest.fn<() => Promise<any>>().mockResolvedValue(body),
    } as any;

    return request as NextRequest;
  };

  const createMockEnvironment = (id = 'env-1', name = 'dev') => ({
    id,
    name,
    workspaceId: 'workspace-1',
    createdAt: new Date('2023-01-01T00:00:00.000Z'),
    updatedAt: new Date('2023-01-01T00:00:00.000Z'),
  });

  const createMockCollection = (
    id = 'col-1',
    name = 'Test Collection',
    slug = 'test-collection'
  ) => ({
    id,
    name,
    slug,
    imageUrl: null as string | null,
    createdAt: new Date('2023-01-01T00:00:00.000Z'),
    updatedAt: new Date('2023-01-01T00:00:00.000Z'),
    workspaceId: 'workspace-1',
  });

  const createMockRoute = (id = 'route-1') => ({
    id,
    environmentId: 'env-1',
    collectionId: 'col-1',
    method: 'GET',
    path: '/hello',
    status: 200,
    delayMs: 0,
    headersJson: '{"content-type":"application/json"}',
    bodyTemplate: '{"message":"ok","time":"{{now}}"}',
    enabled: true,
    version: 1,
    createdAt: new Date('2023-01-01T00:00:00.000Z'),
    updatedAt: new Date('2023-01-01T00:00:00.000Z'),
  });

  const createMockRule = (id = 'rule-1', routeId = 'route-1') => ({
    id,
    routeId,
    name: 'Regra Inicial',
    order: 0,
    enabled: true,
    whenJson: '{}',
    status: 200,
    delayMs: 0,
    headersJson: '{"content-type":"application/json"}',
    bodyTemplate: '{"message":"ok","time":"{{now}}"}',
    createdAt: new Date('2023-01-01T00:00:00.000Z'),
    updatedAt: new Date('2023-01-01T00:00:00.000Z'),
  });

  describe('GET /api/admin/mocks', () => {
    describe('When env and collection parameters are provided', () => {
      it('Then should return mocks ordered by updatedAt desc', async () => {
        const mockEnvironment = createMockEnvironment();
        const mockCollection = createMockCollection();
        const mockRoutes = [
          createMockRoute('route-1'),
          createMockRoute('route-2'),
        ];
        const request = createMockRequest(
          'GET',
          'http://localhost:3000/api/admin/mocks?env=dev&collection=test-collection'
        );

        mockPrisma.environment.findFirst.mockResolvedValue(mockEnvironment);
        mockPrisma.collection.findUnique.mockResolvedValue(mockCollection);
        mockPrisma.mockRoute.findMany.mockResolvedValue(mockRoutes);

        const response = await GET(request);
        const jsonData = await response.json();

        expect(mockPrisma.environment.findFirst).toHaveBeenCalledWith({
          where: { name: 'dev' },
        });
        expect(mockPrisma.collection.findUnique).toHaveBeenCalledWith({
          where: { slug: 'test-collection' },
        });
        expect(mockPrisma.mockRoute.findMany).toHaveBeenCalledWith({
          where: { environmentId: 'env-1', collectionId: 'col-1' },
          orderBy: { updatedAt: 'desc' },
        });
        expect(response.status).toBe(200);
        expect(jsonData).toEqual([
          {
            ...mockRoutes[0],
            createdAt: mockRoutes[0].createdAt.toISOString(),
            updatedAt: mockRoutes[0].updatedAt.toISOString(),
          },
          {
            ...mockRoutes[1],
            createdAt: mockRoutes[1].createdAt.toISOString(),
            updatedAt: mockRoutes[1].updatedAt.toISOString(),
          },
        ]);
      });

      it('Then should return empty array when no mocks exist', async () => {
        const mockEnvironment = createMockEnvironment();
        const mockCollection = createMockCollection();
        const request = createMockRequest(
          'GET',
          'http://localhost:3000/api/admin/mocks?env=dev&collection=test-collection'
        );

        mockPrisma.environment.findFirst.mockResolvedValue(mockEnvironment);
        mockPrisma.collection.findUnique.mockResolvedValue(mockCollection);
        mockPrisma.mockRoute.findMany.mockResolvedValue([]);

        const response = await GET(request);
        const jsonData = await response.json();

        expect(response.status).toBe(200);
        expect(jsonData).toEqual([]);
      });
    });

    describe('When env parameter is missing', () => {
      it('Then should return 400 error with env_and_collection_required message', async () => {
        const request = createMockRequest(
          'GET',
          'http://localhost:3000/api/admin/mocks?collection=test-collection'
        );

        const response = await GET(request);
        const jsonData = await response.json();

        expect(mockPrisma.environment.findFirst).not.toHaveBeenCalled();
        expect(mockPrisma.collection.findUnique).not.toHaveBeenCalled();
        expect(mockPrisma.mockRoute.findMany).not.toHaveBeenCalled();
        expect(response.status).toBe(400);
        expect(jsonData).toEqual({ error: 'env_and_collection_required' });
      });
    });

    describe('When collection parameter is missing', () => {
      it('Then should return 400 error with env_and_collection_required message', async () => {
        const request = createMockRequest(
          'GET',
          'http://localhost:3000/api/admin/mocks?env=dev'
        );

        const response = await GET(request);
        const jsonData = await response.json();

        expect(mockPrisma.environment.findFirst).not.toHaveBeenCalled();
        expect(mockPrisma.collection.findUnique).not.toHaveBeenCalled();
        expect(mockPrisma.mockRoute.findMany).not.toHaveBeenCalled();
        expect(response.status).toBe(400);
        expect(jsonData).toEqual({ error: 'env_and_collection_required' });
      });
    });

    describe('When both env and collection parameters are missing', () => {
      it('Then should return 400 error with env_and_collection_required message', async () => {
        const request = createMockRequest(
          'GET',
          'http://localhost:3000/api/admin/mocks'
        );

        const response = await GET(request);
        const jsonData = await response.json();

        expect(mockPrisma.environment.findFirst).not.toHaveBeenCalled();
        expect(mockPrisma.collection.findUnique).not.toHaveBeenCalled();
        expect(mockPrisma.mockRoute.findMany).not.toHaveBeenCalled();
        expect(response.status).toBe(400);
        expect(jsonData).toEqual({ error: 'env_and_collection_required' });
      });
    });

    describe('When environment is not found', () => {
      it('Then should return 404 error with env_or_collection_not_found message', async () => {
        const mockCollection = createMockCollection();
        const request = createMockRequest(
          'GET',
          'http://localhost:3000/api/admin/mocks?env=nonexistent&collection=test-collection'
        );

        mockPrisma.environment.findFirst.mockResolvedValue(null);
        mockPrisma.collection.findUnique.mockResolvedValue(mockCollection);

        const response = await GET(request);
        const jsonData = await response.json();

        expect(mockPrisma.environment.findFirst).toHaveBeenCalledWith({
          where: { name: 'nonexistent' },
        });
        expect(mockPrisma.collection.findUnique).toHaveBeenCalledWith({
          where: { slug: 'test-collection' },
        });
        expect(mockPrisma.mockRoute.findMany).not.toHaveBeenCalled();
        expect(response.status).toBe(404);
        expect(jsonData).toEqual({ error: 'env_or_collection_not_found' });
      });
    });

    describe('When collection is not found', () => {
      it('Then should return 404 error with env_or_collection_not_found message', async () => {
        const mockEnvironment = createMockEnvironment();
        const request = createMockRequest(
          'GET',
          'http://localhost:3000/api/admin/mocks?env=dev&collection=nonexistent'
        );

        mockPrisma.environment.findFirst.mockResolvedValue(mockEnvironment);
        mockPrisma.collection.findUnique.mockResolvedValue(null);

        const response = await GET(request);
        const jsonData = await response.json();

        expect(mockPrisma.environment.findFirst).toHaveBeenCalledWith({
          where: { name: 'dev' },
        });
        expect(mockPrisma.collection.findUnique).toHaveBeenCalledWith({
          where: { slug: 'nonexistent' },
        });
        expect(mockPrisma.mockRoute.findMany).not.toHaveBeenCalled();
        expect(response.status).toBe(404);
        expect(jsonData).toEqual({ error: 'env_or_collection_not_found' });
      });
    });

    describe('When both environment and collection are not found', () => {
      it('Then should return 404 error with env_or_collection_not_found message', async () => {
        const request = createMockRequest(
          'GET',
          'http://localhost:3000/api/admin/mocks?env=nonexistent&collection=nonexistent'
        );

        mockPrisma.environment.findFirst.mockResolvedValue(null);
        mockPrisma.collection.findUnique.mockResolvedValue(null);

        const response = await GET(request);
        const jsonData = await response.json();

        expect(mockPrisma.environment.findFirst).toHaveBeenCalledWith({
          where: { name: 'nonexistent' },
        });
        expect(mockPrisma.collection.findUnique).toHaveBeenCalledWith({
          where: { slug: 'nonexistent' },
        });
        expect(mockPrisma.mockRoute.findMany).not.toHaveBeenCalled();
        expect(response.status).toBe(404);
        expect(jsonData).toEqual({ error: 'env_or_collection_not_found' });
      });
    });

    describe('When database throws an error', () => {
      it('Then should propagate the error', async () => {
        const dbError = new Error('Database connection failed');
        const request = createMockRequest(
          'GET',
          'http://localhost:3000/api/admin/mocks?env=dev&collection=test-collection'
        );

        mockPrisma.environment.findFirst.mockRejectedValue(dbError);

        await expect(GET(request)).rejects.toThrow(
          'Database connection failed'
        );
        expect(mockPrisma.environment.findFirst).toHaveBeenCalledWith({
          where: { name: 'dev' },
        });
      });
    });
  });

  describe('POST /api/admin/mocks', () => {
    describe('When data is valid', () => {
      it('Then should create mock route with initial rule and return 201', async () => {
        const mockEnvironment = createMockEnvironment();
        const mockCollection = createMockCollection();
        const mockRoute = createMockRoute();
        const mockRule = createMockRule();
        const requestBody = {
          envName: 'dev',
          collectionSlug: 'test-collection',
          method: 'POST',
          path: '/api/test',
          status: 201,
          delayMs: 100,
          headersJson: '{"content-type":"application/json"}',
          bodyTemplate: '{"success":true}',
          initialRuleName: 'Custom Rule',
        };
        const request = createMockRequest(
          'POST',
          'http://localhost:3000/api/admin/mocks',
          requestBody
        );

        mockPrisma.environment.findFirst.mockResolvedValue(mockEnvironment);
        mockPrisma.collection.findUnique.mockResolvedValue(mockCollection);
        mockPrisma.mockRoute.create.mockResolvedValue(mockRoute);
        mockPrisma.mockRule.create.mockResolvedValue(mockRule);

        const response = await POST(request);
        const jsonData = await response.json();

        expect(mockPrisma.environment.findFirst).toHaveBeenCalledWith({
          where: { name: 'dev' },
        });
        expect(mockPrisma.collection.findUnique).toHaveBeenCalledWith({
          where: { slug: 'test-collection' },
        });
        expect(mockPrisma.mockRoute.create).toHaveBeenCalledWith({
          data: {
            environmentId: 'env-1',
            collectionId: 'col-1',
            method: 'POST',
            path: '/api/test',
            status: 201,
            delayMs: 100,
            headersJson: '{"content-type":"application/json"}',
            bodyTemplate: '{"success":true}',
          },
        });
        expect(mockPrisma.mockRule.create).toHaveBeenCalledWith({
          data: {
            routeId: 'route-1',
            name: 'Custom Rule',
            order: 0,
            enabled: true,
            whenJson: '{}',
            status: 200,
            delayMs: 0,
            headersJson: '{"content-type":"application/json"}',
            bodyTemplate: '{"message":"ok","time":"{{now}}"}',
          },
        });
        expect(mockBus.publish).toHaveBeenCalledWith({
          type: 'mock.created',
          id: 'route-1',
        });
        expect(response.status).toBe(201);
        expect(response.headers.get('ETag')).toBe(`"${mockRoute.version}"`);
        expect(jsonData).toEqual({
          ...mockRoute,
          createdAt: mockRoute.createdAt.toISOString(),
          updatedAt: mockRoute.updatedAt.toISOString(),
        });
      });

      it('Then should create mock route with default values when optional fields are missing', async () => {
        const mockEnvironment = createMockEnvironment();
        const mockCollection = createMockCollection();
        const mockRoute = createMockRoute();
        const mockRule = createMockRule();
        const requestBody = {
          envName: 'dev',
          collectionSlug: 'test-collection',
        };
        const request = createMockRequest(
          'POST',
          'http://localhost:3000/api/admin/mocks',
          requestBody
        );

        mockPrisma.environment.findFirst.mockResolvedValue(mockEnvironment);
        mockPrisma.collection.findUnique.mockResolvedValue(mockCollection);
        mockPrisma.mockRoute.create.mockResolvedValue(mockRoute);
        mockPrisma.mockRule.create.mockResolvedValue(mockRule);

        const response = await POST(request);
        const jsonData = await response.json();

        expect(mockPrisma.mockRoute.create).toHaveBeenCalledWith({
          data: {
            environmentId: 'env-1',
            collectionId: 'col-1',
            method: 'GET',
            path: '/',
            status: 200,
            delayMs: 0,
            headersJson: '{}',
            bodyTemplate: '{}',
          },
        });
        expect(mockPrisma.mockRule.create).toHaveBeenCalledWith({
          data: {
            routeId: 'route-1',
            name: 'Regra Inicial',
            order: 0,
            enabled: true,
            whenJson: '{}',
            status: 200,
            delayMs: 0,
            headersJson: '{"content-type":"application/json"}',
            bodyTemplate: '{"message":"ok","time":"{{now}}"}',
          },
        });
        expect(response.status).toBe(201);
        expect(jsonData).toEqual({
          ...mockRoute,
          createdAt: mockRoute.createdAt.toISOString(),
          updatedAt: mockRoute.updatedAt.toISOString(),
        });
      });

      it('Then should normalize method to uppercase', async () => {
        const mockEnvironment = createMockEnvironment();
        const mockCollection = createMockCollection();
        const mockRoute = createMockRoute();
        const mockRule = createMockRule();
        const requestBody = {
          envName: 'dev',
          collectionSlug: 'test-collection',
          method: 'post',
        };
        const request = createMockRequest(
          'POST',
          'http://localhost:3000/api/admin/mocks',
          requestBody
        );

        mockPrisma.environment.findFirst.mockResolvedValue(mockEnvironment);
        mockPrisma.collection.findUnique.mockResolvedValue(mockCollection);
        mockPrisma.mockRoute.create.mockResolvedValue(mockRoute);
        mockPrisma.mockRule.create.mockResolvedValue(mockRule);

        await POST(request);

        expect(mockPrisma.mockRoute.create).toHaveBeenCalledWith({
          data: expect.objectContaining({
            method: 'POST',
          }),
        });
      });
    });

    describe('When environment is not found', () => {
      it('Then should return 404 error with env_or_collection_not_found message', async () => {
        const mockCollection = createMockCollection();
        const requestBody = {
          envName: 'nonexistent',
          collectionSlug: 'test-collection',
        };
        const request = createMockRequest(
          'POST',
          'http://localhost:3000/api/admin/mocks',
          requestBody
        );

        mockPrisma.environment.findFirst.mockResolvedValue(null);
        mockPrisma.collection.findUnique.mockResolvedValue(mockCollection);

        const response = await POST(request);
        const jsonData = await response.json();

        expect(mockPrisma.environment.findFirst).toHaveBeenCalledWith({
          where: { name: 'nonexistent' },
        });
        expect(mockPrisma.collection.findUnique).toHaveBeenCalledWith({
          where: { slug: 'test-collection' },
        });
        expect(mockPrisma.mockRoute.create).not.toHaveBeenCalled();
        expect(mockPrisma.mockRule.create).not.toHaveBeenCalled();
        expect(mockBus.publish).not.toHaveBeenCalled();
        expect(response.status).toBe(404);
        expect(jsonData).toEqual({ error: 'env_or_collection_not_found' });
      });
    });

    describe('When collection is not found', () => {
      it('Then should return 404 error with env_or_collection_not_found message', async () => {
        const mockEnvironment = createMockEnvironment();
        const requestBody = {
          envName: 'dev',
          collectionSlug: 'nonexistent',
        };
        const request = createMockRequest(
          'POST',
          'http://localhost:3000/api/admin/mocks',
          requestBody
        );

        mockPrisma.environment.findFirst.mockResolvedValue(mockEnvironment);
        mockPrisma.collection.findUnique.mockResolvedValue(null);

        const response = await POST(request);
        const jsonData = await response.json();

        expect(mockPrisma.environment.findFirst).toHaveBeenCalledWith({
          where: { name: 'dev' },
        });
        expect(mockPrisma.collection.findUnique).toHaveBeenCalledWith({
          where: { slug: 'nonexistent' },
        });
        expect(mockPrisma.mockRoute.create).not.toHaveBeenCalled();
        expect(mockPrisma.mockRule.create).not.toHaveBeenCalled();
        expect(mockBus.publish).not.toHaveBeenCalled();
        expect(response.status).toBe(404);
        expect(jsonData).toEqual({ error: 'env_or_collection_not_found' });
      });
    });

    describe('When both environment and collection are not found', () => {
      it('Then should return 404 error with env_or_collection_not_found message', async () => {
        const requestBody = {
          envName: 'nonexistent',
          collectionSlug: 'nonexistent',
        };
        const request = createMockRequest(
          'POST',
          'http://localhost:3000/api/admin/mocks',
          requestBody
        );

        mockPrisma.environment.findFirst.mockResolvedValue(null);
        mockPrisma.collection.findUnique.mockResolvedValue(null);

        const response = await POST(request);
        const jsonData = await response.json();

        expect(mockPrisma.environment.findFirst).toHaveBeenCalledWith({
          where: { name: 'nonexistent' },
        });
        expect(mockPrisma.collection.findUnique).toHaveBeenCalledWith({
          where: { slug: 'nonexistent' },
        });
        expect(mockPrisma.mockRoute.create).not.toHaveBeenCalled();
        expect(mockPrisma.mockRule.create).not.toHaveBeenCalled();
        expect(mockBus.publish).not.toHaveBeenCalled();
        expect(response.status).toBe(404);
        expect(jsonData).toEqual({ error: 'env_or_collection_not_found' });
      });
    });

    describe('When database throws an error during mock creation', () => {
      it('Then should propagate the error', async () => {
        const mockEnvironment = createMockEnvironment();
        const mockCollection = createMockCollection();
        const dbError = new Error('Database connection failed');
        const requestBody = {
          envName: 'dev',
          collectionSlug: 'test-collection',
        };
        const request = createMockRequest(
          'POST',
          'http://localhost:3000/api/admin/mocks',
          requestBody
        );

        mockPrisma.environment.findFirst.mockResolvedValue(mockEnvironment);
        mockPrisma.collection.findUnique.mockResolvedValue(mockCollection);
        mockPrisma.mockRoute.create.mockRejectedValue(dbError);

        await expect(POST(request)).rejects.toThrow(
          'Database connection failed'
        );
        expect(mockPrisma.environment.findFirst).toHaveBeenCalledWith({
          where: { name: 'dev' },
        });
        expect(mockPrisma.collection.findUnique).toHaveBeenCalledWith({
          where: { slug: 'test-collection' },
        });
        expect(mockPrisma.mockRoute.create).toHaveBeenCalled();
      });
    });

    describe('When database throws an error during rule creation', () => {
      it('Then should propagate the error', async () => {
        const mockEnvironment = createMockEnvironment();
        const mockCollection = createMockCollection();
        const mockRoute = createMockRoute();
        const dbError = new Error('Rule creation failed');
        const requestBody = {
          envName: 'dev',
          collectionSlug: 'test-collection',
        };
        const request = createMockRequest(
          'POST',
          'http://localhost:3000/api/admin/mocks',
          requestBody
        );

        mockPrisma.environment.findFirst.mockResolvedValue(mockEnvironment);
        mockPrisma.collection.findUnique.mockResolvedValue(mockCollection);
        mockPrisma.mockRoute.create.mockResolvedValue(mockRoute);
        mockPrisma.mockRule.create.mockRejectedValue(dbError);

        await expect(POST(request)).rejects.toThrow('Rule creation failed');
        expect(mockPrisma.mockRoute.create).toHaveBeenCalled();
        expect(mockPrisma.mockRule.create).toHaveBeenCalled();
      });
    });
  });
});
