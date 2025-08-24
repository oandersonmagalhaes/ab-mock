import { DIContainer } from '@/infrastructure/DIContainer';
import { NextRequest } from 'next/server';

const container = DIContainer.getInstance();
const controller = container.getCollectionController();

export async function GET(req: NextRequest) {
  return controller.getUserCollections(req);
}

export async function POST(req: NextRequest) {
  return controller.createCollection(req);
}
