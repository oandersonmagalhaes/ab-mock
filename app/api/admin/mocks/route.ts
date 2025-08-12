import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { bus } from '@/lib/events';

export async function GET(req: NextRequest) {
  const env = req.nextUrl.searchParams.get('env');
  const collection = req.nextUrl.searchParams.get('collection');
  if (!env || !collection)
    return NextResponse.json(
      { error: 'env_and_collection_required' },
      { status: 400 }
    );

  const [envRow, col] = await Promise.all([
    prisma.environment.findFirst({ where: { name: env } }),
    prisma.collection.findUnique({ where: { slug: collection } }),
  ]);
  if (!envRow || !col)
    return NextResponse.json(
      { error: 'env_or_collection_not_found' },
      { status: 404 }
    );

  const mocks = await prisma.mockRoute.findMany({
    where: { environmentId: envRow.id, collectionId: col.id },
    orderBy: { updatedAt: 'desc' },
  });
  return NextResponse.json(mocks);
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  const [env, col] = await Promise.all([
    prisma.environment.findFirst({ where: { name: data.envName } }),
    prisma.collection.findUnique({ where: { slug: data.collectionSlug } }),
  ]);
  if (!env || !col)
    return NextResponse.json(
      { error: 'env_or_collection_not_found' },
      { status: 404 }
    );

  const mock = await prisma.mockRoute.create({
    data: {
      environmentId: env.id,
      collectionId: col.id,
      method: (data.method || 'GET').toUpperCase(),
      path: data.path || '/', // path RELATIVO (ex.: /hello)
      status: data.status ?? 200,
      delayMs: data.delayMs ?? 0,
      headersJson: data.headersJson || '{}',
      bodyTemplate: data.bodyTemplate || '{}',
    },
  });
  await prisma.mockRule.create({
    data: {
      routeId: mock.id,
      name: data.initialRuleName ?? 'Regra Inicial',
      order: 0,
      enabled: true,
      whenJson: '{}',
      status: mock.status,
      delayMs: 0,
      headersJson: mock.headersJson,
      bodyTemplate: mock.bodyTemplate,
    },
  });
  bus.publish({ type: 'mock.created', id: mock.id });
  return NextResponse.json(mock, {
    status: 201,
    headers: { ETag: `\"${mock.version}\"` },
  });
}
