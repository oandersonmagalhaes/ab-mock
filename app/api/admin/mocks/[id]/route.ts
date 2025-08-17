import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(
  _: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const mock = await prisma.mockRoute.findUnique({
    where: { id },
    include: { /* @ts-ignore */ rules: { orderBy: { order: 'asc' } } },
  });
  if (!mock) return NextResponse.json({ error: 'not found' }, { status: 404 });
  return new NextResponse(JSON.stringify(mock), {
    headers: { ETag: `"${mock.version}"` },
  });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const ifMatch = req.headers.get('if-match')?.replaceAll('"', '');
  const incoming = await req.json();
  const current = await prisma.mockRoute.findUnique({
    where: { id },
  });
  if (!current)
    return NextResponse.json({ error: 'not found' }, { status: 404 });

  if (ifMatch && parseInt(ifMatch, 10) !== current.version) {
    return NextResponse.json(
      { error: 'version_conflict', currentVersion: current.version },
      { status: 409 }
    );
  }

  const updated = await prisma.mockRoute.update({
    where: { id },
    data: {
      method: incoming.method?.toUpperCase() ?? current.method,
      path: incoming.path ?? current.path,
      status: incoming.status ?? current.status,
      delayMs: incoming.delayMs ?? current.delayMs,
      headersJson: incoming.headersJson ?? current.headersJson,
      bodyTemplate: incoming.bodyTemplate ?? current.bodyTemplate,
      enabled: incoming.enabled ?? current.enabled,
      version: { increment: 1 },
    },
  });

  return new NextResponse(JSON.stringify(updated), {
    headers: { ETag: `"${updated.version}"` },
  });
}

export async function DELETE(
  _: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.mockRoute.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
