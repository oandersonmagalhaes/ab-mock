// app/api/admin/mocks/[id]/rules/route.ts  (listar/criar)
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { bus } from '@/lib/events';

export async function GET(
  _: NextRequest,
  { params }: { params: { id: string } }
) {
  const rules = await prisma.mockRule.findMany({
    where: { routeId: params.id },
    orderBy: { order: 'asc' },
  });
  return NextResponse.json(rules);
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const incoming = await req.json();
  const max = await prisma.mockRule.aggregate({
    where: { routeId: params.id },
    _max: { order: true },
  });
  const rule = await prisma.mockRule.create({
    data: {
      routeId: params.id,
      name: incoming.name ?? '',
      order: (max._max.order ?? -1) + 1,
      whenJson: incoming.whenJson ?? '{}',
      status: incoming.status ?? 200,
      delayMs: incoming.delayMs ?? 0,
      headersJson: incoming.headersJson ?? '{}',
      bodyTemplate: incoming.bodyTemplate ?? '{}',
      enabled: incoming.enabled ?? true,
    },
  });
  bus.publish({ type: 'mock.updated', id: params.id });
  return NextResponse.json(rule, { status: 201 });
}
