import { DIContainer } from '@/infrastructure/DIContainer';
import { NextRequest } from 'next/server';

const container = DIContainer.getInstance();
const controller = container.getMockController();

export async function POST(req: NextRequest) {
  return controller.createMockRoute(req);
}
