// Gera um ou mais cURLs para "acionar" a regra selecionada
type CondVal = string | number | boolean | { $eq?: any; $ne?: any; $in?: any[]; $regex?: string; $exists?: boolean };

export function buildCurlExamples(opts: {
  baseUrl?: string; // ex: http://localhost:3000
  method: string; // ex: GET
  path: string; // ex: /sbm/:id/bookings
  whenJson: string; // JSON com condições
}): string[] {
  const { baseUrl = "http://localhost:3000", method } = opts;
  const when = safeJson(opts.whenJson, {}) as any;
  const params: Record<string, any> = sampleDomain(when.params);
  const query: Record<string, any> = sampleDomain(when.query);
  const headers: Record<string, any> = sampleHeaders(when.headers);

  // monta path com :params
  let path = opts.path;
  path = path.replace(/:([A-Za-z0-9_]+)/g, (_, k) => encodeURIComponent(params?.[k] ?? `sample-${k}`));

  // querystring
  const qs = new URLSearchParams({ ...Object.fromEntries(Object.entries(query).map(([k, v]) => [k, String(v)])) }).toString();
  const url = `${baseUrl}/mock${path}${qs ? `?${qs}` : ""}`;

  const lines = [`curl -i \\`, `  -X ${method.toUpperCase()} \\`];

  // headers
  Object.entries(headers).forEach(([k, v]) => lines.push(`  -H '${k}: ${v}' \\`));

  // corpo (se houver condições em body, gera um JSON mínimo)
  const body = sampleDomain(when.body);
  if (body && Object.keys(body).length > 0 && ["POST", "PUT", "PATCH"].includes(method.toUpperCase())) {
    if (!headers["Content-Type"] && !headers["content-type"]) {
      lines.push(`  -H 'Content-Type: application/json' \\`);
    }
    lines.push(`  --data '${JSON.stringify(body)}' \\`);
  }

  lines.push(`  '${url}'`);
  const primary = lines.join("\n");

  // se a regra for "auth != Bearer 123", também gera um exemplo alternativo com header inválido explícito
  const alt: string[] = [];
  const authCond = when?.headers?.authorization as CondVal | undefined;
  if (authCond && typeof authCond === "object" && "$ne" in authCond) {
    const authBad = (authCond as any)["$ne"];
    const bad = [`curl -i \\`, `  -X ${method.toUpperCase()} \\`, `  -H 'Authorization: ${typeof authBad === "string" ? "Bearer xxx" : "Bearer something"}' \\`, `  '${url}'`].join("\n");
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
  // Por padrão, não envia 'authorization' quando a condição é "$ne"
  if (d?.authorization && typeof d.authorization === "object" && "$ne" in d.authorization) {
    delete raw.authorization;
  }
  return raw;
}

function sampleValue(cond: CondVal) {
  if (cond && typeof cond === "object" && !Array.isArray(cond)) {
    const c: any = cond;
    if ("$eq" in c) return c.$eq;
    if ("$in" in c && Array.isArray(c.$in) && c.$in.length) return c.$in[0];
    if ("$regex" in c) return "regex-match";
    if ("$ne" in c) return typeof c.$ne === "string" ? `${c.$ne}-other` : "other";
    if ("$exists" in c) return c.$exists ? "exists" : undefined;
    return "value";
  }
  return cond;
}

function safeJson(s: string, fb: any) {
  try {
    return JSON.parse(s || "{}");
  } catch {
    return fb;
  }
}
