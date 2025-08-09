'use client';

import { useEffect, useState } from 'react';
import { MockEditor } from '@/components/MockEditor';

type Mock = {
  id: string; method: string; path: string; status: number; delayMs: number;
  headersJson: string; bodyTemplate: string; enabled: boolean; version: number;
};

export default function Page() {
  const [env, setEnv] = useState('dev');
  const [list, setList] = useState<Mock[]>([]);
  const [sel, setSel] = useState<Mock | null>(null);

  const load = async () => {
    const res = await fetch(`/api/admin/mocks?env=${env}`, { cache: 'no-store' });
    const data = await res.json();
    setList(data);
    if (sel) setSel(data.find((m: Mock) => m.id === sel.id) || null);
  };

  useEffect(() => { load(); }, [env]);

  // SSE realtime
  useEffect(() => {
    const es = new EventSource('/api/rt/stream');
    es.onmessage = () => load();
    return () => es.close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="p-6 max-w-6xl mx-auto">
      <header className="flex items-center gap-4 mb-6">
        <h1 className="text-2xl font-semibold">Mock Admin</h1>
        <select className="bg-zinc-900 border border-zinc-700 rounded px-3 py-2"
                value={env} onChange={e => setEnv(e.target.value)}>
          <option value="dev">dev</option>
          <option value="staging">staging</option>
          <option value="prod">prod</option>
        </select>
        <button className="ml-auto bg-emerald-600 hover:bg-emerald-700 rounded px-4 py-2"
          onClick={async () => {
            const res = await fetch('/api/admin/mocks', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({
                envName: env, method: 'GET', path: '/hello',
                status: 200, delayMs: 0,
                headersJson: '{"content-type":"application/json"}',
                bodyTemplate: '{"msg":"Hello {{env}}","time":"{{now}}"}',
              })
            });
            if (res.ok) load();
          }}>
          Novo mock
        </button>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <aside className="md:col-span-1 space-y-2">
          {list.map(m => (
            <button key={m.id}
              onClick={() => setSel(m)}
              className={`w-full text-left border rounded px-3 py-2 ${sel?.id===m.id?'border-emerald-500':'border-zinc-700'} hover:border-zinc-500`}>
              <div className="text-sm opacity-75">{m.method} · {m.status}</div>
              <div className="font-mono truncate">{m.path}</div>
            </button>
          ))}
        </aside>

        <section className="md:col-span-2">
          {sel ? (
            <MockEditor key={sel.id} env={env} mock={sel} onSaved={load} onDeleted={() => { setSel(null); load(); }} />
          ) : (
            <div className="text-zinc-400">Selecione um mock para editar</div>
          )}
        </section>
      </section>
    </main>
  );
}
