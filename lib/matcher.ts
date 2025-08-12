export type Match = { ok: boolean; params: Record<string, string> };

export function matchPath(pattern: string, pathname: string): Match {
  const pat = pattern
    .replace(/\/+/g, '/')
    .replace(/\*/g, '(.*)')
    .replace(/:([A-Za-z0-9_]+)/g, '(?<$1>[^/]+)');
  const re = new RegExp(`^${pat}$`);
  const m = pathname.match(re);
  if (!m) return { ok: false, params: {} };
  const params: Record<string, string> = {};
  // @ts-ignore
  if (m.groups) Object.assign(params, m.groups);
  return { ok: true, params };
}
