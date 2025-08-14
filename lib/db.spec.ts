import {
  describe,
  it,
  expect,
  jest,
  beforeEach,
  afterEach,
} from '@jest/globals';

const mockPrismaInstance = {
  $connect: jest.fn(),
  $disconnect: jest.fn(),
  $transaction: jest.fn(),
  $queryRaw: jest.fn(),
  $executeRaw: jest.fn(),
  user: {},
  mockRoute: {},
  collection: {},
};

const mockPrismaConstructor = jest
  .fn()
  .mockImplementation(() => mockPrismaInstance);

jest.mock('@prisma/client', () => ({
  PrismaClient: mockPrismaConstructor,
}));

describe('lib/db.ts', () => {
  let originalNodeEnv: string | undefined;

  beforeEach(() => {
    originalNodeEnv = process.env.NODE_ENV;

    jest.clearAllMocks();
  });

  afterEach(() => {
    if (originalNodeEnv !== undefined) {
      (process.env as any).NODE_ENV = originalNodeEnv;
    } else {
      delete (process.env as any).NODE_ENV;
    }
  });

  describe('Module Export', () => {
    describe('When importing the db module', () => {
      it('Then should export a prisma client instance', () => {
        (process.env as any).NODE_ENV = 'development';

        const { prisma } = require('./db');

        expect(prisma).toBeDefined();
        expect(prisma).toBe(mockPrismaInstance);
      });
    });

    describe('When checking exported properties', () => {
      it('Then should have the correct module structure', () => {
        (process.env as any).NODE_ENV = 'development';

        const dbModule = require('./db');

        expect(dbModule).toHaveProperty('prisma');
        expect(Object.keys(dbModule)).toContain('prisma');
        expect(typeof dbModule.prisma).toBe('object');
      });
    });
  });

  describe('Prisma Client Instance Properties', () => {
    describe('When accessing the exported prisma instance', () => {
      it('Then should have the expected client methods', () => {
        (process.env as any).NODE_ENV = 'development';

        const { prisma } = require('./db');

        expect(prisma.$connect).toBeDefined();
        expect(prisma.$disconnect).toBeDefined();
        expect(typeof prisma.$connect).toBe('function');
        expect(typeof prisma.$disconnect).toBe('function');
      });
    });

    describe('When accessing database model properties', () => {
      it('Then should have access to database models', () => {
        (process.env as any).NODE_ENV = 'development';

        const { prisma } = require('./db');

        expect(prisma.user).toBeDefined();
        expect(prisma.mockRoute).toBeDefined();
        expect(prisma.collection).toBeDefined();
      });
    });
  });

  describe('Global Variable Behavior', () => {
    describe('When in production environment', () => {
      it('Then should not pollute global scope', () => {
        (process.env as any).NODE_ENV = 'production';
        const _globalForPrisma = global as unknown as { prisma?: any };
        const initialGlobalState = _globalForPrisma.prisma;

        const { prisma } = require('./db');

        expect(prisma).toBeDefined();
        expect(_globalForPrisma.prisma).toBe(initialGlobalState);
      });
    });

    describe('When in non-production environment', () => {
      it('Then should manage global state appropriately', () => {
        (process.env as any).NODE_ENV = 'development';
        const _globalForPrisma = global as unknown as { prisma?: any };

        const { prisma } = require('./db');

        expect(prisma).toBeDefined();

        expect(typeof prisma).toBe('object');
      });
    });
  });

  describe('Environment Variable Handling', () => {
    describe('When NODE_ENV is undefined', () => {
      it('Then should treat as non-production environment', () => {
        delete (process.env as any).NODE_ENV;

        const { prisma } = require('./db');

        expect(prisma).toBeDefined();
        expect(prisma).toBe(mockPrismaInstance);
      });
    });

    describe('When NODE_ENV is test', () => {
      it('Then should treat as non-production environment', () => {
        (process.env as any).NODE_ENV = 'test';

        const { prisma } = require('./db');

        expect(prisma).toBeDefined();
        expect(prisma).toBe(mockPrismaInstance);
      });
    });

    describe('When NODE_ENV is development', () => {
      it('Then should treat as non-production environment', () => {
        (process.env as any).NODE_ENV = 'development';

        const { prisma } = require('./db');

        expect(prisma).toBeDefined();
        expect(prisma).toBe(mockPrismaInstance);
      });
    });

    describe('When NODE_ENV is production', () => {
      it('Then should work in production environment', () => {
        (process.env as any).NODE_ENV = 'production';

        const { prisma } = require('./db');

        expect(prisma).toBeDefined();
        expect(prisma).toBe(mockPrismaInstance);
      });
    });
  });

  describe('Prisma Client Functionality', () => {
    describe('When accessing client connection methods', () => {
      it('Then should provide database connection functionality', () => {
        (process.env as any).NODE_ENV = 'development';

        const { prisma } = require('./db');

        expect(prisma.$connect).toBeDefined();
        expect(prisma.$disconnect).toBeDefined();
        expect(jest.isMockFunction(prisma.$connect)).toBe(true);
        expect(jest.isMockFunction(prisma.$disconnect)).toBe(true);
      });
    });

    describe('When the module is used for database operations', () => {
      it('Then should provide the expected interface for database interactions', () => {
        (process.env as any).NODE_ENV = 'development';

        const { prisma } = require('./db');

        expect(prisma).toMatchObject({
          $connect: expect.any(Function),
          $disconnect: expect.any(Function),
          user: expect.any(Object),
          mockRoute: expect.any(Object),
          collection: expect.any(Object),
        });
      });
    });
  });

  describe('Module Consistency', () => {
    describe('When importing the module multiple times', () => {
      it('Then should return consistent prisma instance', () => {
        (process.env as any).NODE_ENV = 'development';

        const { prisma: firstImport } = require('./db');
        const { prisma: secondImport } = require('./db');

        expect(firstImport).toBe(secondImport);
        expect(firstImport).toBe(mockPrismaInstance);
        expect(secondImport).toBe(mockPrismaInstance);
      });
    });
  });
});
