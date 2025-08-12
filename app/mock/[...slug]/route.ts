import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { matchPath } from '@/lib/matcher';
import { renderTemplate } from '@/lib/template';
import { matchWhen } from '@/lib/conditions';

export const dynamic = 'force-dynamic';

async function getEnvName(req: NextRequest) {
  return (
    req.nextUrl.searchParams.get('env') ||
    req.headers.get('x-mock-env') ||
    'dev'
  );
}

async function ALL(
  req: NextRequest,
  { params }: { params: { slug: string[] } }
) {
  const envName = await getEnvName(req);
  const method = req.method.toUpperCase();

  const env = await prisma.environment.findFirst({
    where: { name: envName },
    select: { id: true },
  });
  if (!env)
    return NextResponse.json({ error: 'env not found' }, { status: 404 });

  const parts = params.slug || [];
  if (parts.length === 0) {
    return NextResponse.json({ error: 'collection_required' }, { status: 400 });
  }
  const collectionSlug = parts[0];
  const pathname = '/' + parts.slice(1).join('/');

  const col = await prisma.collection.findUnique({
    where: { slug: collectionSlug },
    select: { id: true },
  });
  if (!env || !col)
    return NextResponse.json(
      { error: 'env_or_collection_not_found' },
      { status: 404 }
    );

  const candidates = await prisma.mockRoute.findMany({
    where: {
      environmentId: env.id,
      collectionId: col.id,
      method,
      enabled: true,
    },
    orderBy: [{ path: 'desc' }, { updatedAt: 'desc' }],
  });

  for (const mk of candidates) {
    const m = matchPath(mk.path, pathname);
    if (!m.ok) continue;

    const ctx = {
      params: m.params,
      query: Object.fromEntries(req.nextUrl.searchParams.entries()),
      headers: Object.fromEntries(req.headers.entries()),
      body: await getBody(req),
    };

    const rules = await prisma.mockRule.findMany({
      where: { routeId: mk.id, enabled: true },
      orderBy: { order: 'asc' },
    });

    for (const r of rules) {
      if (!matchWhen(r.whenJson, ctx)) continue;
      const res = makeResponse(r.status, r.headersJson, r.bodyTemplate, ctx);
      if (r.delayMs > 0) await new Promise(rp => setTimeout(rp, r.delayMs));
      res.headers.set('X-Mock-Route-Id', mk.id);
      res.headers.set('X-Mock-Rule-Id', r.id);
      return res;
    }

    const res = makeResponse(mk.status, mk.headersJson, mk.bodyTemplate, ctx);
    if (mk.delayMs > 0) await new Promise(rp => setTimeout(rp, mk.delayMs));
    res.headers.set('X-Mock-Route-Id', mk.id);
    return res;
  }

  return NextResponse.json(
    { error: 'No matching route found' },
    { status: 404 }
  );
}

function makeResponse(
  status: number,
  headersJson: string,
  bodyTpl: string,
  ctx: any
) {
  const headers = safeJson(headersJson, {});
  const bodyRaw = renderTemplate(bodyTpl, {
    ...ctx,
    now: new Date().toISOString(),
    request: { headers: ctx.headers, method: ctx.request?.method },
  });
  const res = new NextResponse(bodyRaw, { status });
  for (const [k, v] of Object.entries(headers)) res.headers.set(k, String(v));
  return res;
}

function safeJson(s: string, fallback: any) {
  try {
    return JSON.parse(s);
  } catch {
    return fallback;
  }
}
async function getBody(req: NextRequest) {
  try {
    const ct = req.headers.get('content-type') || '';
    if (ct.includes('application/json')) return await req.json();
    if (ct.includes('application/x-www-form-urlencoded'))
      return Object.fromEntries((await req.formData()).entries());
    return await req.text();
  } catch {
    return null;
  }
}

export const GET = ALL;
export const POST = ALL;
export const PUT = ALL;
export const PATCH = ALL;
export const DELETE = ALL;
export const OPTIONS = ALL;
export const HEAD = ALL;
export const TRACE = ALL;
export const CONNECT = ALL;
