import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(
  _: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const rules = await prisma.mockRule.findMany({
    where: { routeId: id },
    orderBy: { order: 'asc' },
  });
  return NextResponse.json(rules);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const incoming = await req.json();
  const { id } = await params;
  const max = await prisma.mockRule.aggregate({
    where: { routeId: id },
    _max: { order: true },
  });
  const rule = await prisma.mockRule.create({
    data: {
      routeId: id,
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
  return NextResponse.json(rule, { status: 201 });
}
