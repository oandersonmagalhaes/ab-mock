import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { bus } from '@/lib/events';

export async function GET(req: NextRequest) {
  const env = req.nextUrl.searchParams.get('env');
  if (!env) return NextResponse.json({ error: 'env required' }, { status: 400 });

  const mocks = await prisma.mockRoute.findMany({
    where: { environment: { name: env } },
    orderBy: { updatedAt: 'desc' }
  });
  return NextResponse.json(mocks);
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  const env = await prisma.environment.findFirst({ where: { name: data.envName } });
  if (!env) return NextResponse.json({ error: 'env not found' }, { status: 404 });

  const mock = await prisma.mockRoute.create({
    data: {
      environmentId: env.id,
      method: (data.method || 'GET').toUpperCase(),
      path: data.path || '/',
      status: data.status ?? 200,
      delayMs: data.delayMs ?? 0,
      headersJson: data.headersJson || '{}',
      bodyTemplate: data.bodyTemplate || '{}',
    },
  });
  bus.publish({ type: 'mock.created', id: mock.id });
  return NextResponse.json(mock, { status: 201, headers: { ETag: `"${mock.version}"` } });
}
