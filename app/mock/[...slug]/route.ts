import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { matchPath } from '@/lib/matcher';
import { renderTemplate } from '@/lib/template';

export const dynamic = 'force-dynamic';

async function getEnvName(req: NextRequest) {
  return req.nextUrl.searchParams.get('env') || req.headers.get('x-mock-env') || 'dev';
}

async function ALL(req: NextRequest, { params }: { params: { slug: string[] } }) {
  const envName = await getEnvName(req);
  const pathname = '/' + (params.slug?.join('/') ?? '');
  const method = req.method.toUpperCase();

  const env = await prisma.environment.findFirst({ where: { name: envName }, select: { id: true } });
  if (!env) return NextResponse.json({ error: 'env not found' }, { status: 404 });

  const candidates = await prisma.mockRoute.findMany({
    where: { environmentId: env.id, method, enabled: true },
    orderBy: [{ path: 'desc' }, { updatedAt: 'desc' }],
  });

  for (const mk of candidates) {
    const m = matchPath(mk.path, pathname);
    if (!m.ok) continue;

    const headers = safeJson(mk.headersJson, {});
    const delay = mk.delayMs ?? 0;

    const ctx = {
      params: m.params,
      query: Object.fromEntries(req.nextUrl.searchParams.entries()),
      now: new Date().toISOString(),
      request: {
        headers: Object.fromEntries(req.headers.entries()),
        method,
      },
      body: await getBody(req),
    };

    const bodyRaw = renderTemplate(mk.bodyTemplate, ctx);
    const res = new NextResponse(bodyRaw, { status: mk.status });

    for (const [k, v] of Object.entries(headers)) res.headers.set(k, String(v));
    res.headers.set('X-Mock-Route-Id', mk.id);

    if (delay > 0) await new Promise(r => setTimeout(r, delay));
    return res;
  }

  return NextResponse.json({ error: 'no_match', method, pathname, env: envName }, { status: 404 });
}

function safeJson(s: string, fallback: any) {
  try { return JSON.parse(s); } catch { return fallback; }
}
async function getBody(req: NextRequest) {
  try {
    const ct = req.headers.get('content-type') || '';
    if (ct.includes('application/json')) return await req.json();
    if (ct.includes('application/x-www-form-urlencoded')) return Object.fromEntries((await req.formData()).entries());
    return await req.text();
  } catch { return null; }
}

export const GET = ALL; export const POST = ALL; export const PUT = ALL; export const PATCH = ALL; export const DELETE = ALL; export const OPTIONS = ALL;
