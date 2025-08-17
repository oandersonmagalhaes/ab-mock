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
    mockRule: {
      findMany: jest.fn(),
      aggregate: jest.fn(),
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

describe('app/api/admin/mocks/[id]/rules/route.ts', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const createMockRequest = (
    method: string = 'GET',
    url: string = 'http://localhost:3000/api/admin/mocks/mock-id/rules',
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

  const createMockRule = (id = 'rule-1', routeId = 'mock-id', order = 0) => ({
    id,
    routeId,
    name: 'Test Rule',
    order,
    enabled: true,
    whenJson: '{}',
    status: 200,
    delayMs: 0,
    headersJson: '{"content-type":"application/json"}',
    bodyTemplate: '{"message":"test"}',
    createdAt: new Date('2023-01-01T00:00:00.000Z'),
    updatedAt: new Date('2023-01-01T00:00:00.000Z'),
  });

  const createMockParams = (id = 'mock-id') => ({
    params: { id },
  });

  describe('GET /api/admin/mocks/[id]/rules', () => {
    describe('When rules exist for the route', () => {
      it('Then should return rules ordered by order ascending', async () => {
        const mockRules = [
          createMockRule('rule-1', 'mock-id', 0),
          createMockRule('rule-2', 'mock-id', 1),
          createMockRule('rule-3', 'mock-id', 2),
        ];
        const request = createMockRequest();
        const params = createMockParams();

        mockPrisma.mockRule.findMany.mockResolvedValue(mockRules);

        const response = await GET(request, params);
        const jsonData = await response.json();

        expect(mockPrisma.mockRule.findMany).toHaveBeenCalledWith({
          where: { routeId: 'mock-id' },
          orderBy: { order: 'asc' },
        });
        expect(response.status).toBe(200);
        expect(jsonData).toEqual(
          mockRules.map(rule => ({
            ...rule,
            createdAt: rule.createdAt.toISOString(),
            updatedAt: rule.updatedAt.toISOString(),
          }))
        );
      });
    });

    describe('When no rules exist for the route', () => {
      it('Then should return empty array', async () => {
        const request = createMockRequest();
        const params = createMockParams();

        mockPrisma.mockRule.findMany.mockResolvedValue([]);

        const response = await GET(request, params);
        const jsonData = await response.json();

        expect(mockPrisma.mockRule.findMany).toHaveBeenCalledWith({
          where: { routeId: 'mock-id' },
          orderBy: { order: 'asc' },
        });
        expect(response.status).toBe(200);
        expect(jsonData).toEqual([]);
      });
    });

    describe('When database error occurs', () => {
      it('Then should propagate the error', async () => {
        const request = createMockRequest();
        const params = createMockParams();
        const dbError = new Error('Database connection failed');

        mockPrisma.mockRule.findMany.mockRejectedValue(dbError);

        await expect(GET(request, params)).rejects.toThrow(
          'Database connection failed'
        );
      });
    });
  });

  describe('POST /api/admin/mocks/[id]/rules', () => {
    describe('When creating rule with complete data', () => {
      it('Then should create rule with correct order and publish event', async () => {
        const requestBody = {
          name: 'New Test Rule',
          whenJson: '{"path":"/test"}',
          status: 201,
          delayMs: 100,
          headersJson: '{"authorization":"required"}',
          bodyTemplate: '{"success":true}',
          enabled: true,
        };
        const createdRule = createMockRule('new-rule-id', 'mock-id', 3);
        const request = createMockRequest('POST', undefined, requestBody);
        const params = createMockParams();

        mockPrisma.mockRule.aggregate.mockResolvedValue({
          _max: { order: 2 },
        });
        mockPrisma.mockRule.create.mockResolvedValue(createdRule);

        const response = await POST(request, params);
        const jsonData = await response.json();

        expect(mockPrisma.mockRule.aggregate).toHaveBeenCalledWith({
          where: { routeId: 'mock-id' },
          _max: { order: true },
        });
        expect(mockPrisma.mockRule.create).toHaveBeenCalledWith({
          data: {
            routeId: 'mock-id',
            name: 'New Test Rule',
            order: 3,
            whenJson: '{"path":"/test"}',
            status: 201,
            delayMs: 100,
            headersJson: '{"authorization":"required"}',
            bodyTemplate: '{"success":true}',
            enabled: true,
          },
        });
        expect(mockBus.publish).toHaveBeenCalledWith({
          type: 'mock.updated',
          id: 'mock-id',
        });
        expect(response.status).toBe(201);
        expect(jsonData).toEqual({
          ...createdRule,
          createdAt: createdRule.createdAt.toISOString(),
          updatedAt: createdRule.updatedAt.toISOString(),
        });
      });
    });

    describe('When creating rule with minimal data', () => {
      it('Then should create rule with default values', async () => {
        const requestBody = {};
        const createdRule = createMockRule('new-rule-id', 'mock-id', 0);
        const request = createMockRequest('POST', undefined, requestBody);
        const params = createMockParams();

        mockPrisma.mockRule.aggregate.mockResolvedValue({
          _max: { order: null },
        });
        mockPrisma.mockRule.create.mockResolvedValue(createdRule);

        const response = await POST(request, params);
        const jsonData = await response.json();

        expect(mockPrisma.mockRule.create).toHaveBeenCalledWith({
          data: {
            routeId: 'mock-id',
            name: '',
            order: 0,
            whenJson: '{}',
            status: 200,
            delayMs: 0,
            headersJson: '{}',
            bodyTemplate: '{}',
            enabled: true,
          },
        });
        expect(mockBus.publish).toHaveBeenCalledWith({
          type: 'mock.updated',
          id: 'mock-id',
        });
        expect(response.status).toBe(201);
        expect(jsonData).toEqual({
          ...createdRule,
          createdAt: createdRule.createdAt.toISOString(),
          updatedAt: createdRule.updatedAt.toISOString(),
        });
      });
    });

    describe('When creating rule with partial data', () => {
      it('Then should merge provided data with defaults', async () => {
        const requestBody = {
          name: 'Partial Rule',
          status: 404,
          enabled: false,
        };
        const createdRule = createMockRule('new-rule-id', 'mock-id', 1);
        const request = createMockRequest('POST', undefined, requestBody);
        const params = createMockParams();

        mockPrisma.mockRule.aggregate.mockResolvedValue({
          _max: { order: 0 },
        });
        mockPrisma.mockRule.create.mockResolvedValue(createdRule);

        const response = await POST(request, params);
        const _jsonData = await response.json();

        expect(mockPrisma.mockRule.create).toHaveBeenCalledWith({
          data: {
            routeId: 'mock-id',
            name: 'Partial Rule',
            order: 1,
            whenJson: '{}',
            status: 404,
            delayMs: 0,
            headersJson: '{}',
            bodyTemplate: '{}',
            enabled: false,
          },
        });
        expect(response.status).toBe(201);
      });
    });

    describe('When no existing rules exist', () => {
      it('Then should set order to 0', async () => {
        const requestBody = { name: 'First Rule' };
        const createdRule = createMockRule('first-rule-id', 'mock-id', 0);
        const request = createMockRequest('POST', undefined, requestBody);
        const params = createMockParams();

        mockPrisma.mockRule.aggregate.mockResolvedValue({
          _max: { order: null },
        });
        mockPrisma.mockRule.create.mockResolvedValue(createdRule);

        const response = await POST(request, params);

        expect(mockPrisma.mockRule.create).toHaveBeenCalledWith({
          data: {
            routeId: 'mock-id',
            name: 'First Rule',
            order: 0,
            whenJson: '{}',
            status: 200,
            delayMs: 0,
            headersJson: '{}',
            bodyTemplate: '{}',
            enabled: true,
          },
        });
        expect(response.status).toBe(201);
      });
    });

    describe('When aggregate returns undefined max order', () => {
      it('Then should set order to 0', async () => {
        const requestBody = { name: 'Test Rule' };
        const createdRule = createMockRule('test-rule-id', 'mock-id', 0);
        const request = createMockRequest('POST', undefined, requestBody);
        const params = createMockParams();

        mockPrisma.mockRule.aggregate.mockResolvedValue({
          _max: { order: undefined },
        });
        mockPrisma.mockRule.create.mockResolvedValue(createdRule);

        const response = await POST(request, params);

        expect(mockPrisma.mockRule.create).toHaveBeenCalledWith({
          data: {
            routeId: 'mock-id',
            name: 'Test Rule',
            order: 0,
            whenJson: '{}',
            status: 200,
            delayMs: 0,
            headersJson: '{}',
            bodyTemplate: '{}',
            enabled: true,
          },
        });
        expect(response.status).toBe(201);
      });
    });

    describe('When database error occurs during aggregate', () => {
      it('Then should propagate the error', async () => {
        const requestBody = { name: 'Test Rule' };
        const request = createMockRequest('POST', undefined, requestBody);
        const params = createMockParams();
        const dbError = new Error('Aggregate failed');

        mockPrisma.mockRule.aggregate.mockRejectedValue(dbError);

        await expect(POST(request, params)).rejects.toThrow('Aggregate failed');
      });
    });

    describe('When database error occurs during create', () => {
      it('Then should propagate the error', async () => {
        const requestBody = { name: 'Test Rule' };
        const request = createMockRequest('POST', undefined, requestBody);
        const params = createMockParams();
        const dbError = new Error('Create failed');

        mockPrisma.mockRule.aggregate.mockResolvedValue({
          _max: { order: 0 },
        });
        mockPrisma.mockRule.create.mockRejectedValue(dbError);

        await expect(POST(request, params)).rejects.toThrow('Create failed');
      });
    });

    describe('When creating rule with special characters in data', () => {
      it('Then should handle special characters correctly', async () => {
        const requestBody = {
          name: 'Rule with "quotes" and \'apostrophes\'',
          whenJson: '{"special":"value with \\"quotes\\""}',
          bodyTemplate: '{"message":"Special chars: àáâãäç"}',
        };
        const createdRule = createMockRule('special-rule-id', 'mock-id', 1);
        const request = createMockRequest('POST', undefined, requestBody);
        const params = createMockParams();

        mockPrisma.mockRule.aggregate.mockResolvedValue({
          _max: { order: 0 },
        });
        mockPrisma.mockRule.create.mockResolvedValue(createdRule);

        const response = await POST(request, params);

        expect(mockPrisma.mockRule.create).toHaveBeenCalledWith({
          data: {
            routeId: 'mock-id',
            name: 'Rule with "quotes" and \'apostrophes\'',
            order: 1,
            whenJson: '{"special":"value with \\"quotes\\""}',
            status: 200,
            delayMs: 0,
            headersJson: '{}',
            bodyTemplate: '{"message":"Special chars: àáâãäç"}',
            enabled: true,
          },
        });
        expect(response.status).toBe(201);
      });
    });

    describe('When creating rule with numeric edge cases', () => {
      it('Then should handle zero and negative values correctly', async () => {
        const requestBody = {
          name: 'Edge Case Rule',
          status: 0,
          delayMs: -1,
        };
        const createdRule = createMockRule('edge-case-rule-id', 'mock-id', 0);
        const request = createMockRequest('POST', undefined, requestBody);
        const params = createMockParams();

        mockPrisma.mockRule.aggregate.mockResolvedValue({
          _max: { order: null },
        });
        mockPrisma.mockRule.create.mockResolvedValue(createdRule);

        const response = await POST(request, params);

        expect(mockPrisma.mockRule.create).toHaveBeenCalledWith({
          data: {
            routeId: 'mock-id',
            name: 'Edge Case Rule',
            order: 0,
            whenJson: '{}',
            status: 0,
            delayMs: -1,
            headersJson: '{}',
            bodyTemplate: '{}',
            enabled: true,
          },
        });
        expect(response.status).toBe(201);
      });
    });
  });
});
