import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { bus } from '@/lib/events';

export async function GET(
  _: NextRequest,
  { params }: { params: { ruleId: string } }
) {
  const { ruleId } = await params;
  const r = await prisma.mockRule.findUnique({ where: { id: ruleId } });
  if (!r) return NextResponse.json({ error: 'not found' }, { status: 404 });
  return NextResponse.json(r);
}
export async function PATCH(
  req: NextRequest,
  { params }: { params: { ruleId: string } }
) {
  const { ruleId } = await params;
  const incoming = await req.json();
  const r = await prisma.mockRule.update({
    where: { id: ruleId },
    data: {
      name: incoming.name,
      whenJson: incoming.whenJson,
      status: incoming.status,
      delayMs: incoming.delayMs,
      headersJson: incoming.headersJson,
      bodyTemplate: incoming.bodyTemplate,
      enabled: incoming.enabled,
    },
  });
  bus.publish({ type: 'mock.updated', id: r.routeId });
  return NextResponse.json(r);
}
export async function DELETE(
  _: NextRequest,
  { params }: { params: { ruleId: string } }
) {
  const { ruleId } = await params;
  const r = await prisma.mockRule.delete({ where: { id: ruleId } });
  bus.publish({ type: 'mock.updated', id: r.routeId });
  return NextResponse.json({ ok: true });
}
