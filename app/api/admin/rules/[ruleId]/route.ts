import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(
  _: NextRequest,
  { params }: { params: Promise<{ ruleId: string }> }
) {
  const { ruleId } = await params;
  const r = await prisma.mockRule.findUnique({ where: { id: ruleId } });
  if (!r) return NextResponse.json({ error: 'not found' }, { status: 404 });
  return NextResponse.json(r);
}
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ ruleId: string }> }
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
      proxyEnabled: incoming.proxyEnabled,
      proxyURL: incoming.proxyURL,
    },
  });
  return NextResponse.json(r);
}
export async function DELETE(
  _: NextRequest,
  { params }: { params: Promise<{ ruleId: string }> }
) {
  const { ruleId } = await params;
  await prisma.mockRule.delete({ where: { id: ruleId } });
  return NextResponse.json({ ok: true });
}
