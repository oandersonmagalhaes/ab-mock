import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const col = await prisma.collection.findUnique({
    where: { id },
  });
  if (!col) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  return NextResponse.json(col);
}
