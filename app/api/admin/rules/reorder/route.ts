import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(req: NextRequest) {
  const { routeId, order } = (await req.json()) as {
    routeId: string;
    order: string[];
  };
  if (!routeId || !Array.isArray(order))
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });

  await prisma.$transaction(
    order.map((id, idx) =>
      prisma.mockRule.update({ where: { id }, data: { order: idx } })
    )
  );
  return NextResponse.json({ ok: true });
}
