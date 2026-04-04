import { DIContainer } from '@/infrastructure/DIContainer';
import { prisma } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

const container = DIContainer.getInstance();
const authController = container.getAuthController();

export async function POST(req: NextRequest) {
  const user = await authController.authorizeRequest(req, 'rule', 'update');
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { routeId, order } = (await req.json()) as {
    routeId: string;
    order: string[];
  };
  if (!routeId || !Array.isArray(order)) {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  const route = await prisma.mockRoute.findUnique({
    where: { id: routeId },
    include: { collection: true },
  });
  if (!route) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }

  if (route.collection.ownerId !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // Ensure every rule id in `order` actually belongs to the requested route
  const rules = await prisma.mockRule.findMany({
    where: { id: { in: order }, routeId },
    select: { id: true },
  });
  if (rules.length !== order.length) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  await prisma.$transaction(
    order.map((id, idx) =>
      prisma.mockRule.update({ where: { id }, data: { order: idx } })
    )
  );
  return NextResponse.json({ ok: true });
}
