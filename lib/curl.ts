type CondVal =
  | string
  | number
  | boolean
  | { $eq?: any; $ne?: any; $in?: any[]; $regex?: string; $exists?: boolean };
export type CurlHttpMethod =
  | 'GET'
  | 'POST'
  | 'PUT'
  | 'PATCH'
  | 'DELETE'
  | 'HEAD'
  | 'OPTIONS'
  | 'TRACE'
  | 'CONNECT';

export type CurlEnv = 'dev' | 'hml' | 'prd';
export function buildCurlExamples(opts: {
  baseUrl?: string;
  env?: CurlEnv;
  collectionSlug: string;
  method: CurlHttpMethod;
  path: string;
  whenJson: string;
}): string[] {
  const { baseUrl = 'http://localhost:3000', method, collectionSlug } = opts;
  const when = safeJson(opts.whenJson, {}) as any;

  const params: Record<string, any> = sampleDomain(when.params);
  const query: Record<string, any> = sampleDomain(when.query);
  const headers: Record<string, any> = sampleHeaders(when.headers);

  let path = opts.path || '/';
  if (!path.startsWith('/')) path = `/${path}`;
  path = path.replace(/:([A-Za-z0-9_]+)/g, (_, k) =>
    encodeURIComponent(params?.[k] ?? `sample-${k}`)
  );

  const qs = new URLSearchParams({
    ...Object.fromEntries(
      Object.entries(query).map(([k, v]) => [k, String(v)])
    ),
  }).toString();

  const url = `${baseUrl}/mock/${encodeURIComponent(collectionSlug)}${path}${qs ? `?${qs}` : ''}`;

  const lines = [`curl -i \\`, `  -X ${method.toUpperCase()} \\`];

  Object.entries(headers).forEach(([k, v]) =>
    lines.push(`  -H '${k}: ${v}' \\`)
  );

  const body = sampleDomain(when.body);
  if (
    body &&
    Object.keys(body).length > 0 &&
    ['POST', 'PUT', 'PATCH'].includes(method.toUpperCase())
  ) {
    if (!headers['Content-Type'] && !headers['content-type']) {
      lines.push(`  -H 'Content-Type: application/json' \\`);
    }
    lines.push(`  --data '${JSON.stringify(body)}' \\`);
  }

  lines.push(`  '${url}'`);
  const primary = lines.join('\n');

  const alt: string[] = [];
  const authCond = when?.headers?.authorization as CondVal | undefined;
  if (authCond && typeof authCond === 'object' && '$ne' in authCond) {
    const bad = [
      `curl -i \\`,
      `  -X ${method.toUpperCase()} \\`,
      `  -H 'Authorization: Bearer xxx' \\`,
      `  '${url}'`,
    ].join('\n');
    alt.push(bad);
  }

  return [primary, ...alt];
}

function sampleDomain(d?: Record<string, CondVal>) {
  if (!d) return {};
  const out: Record<string, any> = {};
  for (const [k, cond] of Object.entries(d)) out[k] = sampleValue(cond);
  return out;
}

function sampleHeaders(d?: Record<string, CondVal>) {
  const raw = sampleDomain(d);
  if (
    d?.authorization &&
    typeof d.authorization === 'object' &&
    '$ne' in d.authorization
  ) {
    delete raw.authorization;
  }
  return raw;
}

function sampleValue(cond: CondVal) {
  if (cond && typeof cond === 'object' && !Array.isArray(cond)) {
    const c: any = cond;
    if ('$eq' in c) return c.$eq;
    if ('$in' in c && Array.isArray(c.$in) && c.$in.length) return c.$in[0];
    if ('$regex' in c) return 'regex-match';
    if ('$ne' in c) return `${c.$ne}123`;
    if ('$exists' in c) return c.$exists ? 'exists' : undefined;
    return 'value';
  }
  return cond;
}

function safeJson(s: string, fb: any) {
  try {
    return JSON.parse(s || '{}');
  } catch {
    return fb;
  }
}
