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
    collection: {
      findMany: jest.fn(),
      create: jest.fn(),
    },
    workspace: {
      findFirst: jest.fn(),
    },
    environment: {
      findFirst: jest.fn(),
    },
    mockRoute: {
      create: jest.fn(),
    },
    mockRule: {
      create: jest.fn(),
    },
  },
}));

jest.mock('@/lib/auth', () => ({
  auth: jest.fn(),
}));

import { prisma } from '@/lib/db';
import { auth } from '@/lib/auth';

const mockPrisma = prisma as any;
const mockAuth = auth as any;

describe('app/api/admin/collections/route.ts', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const createMockRequest = (
    method: string = 'GET',
    url: string = 'http://localhost:3000/api/admin/collections',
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

  const createMockWorkspace = () => ({
    id: 'workspace-1',
    name: 'Test Workspace',
    createdAt: new Date('2023-01-01T00:00:00.000Z'),
    updatedAt: new Date('2023-01-01T00:00:00.000Z'),
  });

  const createMockEnvironment = () => ({
    id: 'env-1',
    name: 'dev',
    workspaceId: 'workspace-1',
    createdAt: new Date('2023-01-01T00:00:00.000Z'),
    updatedAt: new Date('2023-01-01T00:00:00.000Z'),
  });

  const createMockRoute = () => ({
    id: 'route-1',
    environmentId: 'env-1',
    collectionId: 'col-1',
    method: 'GET',
    path: '/hello',
    status: 200,
    delayMs: 0,
    headersJson: '{"content-type":"application/json"}',
    bodyTemplate: '{"message":"ok","time":"{{now}}"}',
    createdAt: new Date('2023-01-01T00:00:00.000Z'),
    updatedAt: new Date('2023-01-01T00:00:00.000Z'),
  });

  const createMockRule = () => ({
    id: 'rule-1',
    routeId: 'route-1',
    name: 'Initial Rule',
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

  const createMockSession = () => ({
    user: {
      id: 'user-1',
      email: 'test@example.com',
      name: 'Test User',
    },
    expires: '2024-01-01T00:00:00.000Z',
  });

  describe('GET /api/admin/collections', () => {
    describe('When user is authenticated', () => {
      it('Then should return collections ordered by updatedAt desc', async () => {
        const mockSession = createMockSession();
        const mockCollections = [
          createMockCollection('col-1', 'Collection 1', 'collection-1'),
          createMockCollection('col-2', 'Collection 2', 'collection-2'),
        ];

        mockAuth.mockResolvedValue(mockSession);
        mockPrisma.collection.findMany.mockResolvedValue(mockCollections);

        const response = await GET();
        const jsonData = await response.json();

        expect(mockAuth).toHaveBeenCalledTimes(1);
        expect(mockPrisma.collection.findMany).toHaveBeenCalledWith({
          orderBy: { updatedAt: 'desc' },
        });
        expect(response.status).toBe(200);
        expect(jsonData).toEqual([
          {
            ...mockCollections[0],
            createdAt: mockCollections[0].createdAt.toISOString(),
            updatedAt: mockCollections[0].updatedAt.toISOString(),
          },
          {
            ...mockCollections[1],
            createdAt: mockCollections[1].createdAt.toISOString(),
            updatedAt: mockCollections[1].updatedAt.toISOString(),
          },
        ]);
      });

      it('Then should return empty array when no collections exist', async () => {
        const mockSession = createMockSession();

        mockAuth.mockResolvedValue(mockSession);
        mockPrisma.collection.findMany.mockResolvedValue([]);

        const response = await GET();
        const jsonData = await response.json();

        expect(response.status).toBe(200);
        expect(jsonData).toEqual([]);
      });
    });

    describe('When user is not authenticated', () => {
      it('Then should return 401 unauthorized error', async () => {
        mockAuth.mockResolvedValue(null);

        const response = await GET();
        const jsonData = await response.json();

        expect(mockAuth).toHaveBeenCalledTimes(1);
        expect(mockPrisma.collection.findMany).not.toHaveBeenCalled();
        expect(response.status).toBe(401);
        expect(jsonData).toEqual({ error: 'unauthorized' });
      });
    });

    describe('When database throws an error', () => {
      it('Then should propagate the error', async () => {
        const mockSession = createMockSession();
        const dbError = new Error('Database connection failed');

        mockAuth.mockResolvedValue(mockSession);
        mockPrisma.collection.findMany.mockRejectedValue(dbError);

        await expect(GET()).rejects.toThrow('Database connection failed');
        expect(mockAuth).toHaveBeenCalledTimes(1);
        expect(mockPrisma.collection.findMany).toHaveBeenCalledWith({
          orderBy: { updatedAt: 'desc' },
        });
      });
    });
  });

  describe('POST /api/admin/collections', () => {
    describe('When user is authenticated and data is valid', () => {
      it('Then should create collection with initial mock route and rule', async () => {
        const mockSession = createMockSession();
        const mockWorkspace = createMockWorkspace();
        const mockEnvironment = createMockEnvironment();
        const mockCollection = createMockCollection();
        const mockRoute = createMockRoute();
        const mockRule = createMockRule();
        const requestBody = {
          name: 'Test Collection',
          slug: 'test-collection',
          imageUrl: 'https://example.com/image.png',
        };
        const request = createMockRequest(
          'POST',
          'http://localhost:3000/api/admin/collections',
          requestBody
        );

        mockAuth.mockResolvedValue(mockSession);
        mockPrisma.workspace.findFirst.mockResolvedValue(mockWorkspace);
        mockPrisma.environment.findFirst.mockResolvedValue(mockEnvironment);
        mockPrisma.collection.create.mockResolvedValue(mockCollection);
        mockPrisma.mockRoute.create.mockResolvedValue(mockRoute);
        mockPrisma.mockRule.create.mockResolvedValue(mockRule);

        const response = await POST(request);
        const jsonData = await response.json();

        expect(mockAuth).toHaveBeenCalledTimes(1);
        expect(mockPrisma.workspace.findFirst).toHaveBeenCalledTimes(1);
        expect(mockPrisma.collection.create).toHaveBeenCalledWith({
          data: {
            name: 'Test Collection',
            slug: 'test-collection',
            imageUrl: 'https://example.com/image.png',
            workspaceId: 'workspace-1',
          },
        });
        expect(mockPrisma.environment.findFirst).toHaveBeenCalledWith({
          where: { name: 'dev', workspaceId: 'workspace-1' },
        });
        expect(mockPrisma.mockRoute.create).toHaveBeenCalledWith({
          data: {
            environmentId: 'env-1',
            collectionId: 'col-1',
            method: 'GET',
            path: '/hello',
            status: 200,
            delayMs: 0,
            headersJson: '{"content-type":"application/json"}',
            bodyTemplate: '{"message":"ok","time":"{{now}}"}',
          },
        });
        expect(mockPrisma.mockRule.create).toHaveBeenCalledWith({
          data: {
            routeId: 'route-1',
            name: 'Initial Rule',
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
          ...mockCollection,
          createdAt: mockCollection.createdAt.toISOString(),
          updatedAt: mockCollection.updatedAt.toISOString(),
        });
      });

      it('Then should create collection without imageUrl when not provided', async () => {
        const mockSession = createMockSession();
        const mockWorkspace = createMockWorkspace();
        const mockEnvironment = createMockEnvironment();
        const mockCollection = createMockCollection();
        const mockRoute = createMockRoute();
        const mockRule = createMockRule();
        const requestBody = {
          name: 'Test Collection',
          slug: 'test-collection',
        };
        const request = createMockRequest(
          'POST',
          'http://localhost:3000/api/admin/collections',
          requestBody
        );

        mockAuth.mockResolvedValue(mockSession);
        mockPrisma.workspace.findFirst.mockResolvedValue(mockWorkspace);
        mockPrisma.environment.findFirst.mockResolvedValue(mockEnvironment);
        mockPrisma.collection.create.mockResolvedValue(mockCollection);
        mockPrisma.mockRoute.create.mockResolvedValue(mockRoute);
        mockPrisma.mockRule.create.mockResolvedValue(mockRule);

        const response = await POST(request);

        expect(mockPrisma.collection.create).toHaveBeenCalledWith({
          data: {
            name: 'Test Collection',
            slug: 'test-collection',
            imageUrl: undefined,
            workspaceId: 'workspace-1',
          },
        });
        expect(response.status).toBe(201);
      });
    });

    describe('When user is not authenticated', () => {
      it('Then should return 401 unauthorized error', async () => {
        const requestBody = {
          name: 'Test Collection',
          slug: 'test-collection',
        };
        const request = createMockRequest(
          'POST',
          'http://localhost:3000/api/admin/collections',
          requestBody
        );

        mockAuth.mockResolvedValue(null);

        const response = await POST(request);
        const jsonData = await response.json();

        expect(mockAuth).toHaveBeenCalledTimes(1);
        expect(mockPrisma.workspace.findFirst).not.toHaveBeenCalled();
        expect(mockPrisma.collection.create).not.toHaveBeenCalled();
        expect(response.status).toBe(401);
        expect(jsonData).toEqual({ error: 'unauthorized' });
      });
    });

    describe('When name is missing', () => {
      it('Then should return 400 bad request error', async () => {
        const mockSession = createMockSession();
        const requestBody = {
          slug: 'test-collection',
        };
        const request = createMockRequest(
          'POST',
          'http://localhost:3000/api/admin/collections',
          requestBody
        );

        mockAuth.mockResolvedValue(mockSession);

        const response = await POST(request);
        const jsonData = await response.json();

        expect(mockAuth).toHaveBeenCalledTimes(1);
        expect(mockPrisma.workspace.findFirst).not.toHaveBeenCalled();
        expect(mockPrisma.collection.create).not.toHaveBeenCalled();
        expect(response.status).toBe(400);
        expect(jsonData).toEqual({ error: 'name_and_slug_required' });
      });
    });

    describe('When slug is missing', () => {
      it('Then should return 400 bad request error', async () => {
        const mockSession = createMockSession();
        const requestBody = {
          name: 'Test Collection',
        };
        const request = createMockRequest(
          'POST',
          'http://localhost:3000/api/admin/collections',
          requestBody
        );

        mockAuth.mockResolvedValue(mockSession);

        const response = await POST(request);
        const jsonData = await response.json();

        expect(mockAuth).toHaveBeenCalledTimes(1);
        expect(mockPrisma.workspace.findFirst).not.toHaveBeenCalled();
        expect(mockPrisma.collection.create).not.toHaveBeenCalled();
        expect(response.status).toBe(400);
        expect(jsonData).toEqual({ error: 'name_and_slug_required' });
      });
    });

    describe('When both name and slug are missing', () => {
      it('Then should return 400 bad request error', async () => {
        const mockSession = createMockSession();
        const requestBody = {
          imageUrl: 'https://example.com/image.png',
        };
        const request = createMockRequest(
          'POST',
          'http://localhost:3000/api/admin/collections',
          requestBody
        );

        mockAuth.mockResolvedValue(mockSession);

        const response = await POST(request);
        const jsonData = await response.json();

        expect(response.status).toBe(400);
        expect(jsonData).toEqual({ error: 'name_and_slug_required' });
      });
    });

    describe('When name is empty string', () => {
      it('Then should return 400 bad request error', async () => {
        const mockSession = createMockSession();
        const requestBody = {
          name: '',
          slug: 'test-collection',
        };
        const request = createMockRequest(
          'POST',
          'http://localhost:3000/api/admin/collections',
          requestBody
        );

        mockAuth.mockResolvedValue(mockSession);

        const response = await POST(request);
        const jsonData = await response.json();

        expect(response.status).toBe(400);
        expect(jsonData).toEqual({ error: 'name_and_slug_required' });
      });
    });

    describe('When slug is empty string', () => {
      it('Then should return 400 bad request error', async () => {
        const mockSession = createMockSession();
        const requestBody = {
          name: 'Test Collection',
          slug: '',
        };
        const request = createMockRequest(
          'POST',
          'http://localhost:3000/api/admin/collections',
          requestBody
        );

        mockAuth.mockResolvedValue(mockSession);

        const response = await POST(request);
        const jsonData = await response.json();

        expect(response.status).toBe(400);
        expect(jsonData).toEqual({ error: 'name_and_slug_required' });
      });
    });

    describe('When database throws an error during collection creation', () => {
      it('Then should propagate the error', async () => {
        const mockSession = createMockSession();
        const mockWorkspace = createMockWorkspace();
        const requestBody = {
          name: 'Test Collection',
          slug: 'test-collection',
        };
        const request = createMockRequest(
          'POST',
          'http://localhost:3000/api/admin/collections',
          requestBody
        );
        const dbError = new Error('Database connection failed');

        mockAuth.mockResolvedValue(mockSession);
        mockPrisma.workspace.findFirst.mockResolvedValue(mockWorkspace);
        mockPrisma.collection.create.mockRejectedValue(dbError);

        await expect(POST(request)).rejects.toThrow(
          'Database connection failed'
        );
        expect(mockAuth).toHaveBeenCalledTimes(1);
        expect(mockPrisma.workspace.findFirst).toHaveBeenCalledTimes(1);
        expect(mockPrisma.collection.create).toHaveBeenCalledTimes(1);
      });
    });

    describe('When workspace is not found', () => {
      it('Then should throw error when accessing workspace id', async () => {
        const mockSession = createMockSession();
        const requestBody = {
          name: 'Test Collection',
          slug: 'test-collection',
        };
        const request = createMockRequest(
          'POST',
          'http://localhost:3000/api/admin/collections',
          requestBody
        );

        mockAuth.mockResolvedValue(mockSession);
        mockPrisma.workspace.findFirst.mockResolvedValue(null);

        await expect(POST(request)).rejects.toThrow();
        expect(mockAuth).toHaveBeenCalledTimes(1);
        expect(mockPrisma.workspace.findFirst).toHaveBeenCalledTimes(1);
      });
    });

    describe('When environment is not found', () => {
      it('Then should throw error when accessing environment id', async () => {
        const mockSession = createMockSession();
        const mockWorkspace = createMockWorkspace();
        const mockCollection = createMockCollection();
        const requestBody = {
          name: 'Test Collection',
          slug: 'test-collection',
        };
        const request = createMockRequest(
          'POST',
          'http://localhost:3000/api/admin/collections',
          requestBody
        );

        mockAuth.mockResolvedValue(mockSession);
        mockPrisma.workspace.findFirst.mockResolvedValue(mockWorkspace);
        mockPrisma.collection.create.mockResolvedValue(mockCollection);
        mockPrisma.environment.findFirst.mockResolvedValue(null);
        // Mock the mockRoute.create to fail when receiving undefined environmentId
        mockPrisma.mockRoute.create.mockRejectedValue(
          new Error('environmentId cannot be null')
        );

        await expect(POST(request)).rejects.toThrow();
        expect(mockPrisma.collection.create).toHaveBeenCalledTimes(1);
        expect(mockPrisma.environment.findFirst).toHaveBeenCalledTimes(1);
      });
    });

    describe('When database throws an error during mock route creation', () => {
      it('Then should propagate the error', async () => {
        const mockSession = createMockSession();
        const mockWorkspace = createMockWorkspace();
        const mockEnvironment = createMockEnvironment();
        const mockCollection = createMockCollection();
        const requestBody = {
          name: 'Test Collection',
          slug: 'test-collection',
        };
        const request = createMockRequest(
          'POST',
          'http://localhost:3000/api/admin/collections',
          requestBody
        );
        const dbError = new Error('Mock route creation failed');

        mockAuth.mockResolvedValue(mockSession);
        mockPrisma.workspace.findFirst.mockResolvedValue(mockWorkspace);
        mockPrisma.environment.findFirst.mockResolvedValue(mockEnvironment);
        mockPrisma.collection.create.mockResolvedValue(mockCollection);
        mockPrisma.mockRoute.create.mockRejectedValue(dbError);

        await expect(POST(request)).rejects.toThrow(
          'Mock route creation failed'
        );
        expect(mockAuth).toHaveBeenCalledTimes(1);
        expect(mockPrisma.collection.create).toHaveBeenCalledTimes(1);
        expect(mockPrisma.mockRoute.create).toHaveBeenCalledTimes(1);
      });
    });
  });
});
