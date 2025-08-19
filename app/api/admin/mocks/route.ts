import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(req: NextRequest) {
  const env = req.nextUrl.searchParams.get('env');
  const collection = req.nextUrl.searchParams.get('collection');
  if (!env || !collection)
    return NextResponse.json(
      { error: 'env_and_collection_required' },
      { status: 400 }
    );

  const [col] = await Promise.all([
    prisma.collection.findUnique({ where: { slug: collection } }),
  ]);
  if (!col)
    return NextResponse.json(
      { error: 'collection_not_found' },
      { status: 404 }
    );

  const mocks = await prisma.mockRoute.findMany({
    where: { collectionId: col.id },
    orderBy: { updatedAt: 'desc' },
  });
  return NextResponse.json(mocks);
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  const [collection] = await Promise.all([
    prisma.collection.findUnique({ where: { slug: data.collectionSlug } }),
  ]);
  if (!collection)
    return NextResponse.json(
      { error: 'collection_not_found' },
      { status: 404 }
    );

  const mock = await prisma.mockRoute.create({
    data: {
      collectionId: collection.id,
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
  return NextResponse.json(mock, {
    status: 201,
    headers: { ETag: `\"${mock.version}\"` },
  });
}
