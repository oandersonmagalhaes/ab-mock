import {
  describe,
  it,
  expect,
  jest,
  beforeEach,
  afterEach,
} from '@jest/globals';
import { NextRequest } from 'next/server';
import { GET, PATCH, DELETE } from './route';

// Mock dependencies
jest.mock('@/lib/db', () => ({
  prisma: {
    mockRoute: {
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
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

describe('app/api/admin/mocks/[id]/route.ts', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const createMockRequest = (
    method: string = 'GET',
    url: string = 'http://localhost:3000/api/admin/mocks/mock-id',
    body: any = {},
    headers: Record<string, string> = {}
  ) => {
    const request = {
      method,
      nextUrl: new URL(url),
      headers: new Map(Object.entries(headers)),
      json: jest.fn<() => Promise<any>>().mockResolvedValue(body),
    } as any;

    request.headers.get = jest.fn((key: string) => headers[key] || null);

    return request as NextRequest;
  };

  const createMockRoute = (id = 'mock-id', version = 1) => ({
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
    version,
    createdAt: new Date('2023-01-01T00:00:00.000Z'),
    updatedAt: new Date('2023-01-01T00:00:00.000Z'),
    rules: [
      {
        id: 'rule-1',
        routeId: id,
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
      },
    ],
  });

  const createMockParams = (id = 'mock-id') => ({
    params: Promise.resolve({ id }),
  });

  describe('GET /api/admin/mocks/[id]', () => {
    describe('When mock exists', () => {
      it('Then should return mock with rules and ETag header', async () => {
        const mockRoute = createMockRoute();
        const request = createMockRequest();
        const params = createMockParams();

        mockPrisma.mockRoute.findUnique.mockResolvedValue(mockRoute);

        const response = await GET(request, params);
        const jsonData = await response.json();

        expect(mockPrisma.mockRoute.findUnique).toHaveBeenCalledWith({
          where: { id: 'mock-id' },
          include: { rules: { orderBy: { order: 'asc' } } },
        });
        expect(response.status).toBe(200);
        expect(response.headers.get('ETag')).toBe('"1"');
        expect(jsonData).toEqual({
          ...mockRoute,
          createdAt: mockRoute.createdAt.toISOString(),
          updatedAt: mockRoute.updatedAt.toISOString(),
          rules: mockRoute.rules.map(rule => ({
            ...rule,
            createdAt: rule.createdAt.toISOString(),
            updatedAt: rule.updatedAt.toISOString(),
          })),
        });
      });
    });

    describe('When mock does not exist', () => {
      it('Then should return 404 not found error', async () => {
        const request = createMockRequest();
        const params = createMockParams();

        mockPrisma.mockRoute.findUnique.mockResolvedValue(null);

        const response = await GET(request, params);
        const jsonData = await response.json();

        expect(mockPrisma.mockRoute.findUnique).toHaveBeenCalledWith({
          where: { id: 'mock-id' },
          include: { rules: { orderBy: { order: 'asc' } } },
        });
        expect(response.status).toBe(404);
        expect(jsonData).toEqual({ error: 'not found' });
      });
    });
  });

  describe('PATCH /api/admin/mocks/[id]', () => {
    const updateData = {
      method: 'POST',
      path: '/updated',
      status: 201,
      delayMs: 100,
      headersJson: '{"custom":"header"}',
      bodyTemplate: '{"updated":"true"}',
      enabled: false,
    };

    describe('When mock exists and no version conflict', () => {
      it('Then should update mock and publish event', async () => {
        const currentMock = createMockRoute('mock-id', 1);
        const updatedMock = { ...currentMock, ...updateData, version: 2 };
        const request = createMockRequest(
          'PATCH',
          'http://localhost:3000/api/admin/mocks/mock-id',
          updateData
        );
        const params = createMockParams();

        mockPrisma.mockRoute.findUnique.mockResolvedValue(currentMock);
        mockPrisma.mockRoute.update.mockResolvedValue(updatedMock);

        const response = await PATCH(request, params);
        const jsonData = await response.json();

        expect(mockPrisma.mockRoute.findUnique).toHaveBeenCalledWith({
          where: { id: 'mock-id' },
        });
        expect(mockPrisma.mockRoute.update).toHaveBeenCalledWith({
          where: { id: 'mock-id' },
          data: {
            method: 'POST',
            path: '/updated',
            status: 201,
            delayMs: 100,
            headersJson: '{"custom":"header"}',
            bodyTemplate: '{"updated":"true"}',
            enabled: false,
            version: { increment: 1 },
          },
        });
        expect(mockBus.publish).toHaveBeenCalledWith({
          type: 'mock.updated',
          id: 'mock-id',
        });
        expect(response.status).toBe(200);
        expect(response.headers.get('ETag')).toBe('"2"');
        expect(jsonData).toEqual({
          ...updatedMock,
          createdAt: updatedMock.createdAt.toISOString(),
          updatedAt: updatedMock.updatedAt.toISOString(),
          rules: updatedMock.rules.map(rule => ({
            ...rule,
            createdAt: rule.createdAt.toISOString(),
            updatedAt: rule.updatedAt.toISOString(),
          })),
        });
      });

      it('Then should update only provided fields', async () => {
        const currentMock = createMockRoute('mock-id', 1);
        const partialUpdate = { method: 'POST', status: 201 };
        const updatedMock = { ...currentMock, ...partialUpdate, version: 2 };
        const request = createMockRequest(
          'PATCH',
          'http://localhost:3000/api/admin/mocks/mock-id',
          partialUpdate
        );
        const params = createMockParams();

        mockPrisma.mockRoute.findUnique.mockResolvedValue(currentMock);
        mockPrisma.mockRoute.update.mockResolvedValue(updatedMock);

        const response = await PATCH(request, params);

        expect(mockPrisma.mockRoute.update).toHaveBeenCalledWith({
          where: { id: 'mock-id' },
          data: {
            method: 'POST',
            path: currentMock.path,
            status: 201,
            delayMs: currentMock.delayMs,
            headersJson: currentMock.headersJson,
            bodyTemplate: currentMock.bodyTemplate,
            enabled: currentMock.enabled,
            version: { increment: 1 },
          },
        });
        expect(response.status).toBe(200);
      });
    });

    describe('When mock does not exist', () => {
      it('Then should return 404 not found error', async () => {
        const request = createMockRequest(
          'PATCH',
          'http://localhost:3000/api/admin/mocks/mock-id',
          updateData
        );
        const params = createMockParams();

        mockPrisma.mockRoute.findUnique.mockResolvedValue(null);

        const response = await PATCH(request, params);
        const jsonData = await response.json();

        expect(mockPrisma.mockRoute.findUnique).toHaveBeenCalledWith({
          where: { id: 'mock-id' },
        });
        expect(mockPrisma.mockRoute.update).not.toHaveBeenCalled();
        expect(mockBus.publish).not.toHaveBeenCalled();
        expect(response.status).toBe(404);
        expect(jsonData).toEqual({ error: 'not found' });
      });
    });

    describe('When version conflict occurs', () => {
      it('Then should return 409 conflict error with current version', async () => {
        const currentMock = createMockRoute('mock-id', 5);
        const request = createMockRequest(
          'PATCH',
          'http://localhost:3000/api/admin/mocks/mock-id',
          updateData,
          { 'if-match': '"3"' }
        );
        const params = createMockParams();

        mockPrisma.mockRoute.findUnique.mockResolvedValue(currentMock);

        const response = await PATCH(request, params);
        const jsonData = await response.json();

        expect(mockPrisma.mockRoute.findUnique).toHaveBeenCalledWith({
          where: { id: 'mock-id' },
        });
        expect(mockPrisma.mockRoute.update).not.toHaveBeenCalled();
        expect(mockBus.publish).not.toHaveBeenCalled();
        expect(response.status).toBe(409);
        expect(jsonData).toEqual({
          error: 'version_conflict',
          currentVersion: 5,
        });
      });

      it('Then should proceed when if-match header matches current version', async () => {
        const currentMock = createMockRoute('mock-id', 3);
        const updatedMock = { ...currentMock, ...updateData, version: 4 };
        const request = createMockRequest(
          'PATCH',
          'http://localhost:3000/api/admin/mocks/mock-id',
          updateData,
          { 'if-match': '"3"' }
        );
        const params = createMockParams();

        mockPrisma.mockRoute.findUnique.mockResolvedValue(currentMock);
        mockPrisma.mockRoute.update.mockResolvedValue(updatedMock);

        const response = await PATCH(request, params);

        expect(mockPrisma.mockRoute.update).toHaveBeenCalled();
        expect(mockBus.publish).toHaveBeenCalled();
        expect(response.status).toBe(200);
      });
    });

    describe('When method is provided in lowercase', () => {
      it('Then should convert method to uppercase', async () => {
        const currentMock = createMockRoute('mock-id', 1);
        const updateWithLowercase = { method: 'post' };
        const updatedMock = { ...currentMock, method: 'POST', version: 2 };
        const request = createMockRequest(
          'PATCH',
          'http://localhost:3000/api/admin/mocks/mock-id',
          updateWithLowercase
        );
        const params = createMockParams();

        mockPrisma.mockRoute.findUnique.mockResolvedValue(currentMock);
        mockPrisma.mockRoute.update.mockResolvedValue(updatedMock);

        const response = await PATCH(request, params);

        expect(mockPrisma.mockRoute.update).toHaveBeenCalledWith({
          where: { id: 'mock-id' },
          data: expect.objectContaining({
            method: 'POST',
          }),
        });
        expect(response.status).toBe(200);
      });
    });
  });

  describe('DELETE /api/admin/mocks/[id]', () => {
    describe('When deleting a mock', () => {
      it('Then should delete mock and publish event', async () => {
        const request = createMockRequest('DELETE');
        const params = createMockParams();

        mockPrisma.mockRoute.delete.mockResolvedValue({ id: 'mock-id' });

        const response = await DELETE(request, params);
        const jsonData = await response.json();

        expect(mockPrisma.mockRoute.delete).toHaveBeenCalledWith({
          where: { id: 'mock-id' },
        });
        expect(mockBus.publish).toHaveBeenCalledWith({
          type: 'mock.deleted',
          id: 'mock-id',
        });
        expect(response.status).toBe(200);
        expect(jsonData).toEqual({ ok: true });
      });

      it('Then should handle different mock IDs', async () => {
        const request = createMockRequest('DELETE');
        const params = createMockParams('different-id');

        mockPrisma.mockRoute.delete.mockResolvedValue({ id: 'different-id' });

        const response = await DELETE(request, params);

        expect(mockPrisma.mockRoute.delete).toHaveBeenCalledWith({
          where: { id: 'different-id' },
        });
        expect(mockBus.publish).toHaveBeenCalledWith({
          type: 'mock.deleted',
          id: 'different-id',
        });
        expect(response.status).toBe(200);
      });
    });

    describe('When mock does not exist', () => {
      it('Then should handle Prisma delete error gracefully', async () => {
        const request = createMockRequest('DELETE');
        const params = createMockParams('non-existent-id');

        const prismaError = new Error('Record to delete does not exist.');
        mockPrisma.mockRoute.delete.mockRejectedValue(prismaError);

        await expect(DELETE(request, params)).rejects.toThrow(
          'Record to delete does not exist.'
        );

        expect(mockPrisma.mockRoute.delete).toHaveBeenCalledWith({
          where: { id: 'non-existent-id' },
        });
        expect(mockBus.publish).not.toHaveBeenCalled();
      });
    });
  });
});
