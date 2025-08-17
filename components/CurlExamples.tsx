'use client';
import { useMemo, useState } from 'react';
import { buildCurlExamples, CurlEnv, CurlHttpMethod } from '@/lib/curl';

export function CurlExamples({
  env,
  collectionSlug,
  method,
  path,
  whenJson,
}: {
  env: CurlEnv;
  collectionSlug: string;
  method: CurlHttpMethod;
  path: string;
  whenJson: string;
}) {
  const [copied, setCopied] = useState<number | null>(null);
  const cmds = useMemo(
    () =>
      buildCurlExamples({
        env,
        collectionSlug,
        method,
        path,
        whenJson,
        baseUrl:
          typeof window !== 'undefined'
            ? window.location.origin
            : 'http://localhost:3000',
      }),
    [env, collectionSlug, method, path, whenJson]
  );

  const copy = async (i: number) => {
    await navigator.clipboard.writeText(cmds[i]);
    setCopied(i);
    setTimeout(() => setCopied(null), 1200);
  };

  return (
    <div className="space-y-3">
      {cmds.map((c, i) => (
        <div
          key={i}
          className="border border-zinc-700 rounded-lg overflow-hidden"
        >
          <div className="flex items-center justify-between px-3 py-2 bg-zinc-900">
            <span className="text-sm opacity-80">Example {i + 1}</span>
            <button
              onClick={() => copy(i)}
              className="text-xs px-2 py-1 border border-zinc-600 rounded hover:bg-zinc-800"
            >
              {copied === i ? 'Copiado!' : 'Copiar'}
            </button>
          </div>
          <pre className="p-3 text-xs whitespace-pre-wrap bg-zinc-950">{c}</pre>
        </div>
      ))}
    </div>
  );
}
