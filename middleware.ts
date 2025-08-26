import { DIContainer } from '@/infrastructure/DIContainer';
import { NextRequest } from 'next/server';

const container = DIContainer.getInstance();
const authMiddleware = container.getAuthMiddleware();

export default async function middleware(req: NextRequest) {
  return authMiddleware.handle(req);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|mock|favicon.ico|logo.png).*)'],
};
