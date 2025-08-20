import {
  describe,
  it,
  expect,
  jest,
  beforeEach,
  afterEach,
} from '@jest/globals';
import type { User } from 'next-auth';

let capturedConfig: any = null;

jest.mock('next-auth', () => {
  return jest.fn((config: any) => {
    capturedConfig = config;
    return {
      handlers: {},
      signIn: jest.fn(),
      signOut: jest.fn(),
      auth: jest.fn(),
    };
  });
});

jest.mock('next-auth/providers/github', () => {
  return jest.fn((config: any) => ({
    type: 'github',
    ...config,
  }));
});

jest.mock('next-auth/providers/okta', () => {
  return jest.fn((config: any) => ({
    type: 'okta',
    ...config,
  }));
});

jest.mock('@auth/prisma-adapter', () => ({
  PrismaAdapter: jest.fn(() => ({ type: 'prisma-adapter' })),
}));

const mockPrismaUser = {
  findUnique: jest.fn() as jest.MockedFunction<any>,
  create: jest.fn() as jest.MockedFunction<any>,
};

const mockPrisma = {
  user: mockPrismaUser,
};

jest.mock('@/lib/db', () => ({
  prisma: mockPrisma,
}));

const originalEnv = process.env;

describe('lib/auth.ts', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    capturedConfig = null;
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('Provider Configuration', () => {
    describe('When GitHub environment variables are provided', () => {
      it('Then should include GitHub provider in providers array', async () => {
        process.env.GITHUB_ID = 'test-github-id';
        process.env.GITHUB_SECRET = 'test-github-secret';

        jest.resetModules();
        await import('@/lib/auth');

        expect(capturedConfig).not.toBeNull();
        expect(capturedConfig.providers).toHaveLength(1);
      });
    });

    describe('When GitHub environment variables are missing', () => {
      it('Then should not include GitHub provider in providers array', async () => {
        delete process.env.GITHUB_ID;
        delete process.env.GITHUB_SECRET;
        delete process.env.OKTA_CLIENT_ID;
        delete process.env.OKTA_CLIENT_SECRET;
        delete process.env.OKTA_ISSUER;

        jest.resetModules();
        await import('@/lib/auth');

        expect(capturedConfig).not.toBeNull();
        expect(capturedConfig.providers).toHaveLength(0);
      });
    });

    describe('When Okta environment variables are provided', () => {
      it('Then should include Okta provider in providers array', async () => {
        process.env.OKTA_CLIENT_ID = 'test-okta-client-id';
        process.env.OKTA_CLIENT_SECRET = 'test-okta-client-secret';
        process.env.OKTA_ISSUER = 'https://test.okta.com';

        jest.resetModules();
        await import('@/lib/auth');

        expect(capturedConfig).not.toBeNull();
        expect(capturedConfig.providers).toHaveLength(1);
      });
    });

    describe('When Okta environment variables are incomplete', () => {
      it('Then should not include Okta provider when CLIENT_ID is missing', async () => {
        delete process.env.OKTA_CLIENT_ID;
        process.env.OKTA_CLIENT_SECRET = 'test-okta-client-secret';
        process.env.OKTA_ISSUER = 'https://test.okta.com';

        jest.resetModules();
        await import('@/lib/auth');

        expect(capturedConfig).not.toBeNull();
        expect(capturedConfig.providers).toHaveLength(0);
      });

      it('Then should not include Okta provider when CLIENT_SECRET is missing', async () => {
        process.env.OKTA_CLIENT_ID = 'test-okta-client-id';
        delete process.env.OKTA_CLIENT_SECRET;
        process.env.OKTA_ISSUER = 'https://test.okta.com';

        jest.resetModules();
        await import('@/lib/auth');

        expect(capturedConfig).not.toBeNull();
        expect(capturedConfig.providers).toHaveLength(0);
      });

      it('Then should not include Okta provider when ISSUER is missing', async () => {
        process.env.OKTA_CLIENT_ID = 'test-okta-client-id';
        process.env.OKTA_CLIENT_SECRET = 'test-okta-client-secret';
        delete process.env.OKTA_ISSUER;

        jest.resetModules();
        await import('@/lib/auth');

        expect(capturedConfig).not.toBeNull();
        expect(capturedConfig.providers).toHaveLength(0);
      });
    });

    describe('When both GitHub and Okta environment variables are provided', () => {
      it('Then should include both providers in providers array', async () => {
        process.env.GITHUB_ID = 'test-github-id';
        process.env.GITHUB_SECRET = 'test-github-secret';
        process.env.OKTA_CLIENT_ID = 'test-okta-client-id';
        process.env.OKTA_CLIENT_SECRET = 'test-okta-client-secret';
        process.env.OKTA_ISSUER = 'https://test.okta.com';

        jest.resetModules();
        await import('@/lib/auth');

        expect(capturedConfig).not.toBeNull();
        expect(capturedConfig.providers).toHaveLength(2);
      });
    });
  });

  describe('Session Callback', () => {
    describe('When session and token with sub are provided', () => {
      it('Then should add user id from token sub to session', async () => {
        jest.resetModules();
        await import('@/lib/auth');
        const sessionCallback = capturedConfig.callbacks.session;

        const session = {
          user: { email: 'test@example.com' },
        };
        const token = { sub: 'user-123' };

        const result = await sessionCallback({ session, token });

        expect(result.user.id).toBe('user-123');
        expect(result.user.email).toBe('test@example.com');
      });
    });

    describe('When session user is missing', () => {
      it('Then should return session without modification', async () => {
        jest.resetModules();
        await import('@/lib/auth');
        const sessionCallback = capturedConfig.callbacks.session;

        const session = {};
        const token = { sub: 'user-123' };

        const result = await sessionCallback({ session, token });

        expect(result).toEqual(session);
      });
    });

    describe('When token sub is missing', () => {
      it('Then should return session without adding user id', async () => {
        jest.resetModules();
        await import('@/lib/auth');
        const sessionCallback = capturedConfig.callbacks.session;

        const session = {
          user: { email: 'test@example.com' },
        };
        const token = {};

        const result = await sessionCallback({ session, token });

        expect(result.user.id).toBeUndefined();
        expect(result.user.email).toBe('test@example.com');
      });
    });
  });

  describe('SignIn Callback', () => {
    describe('When user has no email', () => {
      it('Then should return false', async () => {
        jest.resetModules();

        await import('@/lib/auth');
        const signInCallback = capturedConfig.callbacks.signIn;

        const user: User = {
          id: 'user-123',
          email: null,
        };

        const result = await signInCallback({ user });

        expect(result).toBe(false);
      });
    });

    describe('When user exists', () => {
      it('Then should return true without creating new user', async () => {
        jest.resetModules();

        const mockExistingUser = {
          id: 'user-123',
          email: 'test@example.com',
        };

        mockPrisma.user.findUnique.mockResolvedValue(mockExistingUser);

        await import('@/lib/auth');
        const signInCallback = capturedConfig.callbacks.signIn;

        const user: User = {
          id: 'user-123',
          email: 'test@example.com',
        };

        const result = await signInCallback({ user });

        expect(result).toBe(true);
        expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
          where: { email: 'test@example.com' },
        });
        expect(mockPrisma.user.create).not.toHaveBeenCalled();
      });
    });

    describe('When user does not exist', () => {
      it('Then should create new user and return true', async () => {
        jest.resetModules();

        mockPrisma.user.findUnique.mockResolvedValue(null);
        mockPrisma.user.create.mockResolvedValue({
          id: 'new-user-123',
          email: 'newuser@example.com',
          name: 'New User',
        });

        await import('@/lib/auth');
        const signInCallback = capturedConfig.callbacks.signIn;

        const user: User = {
          id: 'new-user-123',
          email: 'newuser@example.com',
          name: 'New User',
        };

        const result = await signInCallback({ user });

        expect(result).toBe(true);
        expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
          where: { email: 'newuser@example.com' },
        });
        expect(mockPrisma.user.create).toHaveBeenCalledWith({
          data: {
            email: 'newuser@example.com',
            name: 'New User',
            image: undefined,
          },
        });
      });
    });
  });

  describe('Configuration', () => {
    describe('When NextAuth is configured', () => {
      it('Then should have correct pages configuration', async () => {
        jest.resetModules();
        await import('@/lib/auth');

        const config = capturedConfig;

        expect(config.pages).toEqual({
          signIn: '/auth/signin',
          signOut: '/auth/signout',
          error: '/auth/error',
        });
      });

      it('Then should have JWT session strategy', async () => {
        jest.resetModules();
        await import('@/lib/auth');

        const config = capturedConfig;

        expect(config.session.strategy).toBe('jwt');
      });

      it('Then should have PrismaAdapter configured', async () => {
        jest.resetModules();
        await import('@/lib/auth');

        const config = capturedConfig;

        expect(config.adapter).toBeDefined();
      });
    });
  });

  describe('Events', () => {
    describe('When signOut event is triggered', () => {
      it('Then should log the signout message', async () => {
        jest.resetModules();
        const consoleLogSpy = jest
          .spyOn(console, 'log')
          .mockImplementation(() => {});

        await import('@/lib/auth');
        const signOutEvent = capturedConfig.events.signOut;

        const message = { user: { email: 'test@example.com' } };

        await signOutEvent(message);

        expect(consoleLogSpy).toHaveBeenCalledWith('User signed out:', message);

        consoleLogSpy.mockRestore();
      });
    });
  });
});
