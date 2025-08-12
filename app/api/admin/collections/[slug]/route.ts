import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(
  _: Request,
  { params }: { params: { slug: string } }
) {
  const col = await prisma.collection.findUnique({
    where: { slug: params.slug },
  });
  if (!col) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  return NextResponse.json(col);
}
