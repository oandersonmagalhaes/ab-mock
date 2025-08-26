'use client';

import { useEffect, useState } from 'react';
import { RuleEditor } from './RuleEditor';
import Loading from './Loading';
import Card from './Card';

export function MockEditor({
  collectionId,
  mock,
  onSaved,
  onDeleted,
}: {
  collectionId: string;
  mock: any;
  onSaved: () => void;
  onDeleted: () => void;
}) {
  const [form, setForm] = useState(mock);
  const [isSaving, setIsSaving] = useState(false);
  const [etag, setEtag] = useState<string | undefined>(undefined);
  const [rules, setRules] = useState<any[]>(mock.rules || []);
  const [selectedRuleId, setSelectedRuleId] = useState<string | null>(null);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);
  const [dragPos, setDragPos] = useState<'top' | 'bottom' | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingNewRule, setIsLoadingNewRule] = useState(false);
  const [isUnauthorized, setIsUnauthorized] = useState(false);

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

  const loadDetails = async () => {
    const res = await fetch(`/api/admin/mocks/${mock.id}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const data = await res.json();
      setForm(data);
      const rules = await fetch(`/api/admin/mocks/${mock.id}/rules`, {
        cache: 'no-store',
      });
      if (rules.ok) {
        const rulesData = await rules.json();
        setRules(rulesData);
      }
      setEtag(res.headers.get('etag') || undefined);
    } else {
      if (res.status === 401 || res.status === 403) {
        setIsUnauthorized(true);
      } else {
        alert('Failed to load mock details: ' + res.statusText);
      }
      setForm(mock);
    }
  };

  useEffect(() => {
    if (!rules.find(v => v.id === selectedRuleId)) {
      setSelectedRuleId(rules[0]?.id || null);
    }
  }, [rules, selectedRuleId]);

  useEffect(() => {
    setIsLoading(true);
    loadDetails().finally(() => setIsLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mock?.id]);

  useEffect(() => {
    const handler = () => save();
    window.addEventListener('mock-save', handler as EventListener);
    return () =>
      window.removeEventListener('mock-save', handler as EventListener);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, etag]);

  const save = async () => {
    setIsSaving(true);
    try {
      JSON.parse(form.headersJson || '{}');
    } catch {
      alert('Headers must be valid JSON.');
      setIsSaving(false);
      return;
    }
    console.log(JSON.stringify(form));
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
      setIsSaving(false);
      return;
    }
    setEtag(res.headers.get('etag') || undefined);
    if (res.ok) onSaved();
    setIsSaving(false);
  };

  const del = async () => {
    if (!confirm(`Do you want remove "${form.path}"?`)) return;
    const res = await fetch(`/api/admin/mocks/${mock.id}`, {
      method: 'DELETE',
    });
    if (res.ok) onDeleted();
  };

  return isUnauthorized ? (
    <div>You are not authorized to view this mock.</div>
  ) : (
    <div className="space-y-3">
      {isLoading ? (
        <div className="animate-pulse space-y-3 mb-3">
          <div className="grid grid-cols-12 gap-4">
            <div className="h-10 bg-white/20 rounded-md col-span-6"></div>
            <div className="h-10 bg-white/20 rounded-md col-span-6"></div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <select
            className="w-full px-3 py-2 border border-zinc-700 rounded-md bg-zinc-800/50 text-white placeholder-zinc-400 focus:outline-none  focus:outline-emerald-700"
            value={form.method}
            onChange={e => {
              setForm({ ...form, method: e.target.value });
            }}
            onBlur={() => {
              save();
            }}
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
            className="w-full px-3 py-2 border border-zinc-700 rounded-md bg-zinc-800/50 text-white placeholder-zinc-400 focus:outline-none  focus:outline-emerald-700"
            value={form.path}
            onChange={e => setForm({ ...form, path: e.target.value })}
            onBlur={() => {
              save();
            }}
          />
        </div>
      )}

      <div className="mt-6 space-y-2">
        {isLoading ? (
          <Card>
            <div className="animate-pulse space-y-3 mb-3">
              <div className="grid grid-cols-12 gap-4">
                <div className="h-10 bg-white/20 rounded-md col-span-1"></div>
                <div className="h-10 bg-white/20 rounded-md col-span-8"></div>
                <div className="h-10 bg-white/20 rounded-md col-span-1"></div>
                <div className="h-10 bg-white/20 rounded-md col-span-1"></div>
                <div className="h-10 bg-white/20 rounded-md col-span-1"></div>
              </div>

              <div className="grid grid-cols-12 gap-4">
                <div className="h-10 bg-white/20 rounded-md col-span-2"></div>
                <div className="h-10 bg-white/20 rounded-md col-span-2"></div>
                <div className="h-10 bg-white/20 rounded-md col-span-2"></div>
              </div>
              <div className="h-40 bg-white/20 rounded-md w-1/1"></div>
            </div>
          </Card>
        ) : (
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
                    collectionId={collectionId}
                    routeMethod={form.method}
                    routePath={form.path}
                    selected={selectedRuleId === r.id}
                    onSelect={() =>
                      setSelectedRuleId(selectedRuleId === r.id ? null : r.id)
                    }
                    index={idx}
                    onChange={async nr => {
                      setRules(prev => prev.map(x => (x.id === r.id ? nr : x)));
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
                      if (!res.ok) alert('Failed to delete rule');
                      await loadDetails();
                      onSaved();
                    }}
                  />
                </div>
              );
            })}
            {isLoadingNewRule && (
              <div className="inset-0 flex items-center justify-center">
                <Card>
                  <div className="animate-pulse space-y-3">
                    <div className="grid grid-cols-12 gap-4">
                      <div className="h-10 bg-white/20 rounded-md col-span-1"></div>
                      <div className="h-10 bg-white/20 rounded-md col-span-8"></div>
                      <div className="h-10 bg-white/20 rounded-md col-span-1"></div>
                      <div className="h-10 bg-white/20 rounded-md col-span-1"></div>
                      <div className="h-10 bg-white/20 rounded-md col-span-1"></div>
                    </div>
                  </div>
                </Card>
              </div>
            )}
            {Boolean(rules?.length) && (
              <>
                <div
                  className="relative"
                  onDragOver={e => {
                    e.preventDefault();
                    setDragOver(rules.length - 1);
                    setDragPos('bottom');
                  }}
                  onDrop={async e => {
                    const from = parseInt(
                      e.dataTransfer.getData('text/plain'),
                      10
                    );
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
                <div className="flex items-center mb-4">
                  <button
                    className="ml-auto bg-zinc-800 border border-zinc-700 rounded px-3 py-1 text-sm w-full h-10"
                    onClick={async () => {
                      setIsLoadingNewRule(true);
                      const res = await fetch(
                        `/api/admin/mocks/${mock.id}/rules`,
                        {
                          method: 'POST',
                          headers: { 'content-type': 'application/json' },
                          body: JSON.stringify({
                            name: `New rule ${rules.length + 1}`,
                            whenJson: '{}',
                            status: 200,
                            delayMs: 0,
                            headersJson: '{"content-type":"application/json"}',
                            bodyTemplate: '{"ok":true}',
                            enabled: true,
                          }),
                        }
                      );
                      if (!res.ok) {
                        const err = await res.text().catch(() => '');
                        alert('Failed to create new rule: ' + err);
                        return;
                      }
                      await loadDetails();
                      setIsLoadingNewRule(false);
                      onSaved();
                    }}
                  >
                    + Add New rule
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {!isLoading && (
        <div className="flex gap-2 justify-center">
          <button
            onClick={isSaving ? undefined : save}
            className={`bg-emerald-600 hover:bg-emerald-700 rounded px-4 py-2 ${isSaving && 'opacity-50 cursor-not-allowed'}`}
          >
            <span className="inline-flex items-center gap-2">
              {isSaving ? (
                <>
                  <Loading size={3} />
                  <span>SAVING...</span>
                </>
              ) : (
                <span>SAVE</span>
              )}
            </span>
          </button>
          <button
            onClick={del}
            className="bg-red-600/10 border border-red-900 backdrop-blur hover:bg-red-600/20 hover:border-red-600 rounded p-2"
            aria-label="Delete"
            title="Delete"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-red-500"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673A2.25 2.25 0 0 1 15.917 21.75H8.083a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201V5.25m7.5 0a48.667 48.667 0 0 0-7.5 0"
              />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
