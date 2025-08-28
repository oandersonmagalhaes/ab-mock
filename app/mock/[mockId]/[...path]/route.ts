import { DIContainer } from '@/infrastructure/DIContainer';
import { NextRequest } from 'next/server';

const container = DIContainer.getInstance();
const controller = container.getMockController();

async function handleRequest(
  req: NextRequest,
  { params }: { params: Promise<{ mockId: string; path: string[] }> }
) {
  return controller.processMockRequest(req, { params });
}

export const GET = handleRequest;
export const POST = handleRequest;
export const PUT = handleRequest;
export const PATCH = handleRequest;
export const DELETE = handleRequest;
export const OPTIONS = handleRequest;
export const HEAD = handleRequest;
