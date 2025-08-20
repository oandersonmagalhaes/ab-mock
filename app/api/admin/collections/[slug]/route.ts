import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(
  _: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const col = await prisma.collection.findFirst({
    where: { slug },
  });
  if (!col) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  return NextResponse.json(col);
}
