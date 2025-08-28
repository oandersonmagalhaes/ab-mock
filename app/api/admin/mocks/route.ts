import { DIContainer } from '@/infrastructure/DIContainer';
import { NextRequest } from 'next/server';

const container = DIContainer.getInstance();
const controller = container.getMockController();

export async function GET(req: NextRequest) {
  return controller.getMockRoutes(req);
}

export async function POST(req: NextRequest) {
  return controller.createMockRoute(req);
}
