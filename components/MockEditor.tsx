'use client';

import { useEffect, useState } from 'react';
import { RuleEditor } from './RuleEditor';

export function MockEditor({
  env,
  collectionSlug,
  mock,
  onSaved,
  onDeleted,
}: {
  env: string;
  collectionSlug: string;
  mock: any;
  onSaved: () => void;
  onDeleted: () => void;
}) {
  const [form, setForm] = useState(mock);
  const [etag, setEtag] = useState<string | undefined>(undefined);
  const [rules, setRules] = useState<any[]>(mock.rules || []);
  const [selectedRuleId, setSelectedRuleId] = useState<string | null>(null);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);
  const [dragPos, setDragPos] = useState<'top' | 'bottom' | null>(null);

  function setNiceDragImage(e: React.DragEvent) {
    const node = (e.currentTarget as HTMLElement).cloneNode(
      true
    ) as HTMLElement;
    node.style.cssText = `
    width: ${Math.min((e.currentTarget as HTMLElement).offsetWidth, 560)}px;
    pointer-events: none;
    opacity: 0.9;
    transform: scale(0.98);
    border-radius: 12px;
    box-shadow: 0 10px 30px rgba(0,0,0,.35);
    background: #111827; color: #e5e7eb; padding: 8px;
  `;
    document.body.appendChild(node);
    e.dataTransfer.setDragImage(node, 20, 10);
    setTimeout(() => node.remove(), 0);
  }
  function computeEdge(e: React.DragEvent<HTMLElement>) {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const y = e.clientY - rect.top;
    return y < rect.height / 2 ? 'top' : 'bottom';
  }
  async function persistOrder(newOrderIds: string[]) {
    const res = await fetch('/api/admin/rules/reorder', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ routeId: mock.id, order: newOrderIds }),
    });
    if (!res.ok) alert('Failed to reorder rules');
  }
  // carrega detalhes (inclui rules) quando muda o mock.id
  const loadDetails = async () => {
    const res = await fetch(`/api/admin/mocks/${mock.id}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const data = await res.json();
      setForm(data);
      setRules(data.rules || []);
      setEtag(res.headers.get('etag') || undefined);
    } else {
      // fallback: mantém o que veio por props
      setForm(mock);
      setRules(mock.rules || []);
    }
  };

  useEffect(() => {
    loadDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mock?.id]);

  // atalhos de save vindos do Monaco (Ctrl/Cmd+S)
  useEffect(() => {
    const handler = () => save();
    window.addEventListener('mock-save', handler as EventListener);
    return () =>
      window.removeEventListener('mock-save', handler as EventListener);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, etag]);

  const save = async () => {
    try {
      JSON.parse(form.headersJson || '{}');
    } catch {
      alert('Headers must be valid JSON.');
      return;
    }

    const res = await fetch(`/api/admin/mocks/${mock.id}`, {
      method: 'PATCH',
      headers: {
        'content-type': 'application/json',
        ...(etag ? { 'if-match': etag } : {}),
      },
      body: JSON.stringify(form),
    });
    if (res.status === 409) {
      alert('Version conflict: reloading...');
      await loadDetails();
      return;
    }
    setEtag(res.headers.get('etag') || undefined);
    if (res.ok) onSaved();
  };

  const del = async () => {
    if (!confirm('Deseja remover este mock?')) return;
    const res = await fetch(`/api/admin/mocks/${mock.id}`, {
      method: 'DELETE',
    });
    if (res.ok) onDeleted();
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <select
          className="bg-zinc-900 border border-zinc-700 rounded px-3 py-2"
          value={form.method}
          onChange={e => setForm({ ...form, method: e.target.value })}
        >
          <option value="GET">GET</option>
          <option value="POST">POST</option>
          <option value="PUT">PUT</option>
          <option value="PATCH">PATCH</option>
          <option value="DELETE">DELETE</option>
          <option value="HEAD">HEAD</option>
          <option value="OPTIONS">OPTIONS</option>
        </select>
        <input
          className="bg-zinc-900 border border-zinc-700 rounded px-3 py-2"
          value={form.path}
          onChange={e => setForm({ ...form, path: e.target.value })}
        />
      </div>

      <div className="mt-6 space-y-2">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-medium">Responses/Rules</h3>
          <button
            className="ml-auto bg-zinc-800 border border-zinc-700 rounded px-3 py-1 text-sm"
            onClick={async () => {
              const res = await fetch(`/api/admin/mocks/${mock.id}/rules`, {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({
                  name: 'Nova regra',
                  whenJson: '{}',
                  status: 200,
                  delayMs: 0,
                  headersJson: '{"content-type":"application/json"}',
                  bodyTemplate: '{"ok":true}',
                  enabled: true,
                }),
              });
              if (!res.ok) {
                const err = await res.text().catch(() => '');
                alert('Falha ao criar regra: ' + err);
                return;
              }
              await loadDetails();
              onSaved();
            }}
          >
            + Adicionar regra
          </button>
        </div>

        <div onDragOver={e => e.preventDefault()} className="space-y-3">
          {(rules || []).map((r: any, idx: number) => {
            const isDragging = dragFrom === idx;
            const showTop = dragOver === idx && dragPos === 'top';
            const showBottom = dragOver === idx && dragPos === 'bottom';

            return (
              <div
                key={r.id}
                className={`relative transition-transform ${isDragging ? 'opacity-60 scale-[0.99]' : ''}`}
                draggable
                onDragStart={e => {
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', String(idx));
                  setDragFrom(idx);
                  setNiceDragImage(e);
                }}
                onDragEnd={() => {
                  setDragFrom(null);
                  setDragOver(null);
                  setDragPos(null);
                }}
                onDragOver={e => {
                  e.preventDefault();
                  setDragOver(idx);
                  setDragPos(computeEdge(e));
                  e.dataTransfer.dropEffect = 'move';
                }}
                onDragLeave={() => {
                  setDragOver(null);
                  setDragPos(null);
                }}
                onDrop={async e => {
                  const from = parseInt(
                    e.dataTransfer.getData('text/plain'),
                    10
                  );
                  const edge = dragPos || 'bottom';
                  let to = idx + (edge === 'bottom' ? 1 : 0);
                  if (Number.isNaN(from) || from === to || from + 1 === to) {
                    setDragFrom(null);
                    setDragOver(null);
                    setDragPos(null);
                    return;
                  }
                  const arr = [...rules];
                  const [moved] = arr.splice(from, 1);
                  if (from < to) to = to - 1;
                  arr.splice(to, 0, moved);
                  setRules(arr);

                  await persistOrder(arr.map((x: any) => x.id));
                  await loadDetails();
                  onSaved();

                  setDragFrom(null);
                  setDragOver(null);
                  setDragPos(null);
                }}
              >
                {showTop && (
                  <div className="absolute -top-[6px] left-0 right-0 h-0.5 bg-emerald-500 rounded" />
                )}
                {showBottom && (
                  <div className="absolute -bottom-[6px] left-0 right-0 h-0.5 bg-emerald-500 rounded" />
                )}

                <RuleEditor
                  rule={r}
                  env={env}
                  collectionSlug={collectionSlug}
                  routeMethod={form.method}
                  routePath={form.path}
                  selected={selectedRuleId === r.id}
                  onSelect={() =>
                    setSelectedRuleId(selectedRuleId === r.id ? null : r.id)
                  }
                  onChange={async nr => {
                    setRules(prev => prev.map(x => (x.id === r.id ? nr : x))); // otimista
                    const res = await fetch(`/api/admin/rules/${r.id}`, {
                      method: 'PATCH',
                      headers: { 'content-type': 'application/json' },
                      body: JSON.stringify(nr),
                    });
                    if (!res.ok) alert('Falha ao salvar a regra');
                    await loadDetails();
                    onSaved();
                  }}
                  onDelete={async () => {
                    const res = await fetch(`/api/admin/rules/${r.id}`, {
                      method: 'DELETE',
                    });
                    if (!res.ok) alert('Falha ao excluir a regra');
                    await loadDetails();
                    onSaved();
                  }}
                />
              </div>
            );
          })}

          {Boolean(rules?.length) && (
            <div
              className="h-6 relative"
              onDragOver={e => {
                e.preventDefault();
                setDragOver(rules.length - 1);
                setDragPos('bottom');
              }}
              onDrop={async e => {
                const from = parseInt(e.dataTransfer.getData('text/plain'), 10);
                if (Number.isNaN(from) || from === rules.length - 1) return;
                const arr = [...rules];
                const [moved] = arr.splice(from, 1);
                arr.push(moved);
                setRules(arr);
                await persistOrder(arr.map((x: any) => x.id));
                await loadDetails();
                onSaved();
                setDragFrom(null);
                setDragOver(null);
                setDragPos(null);
              }}
            >
              {dragPos === 'bottom' && dragOver === rules.length - 1 && (
                <div className="absolute inset-x-0 bottom-0 h-0.5 bg-emerald-500 rounded" />
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-2 justify-center">
        <button
          onClick={save}
          className="bg-emerald-600 hover:bg-emerald-700 rounded px-4 py-2"
        >
          Save
        </button>
        <button
          onClick={del}
          className="bg-red-600 hover:bg-red-700 rounded px-4 py-2"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
