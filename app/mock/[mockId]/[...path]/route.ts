import { DIContainer } from '@/infrastructure/DIContainer';
import { NextRequest } from 'next/server';

const container = DIContainer.getInstance();
const controller = container.getMockController();

export async function ALL(
  req: NextRequest,
  { params }: { params: Promise<{ mockId: string; path: string[] }> }
) {
  return controller.processMockRequest(req, { params });
}

export const GET = ALL;
export const POST = ALL;
export const PUT = ALL;
export const PATCH = ALL;
export const DELETE = ALL;
export const OPTIONS = ALL;
export const HEAD = ALL;
