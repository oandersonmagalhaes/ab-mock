'use client';

import { useEffect, useState, useCallback } from 'react';
import { MockEditor } from '@/components/MockEditor';
import Link from 'next/link';
import { useParams } from 'next/navigation';

type Mock = {
  id: string;
  method: string;
  path: string;
  status: number;
  delayMs: number;
  headersJson: string;
  bodyTemplate: string;
  enabled: boolean;
  version: number;
};

export default function CollectionPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const [env] = useState('dev');
  const [isLoading, setIsLoading] = useState(true);

  const [list, setList] = useState<Mock[]>([]);
  const [sel, setSel] = useState<Mock | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/admin/mocks?env=${env}&collection=${slug}`,
        { cache: 'no-store' }
      );
      const data = await res.json();
      const mocksList = Array.isArray(data) ? data : [];
      setList(mocksList);
      setSel(currentSel =>
        currentSel
          ? mocksList.find((m: Mock) => m.id === currentSel.id) || null
          : mocksList[0] || null
      );
      setIsLoading(false);
    } catch (error) {
      console.error('Failed to load mocks:', error);
      setList([]);
      setSel(null);
      setIsLoading(false);
    }
  }, [env, slug]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const es = new EventSource('/api/rt/stream');
    es.onmessage = () => load();
    return () => es.close();
  }, [load]);

  return (
    <main className="p-6 max-w-6xl mx-auto">
      <header className="flex items-center gap-4 mb-6">
        <Link href="/" className="text-zinc-400 hover:text-zinc-200">
          ← Collections
        </Link>
        <h1 className="text-2xl font-semibold">
          <span className="text-emerald-400 cursor-default">{slug}</span>
        </h1>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <aside className="md:col-span-1 space-y-2">
          {isLoading ? (
            <div className="flex items-center justify-center py-4">
              <svg
                className="mr-3 -ml-1 size-5 animate-spin text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              <span className="sr-only">Loading...</span>
            </div>
          ) : (
            <>
              <button
                className="w-full text-left border border-zinc-700 rounded px-3 py-2 hover:border-zinc-500 bg-zinc-800/50"
                onClick={async () => {
                  setIsLoading(true);
                  setSel(null);
                  const res = await fetch('/api/admin/mocks', {
                    method: 'POST',
                    headers: { 'content-type': 'application/json' },
                    body: JSON.stringify({
                      envName: env,
                      collectionSlug: slug,
                      method: 'GET',
                      path: '/hello',
                      status: 200,
                      delayMs: 0,
                      headersJson: '{"content-type":"application/json"}',
                      bodyTemplate: '',
                    }),
                  });
                  if (res.ok) load();
                }}
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-emerald-400/10 border border-emerald-400/30 p-1 flex items-center justify-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      className="h-5 w-5 text-emerald-400 flex-shrink-0"
                      aria-hidden="true"
                    >
                      <path
                        fill="currentColor"
                        d="M12 4a1 1 0 0 1 1 1v6h6a1 1 0 1 1 0 2h-6v6a1 1 0 1 1-2 0v-6H5a1 1 0 1 1 0-2h6V5a1 1 0 0 1 1-1z"
                      />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm opacity-75">
                      Click here to add a new request
                    </div>
                    <div className="font-mono truncate">NEW MOCK</div>
                  </div>
                </div>
              </button>
              <hr className="border-zinc-700 mt-3 mb-3" />
              {list.map(m => (
                <button
                  key={m.id}
                  onClick={() => setSel(m)}
                  className={`w-full text-left border rounded px-3 py-2 ${sel?.id === m.id ? 'border-emerald-500 hover:border-emerald-300' : 'border-zinc-700 hover:border-zinc-500'} `}
                >
                  <div className="text-sm opacity-75">{m.method}</div>
                  <div className="font-mono truncate">{m.path}</div>
                </button>
              ))}
            </>
          )}
        </aside>

        <section className="md:col-span-2">
          {sel ? (
            <MockEditor
              env={env}
              mock={sel}
              collectionSlug={slug}
              onSaved={load}
              onDeleted={() => {
                setSel(null);
                load();
              }}
            />
          ) : isLoading ? (
            <div className="flex items-center justify-center py-4">
              <svg
                className="mr-3 -ml-1 size-5 animate-spin text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              <span className="sr-only">Loading...</span>
            </div>
          ) : (
            <div className="text-zinc-400">Select a mock to edit</div>
          )}
        </section>
      </section>
    </main>
  );
}
