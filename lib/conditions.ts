type Ctx = {
  params: Record<string, string>;
  query: Record<string, string>;
  headers: Record<string, string>;
  body: any;
};

type CondVal =
  | string
  | number
  | boolean
  | { $eq?: any; $ne?: any; $in?: any[]; $regex?: string; $exists?: boolean };

type When = {
  params?: Record<string, CondVal>;
  query?: Record<string, CondVal>;
  headers?: Record<string, CondVal>;
  body?: Record<string, CondVal>;
};

export function matchWhen(raw: string, ctx: Ctx): boolean {
  let when: When = {};
  try {
    when = JSON.parse(raw || '{}');
  } catch {
    return false;
  }

  const domains: (keyof When)[] = ['params', 'query', 'headers', 'body'];
  for (const d of domains) {
    const rules = when[d];
    if (!rules) continue;
    for (const [k, v] of Object.entries(rules)) {
      const actualSource =
        d === 'headers' ? lowerKeys(ctx.headers) : (ctx[d] as any) || {};
      const actual = actualSource[d === 'headers' ? k.toLowerCase() : k];
      if (!cmp(actual, v)) return false;
    }
  }
  return true;
}

function cmp(actual: any, cond: CondVal): boolean {
  if (cond && typeof cond === 'object' && !Array.isArray(cond)) {
    if ('$exists' in cond) {
      const should = !!(cond as any)['$exists'];
      const exists = typeof actual !== 'undefined';
      if (should !== exists) return false;
    }
    if ('$eq' in cond && actual != (cond as any)['$eq']) return false;
    if ('$ne' in cond && actual == (cond as any)['$ne']) return false;
    if ('$in' in cond) {
      const arr = (cond as any)['$in'];
      if (!Array.isArray(arr) || !arr.includes(actual)) return false;
    }
    if ('$regex' in cond) {
      const pat = (cond as any)['$regex'];
      try {
        if (typeof actual !== 'string' || !new RegExp(pat).test(actual))
          return false;
      } catch {
        return false;
      }
    }
    return true;
  }
  return actual == cond;
}

function lowerKeys(obj: Record<string, string> = {}) {
  if (!obj) return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj)) out[k.toLowerCase()] = v;
  return out;
}
