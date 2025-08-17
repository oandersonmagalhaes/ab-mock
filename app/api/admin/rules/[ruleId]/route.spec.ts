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
    mockRule: {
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

describe('app/api/admin/rules/[ruleId]/route.ts', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const createMockRequest = (
    method: string = 'GET',
    url: string = 'http://localhost:3000/api/admin/rules/rule-id',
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

  const createMockRule = (id = 'rule-id') => ({
    id,
    routeId: 'route-1',
    name: 'Test Rule',
    order: 0,
    enabled: true,
    whenJson: '{"method":"GET","path":"/test"}',
    status: 200,
    delayMs: 100,
    headersJson: '{"content-type":"application/json"}',
    bodyTemplate: '{"message":"test response"}',
    createdAt: new Date('2023-01-01T00:00:00.000Z'),
    updatedAt: new Date('2023-01-01T00:00:00.000Z'),
  });

  const createMockParams = (ruleId = 'rule-id') => ({
    params: { ruleId },
  });

  describe('GET /api/admin/rules/[ruleId]', () => {
    describe('When rule exists', () => {
      it('Then should return rule data', async () => {
        const mockRule = createMockRule();
        const request = createMockRequest();
        const params = createMockParams();

        mockPrisma.mockRule.findUnique.mockResolvedValue(mockRule);

        const response = await GET(request, params);
        const jsonData = await response.json();

        expect(mockPrisma.mockRule.findUnique).toHaveBeenCalledWith({
          where: { id: 'rule-id' },
        });
        expect(response.status).toBe(200);
        expect(jsonData).toEqual({
          ...mockRule,
          createdAt: mockRule.createdAt.toISOString(),
          updatedAt: mockRule.updatedAt.toISOString(),
        });
      });

      it('Then should handle different rule IDs', async () => {
        const mockRule = createMockRule('different-rule-id');
        const request = createMockRequest();
        const params = createMockParams('different-rule-id');

        mockPrisma.mockRule.findUnique.mockResolvedValue(mockRule);

        const response = await GET(request, params);
        const jsonData = await response.json();

        expect(mockPrisma.mockRule.findUnique).toHaveBeenCalledWith({
          where: { id: 'different-rule-id' },
        });
        expect(response.status).toBe(200);
        expect(jsonData).toEqual({
          ...mockRule,
          createdAt: mockRule.createdAt.toISOString(),
          updatedAt: mockRule.updatedAt.toISOString(),
        });
      });
    });

    describe('When rule does not exist', () => {
      it('Then should return 404 not found error', async () => {
        const request = createMockRequest();
        const params = createMockParams();

        mockPrisma.mockRule.findUnique.mockResolvedValue(null);

        const response = await GET(request, params);
        const jsonData = await response.json();

        expect(mockPrisma.mockRule.findUnique).toHaveBeenCalledWith({
          where: { id: 'rule-id' },
        });
        expect(response.status).toBe(404);
        expect(jsonData).toEqual({ error: 'not found' });
      });

      it('Then should handle non-existent rule ID', async () => {
        const request = createMockRequest();
        const params = createMockParams('non-existent-rule');

        mockPrisma.mockRule.findUnique.mockResolvedValue(null);

        const response = await GET(request, params);
        const jsonData = await response.json();

        expect(mockPrisma.mockRule.findUnique).toHaveBeenCalledWith({
          where: { id: 'non-existent-rule' },
        });
        expect(response.status).toBe(404);
        expect(jsonData).toEqual({ error: 'not found' });
      });
    });
  });

  describe('PATCH /api/admin/rules/[ruleId]', () => {
    const updateData = {
      name: 'Updated Rule',
      whenJson: '{"method":"POST","path":"/updated"}',
      status: 201,
      delayMs: 200,
      headersJson: '{"custom":"header"}',
      bodyTemplate: '{"message":"updated response"}',
      enabled: false,
    };

    describe('When updating a rule', () => {
      it('Then should update rule and publish event', async () => {
        const originalRule = createMockRule();
        const updatedRule = { ...originalRule, ...updateData };
        const request = createMockRequest(
          'PATCH',
          'http://localhost:3000/api/admin/rules/rule-id',
          updateData
        );
        const params = createMockParams();

        mockPrisma.mockRule.update.mockResolvedValue(updatedRule);

        const response = await PATCH(request, params);
        const jsonData = await response.json();

        expect(mockPrisma.mockRule.update).toHaveBeenCalledWith({
          where: { id: 'rule-id' },
          data: {
            name: 'Updated Rule',
            whenJson: '{"method":"POST","path":"/updated"}',
            status: 201,
            delayMs: 200,
            headersJson: '{"custom":"header"}',
            bodyTemplate: '{"message":"updated response"}',
            enabled: false,
          },
        });
        expect(mockBus.publish).toHaveBeenCalledWith({
          type: 'mock.updated',
          id: originalRule.routeId,
        });
        expect(response.status).toBe(200);
        expect(jsonData).toEqual({
          ...updatedRule,
          createdAt: updatedRule.createdAt.toISOString(),
          updatedAt: updatedRule.updatedAt.toISOString(),
        });
      });

      it('Then should update only provided fields', async () => {
        const originalRule = createMockRule();
        const partialUpdate = { name: 'Partial Update', status: 204 };
        const updatedRule = { ...originalRule, ...partialUpdate };
        const request = createMockRequest(
          'PATCH',
          'http://localhost:3000/api/admin/rules/rule-id',
          partialUpdate
        );
        const params = createMockParams();

        mockPrisma.mockRule.update.mockResolvedValue(updatedRule);

        const response = await PATCH(request, params);
        const jsonData = await response.json();

        expect(mockPrisma.mockRule.update).toHaveBeenCalledWith({
          where: { id: 'rule-id' },
          data: {
            name: 'Partial Update',
            whenJson: undefined,
            status: 204,
            delayMs: undefined,
            headersJson: undefined,
            bodyTemplate: undefined,
            enabled: undefined,
          },
        });
        expect(mockBus.publish).toHaveBeenCalledWith({
          type: 'mock.updated',
          id: originalRule.routeId,
        });
        expect(response.status).toBe(200);
        expect(jsonData).toEqual({
          ...updatedRule,
          createdAt: updatedRule.createdAt.toISOString(),
          updatedAt: updatedRule.updatedAt.toISOString(),
        });
      });

      it('Then should handle different rule IDs', async () => {
        const originalRule = createMockRule('different-rule-id');
        const updatedRule = { ...originalRule, ...updateData };
        const request = createMockRequest(
          'PATCH',
          'http://localhost:3000/api/admin/rules/different-rule-id',
          updateData
        );
        const params = createMockParams('different-rule-id');

        mockPrisma.mockRule.update.mockResolvedValue(updatedRule);

        const response = await PATCH(request, params);

        expect(mockPrisma.mockRule.update).toHaveBeenCalledWith({
          where: { id: 'different-rule-id' },
          data: updateData,
        });
        expect(mockBus.publish).toHaveBeenCalledWith({
          type: 'mock.updated',
          id: originalRule.routeId,
        });
        expect(response.status).toBe(200);
      });

      it('Then should handle empty request body', async () => {
        const originalRule = createMockRule();
        const emptyUpdate = {};
        const request = createMockRequest(
          'PATCH',
          'http://localhost:3000/api/admin/rules/rule-id',
          emptyUpdate
        );
        const params = createMockParams();

        mockPrisma.mockRule.update.mockResolvedValue(originalRule);

        const response = await PATCH(request, params);

        expect(mockPrisma.mockRule.update).toHaveBeenCalledWith({
          where: { id: 'rule-id' },
          data: {
            name: undefined,
            whenJson: undefined,
            status: undefined,
            delayMs: undefined,
            headersJson: undefined,
            bodyTemplate: undefined,
            enabled: undefined,
          },
        });
        expect(response.status).toBe(200);
      });
    });

    describe('When rule update fails', () => {
      it('Then should handle Prisma update error gracefully', async () => {
        const request = createMockRequest(
          'PATCH',
          'http://localhost:3000/api/admin/rules/non-existent-rule',
          updateData
        );
        const params = createMockParams('non-existent-rule');

        const prismaError = new Error('Record to update not found.');
        mockPrisma.mockRule.update.mockRejectedValue(prismaError);

        await expect(PATCH(request, params)).rejects.toThrow(
          'Record to update not found.'
        );

        expect(mockPrisma.mockRule.update).toHaveBeenCalledWith({
          where: { id: 'non-existent-rule' },
          data: updateData,
        });
        expect(mockBus.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('DELETE /api/admin/rules/[ruleId]', () => {
    describe('When deleting a rule', () => {
      it('Then should delete rule and publish event', async () => {
        const mockRule = createMockRule();
        const request = createMockRequest('DELETE');
        const params = createMockParams();

        mockPrisma.mockRule.delete.mockResolvedValue(mockRule);

        const response = await DELETE(request, params);
        const jsonData = await response.json();

        expect(mockPrisma.mockRule.delete).toHaveBeenCalledWith({
          where: { id: 'rule-id' },
        });
        expect(mockBus.publish).toHaveBeenCalledWith({
          type: 'mock.updated',
          id: mockRule.routeId,
        });
        expect(response.status).toBe(200);
        expect(jsonData).toEqual({ ok: true });
      });

      it('Then should handle different rule IDs', async () => {
        const mockRule = createMockRule('another-rule-id');
        const request = createMockRequest('DELETE');
        const params = createMockParams('another-rule-id');

        mockPrisma.mockRule.delete.mockResolvedValue(mockRule);

        const response = await DELETE(request, params);
        const jsonData = await response.json();

        expect(mockPrisma.mockRule.delete).toHaveBeenCalledWith({
          where: { id: 'another-rule-id' },
        });
        expect(mockBus.publish).toHaveBeenCalledWith({
          type: 'mock.updated',
          id: mockRule.routeId,
        });
        expect(response.status).toBe(200);
        expect(jsonData).toEqual({ ok: true });
      });
    });

    describe('When rule does not exist', () => {
      it('Then should handle Prisma delete error gracefully', async () => {
        const request = createMockRequest('DELETE');
        const params = createMockParams('non-existent-rule');

        const prismaError = new Error('Record to delete does not exist.');
        mockPrisma.mockRule.delete.mockRejectedValue(prismaError);

        await expect(DELETE(request, params)).rejects.toThrow(
          'Record to delete does not exist.'
        );

        expect(mockPrisma.mockRule.delete).toHaveBeenCalledWith({
          where: { id: 'non-existent-rule' },
        });
        expect(mockBus.publish).not.toHaveBeenCalled();
      });
    });
  });
});
