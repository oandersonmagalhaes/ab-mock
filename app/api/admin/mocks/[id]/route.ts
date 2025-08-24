import { DIContainer } from '@/infrastructure/DIContainer';
import { NextRequest } from 'next/server';

const container = DIContainer.getInstance();
const controller = container.getMockController();

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  return controller.updateMockRoute(req, params);
}
