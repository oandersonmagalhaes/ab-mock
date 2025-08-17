import {
  describe,
  it,
  expect,
  jest,
  beforeEach,
  afterEach,
} from '@jest/globals';
import { NextRequest } from 'next/server';
import { GET } from './route';

jest.mock('@/lib/db', () => ({
  prisma: {
    collection: {
      findUnique: jest.fn(),
    },
  },
}));

import { prisma } from '@/lib/db';
const mockPrisma = prisma as any;

describe('app/api/admin/collections/[slug]/route.ts', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const createMockRequest = (
    method: string = 'GET',
    url: string = 'http://localhost:3000/api/admin/collections/test-collection'
  ) => {
    const request = {
      method,
      nextUrl: new URL(url),
      headers: new Map(),
    } as any;

    return request as NextRequest;
  };

  const createMockCollection = (slug = 'test-collection') => ({
    id: 'col-1',
    name: 'Test Collection',
    slug,
    imageUrl: null as string | null,
    createdAt: new Date('2023-01-01T00:00:00.000Z'),
    updatedAt: new Date('2023-01-01T00:00:00.000Z'),
    workspaceId: 'workspace-1',
  });

  describe('GET /api/admin/collections/[slug]', () => {
    describe('When collection exists', () => {
      it('Then should return the collection with 200 status', async () => {
        const mockCollection = createMockCollection('existing-collection');
        const request = createMockRequest('GET');
        const params = { params: { slug: 'existing-collection' } };

        mockPrisma.collection.findUnique.mockResolvedValue(mockCollection);

        const response = await GET(request, params);
        const jsonData = await response.json();

        expect(mockPrisma.collection.findUnique).toHaveBeenCalledWith({
          where: { slug: 'existing-collection' },
        });
        expect(response.status).toBe(200);
        expect(jsonData).toEqual({
          ...mockCollection,
          createdAt: mockCollection.createdAt.toISOString(),
          updatedAt: mockCollection.updatedAt.toISOString(),
        });
      });

      it('Then should call prisma with correct slug parameter', async () => {
        const mockCollection = createMockCollection('my-special-collection');
        const request = createMockRequest('GET');
        const params = { params: { slug: 'my-special-collection' } };

        mockPrisma.collection.findUnique.mockResolvedValue(mockCollection);

        await GET(request, params);

        expect(mockPrisma.collection.findUnique).toHaveBeenCalledWith({
          where: { slug: 'my-special-collection' },
        });
        expect(mockPrisma.collection.findUnique).toHaveBeenCalledTimes(1);
      });
    });

    describe('When collection does not exist', () => {
      it('Then should return 404 error with not_found message', async () => {
        const request = createMockRequest('GET');
        const params = { params: { slug: 'non-existent-collection' } };

        mockPrisma.collection.findUnique.mockResolvedValue(null);

        const response = await GET(request, params);
        const jsonData = await response.json();

        expect(mockPrisma.collection.findUnique).toHaveBeenCalledWith({
          where: { slug: 'non-existent-collection' },
        });
        expect(response.status).toBe(404);
        expect(jsonData).toEqual({ error: 'not_found' });
      });
    });

    describe('When database throws an error', () => {
      it('Then should propagate the error', async () => {
        const request = createMockRequest('GET');
        const params = { params: { slug: 'test-collection' } };
        const dbError = new Error('Database connection failed');

        mockPrisma.collection.findUnique.mockRejectedValue(dbError);

        await expect(GET(request, params)).rejects.toThrow(
          'Database connection failed'
        );
        expect(mockPrisma.collection.findUnique).toHaveBeenCalledWith({
          where: { slug: 'test-collection' },
        });
      });
    });

    describe('When slug parameter is missing', () => {
      it('Then should call prisma with undefined slug', async () => {
        const request = createMockRequest('GET');
        const params = { params: { slug: undefined as any } };

        mockPrisma.collection.findUnique.mockResolvedValue(null);

        const response = await GET(request, params);

        expect(mockPrisma.collection.findUnique).toHaveBeenCalledWith({
          where: { slug: undefined },
        });
        expect(response.status).toBe(404);
      });
    });

    describe('When slug contains special characters', () => {
      it('Then should handle URL-encoded characters correctly', async () => {
        const specialSlug = 'collection-with-@-symbol';
        const mockCollection = createMockCollection(specialSlug);
        const request = createMockRequest('GET');
        const params = { params: { slug: specialSlug } };

        mockPrisma.collection.findUnique.mockResolvedValue(mockCollection);

        const response = await GET(request, params);
        const jsonData = await response.json();

        expect(mockPrisma.collection.findUnique).toHaveBeenCalledWith({
          where: { slug: specialSlug },
        });
        expect(response.status).toBe(200);
        expect(jsonData.slug).toBe(specialSlug);
        expect(jsonData.id).toBe(mockCollection.id);
        expect(jsonData.name).toBe(mockCollection.name);
      });
    });

    describe('When collection has null imageUrl', () => {
      it('Then should return collection with null imageUrl', async () => {
        const mockCollection = createMockCollection('test-collection');
        mockCollection.imageUrl = null;
        const request = createMockRequest('GET');
        const params = { params: { slug: 'test-collection' } };

        mockPrisma.collection.findUnique.mockResolvedValue(mockCollection);

        const response = await GET(request, params);
        const jsonData = await response.json();

        expect(jsonData.imageUrl).toBeNull();
        expect(jsonData.id).toBe(mockCollection.id);
        expect(response.status).toBe(200);
      });
    });

    describe('When collection has valid imageUrl', () => {
      it('Then should return collection with imageUrl', async () => {
        const mockCollection = createMockCollection('test-collection');
        mockCollection.imageUrl = 'https://example.com/image.png';
        const request = createMockRequest('GET');
        const params = { params: { slug: 'test-collection' } };

        mockPrisma.collection.findUnique.mockResolvedValue(mockCollection);

        const response = await GET(request, params);
        const jsonData = await response.json();

        expect(jsonData.imageUrl).toBe('https://example.com/image.png');
        expect(jsonData.id).toBe(mockCollection.id);
        expect(response.status).toBe(200);
      });
    });
  });
});
