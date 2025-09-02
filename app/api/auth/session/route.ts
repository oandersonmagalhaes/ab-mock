import { handlers } from '@/lib/auth';
const container = DIContainer.getInstance();
const authController = container.getAuthController();

export async function GET(req: NextRequest) {
  const { GET } = handlers;
  const result = await GET(req);
  const responseText = await result.text();
  return result && responseText != 'null'
    ? new Response(responseText, {
        status: 200,
      })
    : new Response('{}', {
        status: 200,
      });
}

import { DIContainer } from '@/infrastructure/DIContainer';
import { NextRequest } from 'next/server';

export async function DELETE(req: NextRequest) {
  return authController.signOut(req);
}
