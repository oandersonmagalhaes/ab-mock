import { DIContainer } from '@/infrastructure/DIContainer';
import { NextRequest } from 'next/server';

const container = DIContainer.getInstance();
const authController = container.getAuthController();

export async function GET(req: NextRequest) {
  return authController.getProviders(req);
}
