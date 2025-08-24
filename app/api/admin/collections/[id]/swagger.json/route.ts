import { DIContainer } from '@/infrastructure/DIContainer';
import { NextRequest } from 'next/server';

const container = DIContainer.getInstance();
const controller = container.getCollectionController();

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  return controller.generateSwagger(req, params);
}
