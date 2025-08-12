import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { auth } from '@/lib/auth';

export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const list = await prisma.collection.findMany({
    orderBy: { updatedAt: 'desc' },
  });
  return NextResponse.json(list);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const { name, slug, imageUrl } = await req.json();
  if (!name || !slug)
    return NextResponse.json(
      { error: 'name_and_slug_required' },
      { status: 400 }
    );
  const ws = await prisma.workspace.findFirst();
  const col = await prisma.collection.create({
    data: { name, slug, imageUrl, workspaceId: ws!.id },
  });
  const dev = await prisma.environment.findFirst({
    where: { name: 'dev', workspaceId: ws!.id },
  });
  const mock = await prisma.mockRoute.create({
    data: {
      environmentId: dev?.id!,
      collectionId: col.id,
      method: 'GET',
      path: '/hello',
      status: 200,
      delayMs: 0,
      headersJson: '{"content-type":"application/json"}',
      bodyTemplate: '{"message":"ok","time":"{{now}}"}',
    },
  });
  await prisma.mockRule.create({
    data: {
      routeId: mock.id,
      name: 'Initial Rule',
      order: 0,
      enabled: true,
      whenJson: '{}',
      status: mock.status,
      delayMs: 0,
      headersJson: mock.headersJson,
      bodyTemplate: mock.bodyTemplate,
    },
  });
  return NextResponse.json(col, { status: 201 });
}
