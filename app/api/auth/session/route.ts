import { handlers } from '@/lib/auth';

export const { GET } = handlers;

import { DIContainer } from '@/infrastructure/DIContainer';
import { NextRequest } from 'next/server';

const container = DIContainer.getInstance();
const authController = container.getAuthController();

export async function DELETE(req: NextRequest) {
  return authController.signOut(req);
}
