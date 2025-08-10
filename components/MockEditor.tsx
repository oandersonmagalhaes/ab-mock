"use client";

import { useEffect, useState } from "react";
import { CodeEditor } from "./CodeEditor";
import { RuleEditor } from "./RuleEditor";

export function MockEditor({ env, mock, onSaved, onDeleted }: { env: string; mock: any; onSaved: () => void; onDeleted: () => void }) {
  const [form, setForm] = useState(mock);
  const [etag, setEtag] = useState<string | undefined>(undefined);
  const [rules, setRules] = useState<any[]>(mock.rules || []);

  // carrega detalhes (inclui rules) quando muda o mock.id
  const loadDetails = async () => {
    const res = await fetch(`/api/admin/mocks/${mock.id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setForm(data);
      setRules(data.rules || []);
      setEtag(res.headers.get("etag") || undefined);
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
    window.addEventListener("mock-save", handler as EventListener);
    return () => window.removeEventListener("mock-save", handler as EventListener);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, etag]);

  const save = async () => {
    try {
      JSON.parse(form.headersJson || "{}");
    } catch {
      alert("Headers precisam ser JSON válido.");
      return;
    }

    const res = await fetch(`/api/admin/mocks/${mock.id}`, {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        ...(etag ? { "if-match": etag } : {}),
      },
      body: JSON.stringify(form),
    });
    if (res.status === 409) {
      alert("Conflito de versão: recarregando...");
      await loadDetails();
      return;
    }
    setEtag(res.headers.get("etag") || undefined);
    if (res.ok) onSaved();
  };

  const del = async () => {
    if (!confirm("Deseja remover este mock?")) return;
    const res = await fetch(`/api/admin/mocks/${mock.id}`, { method: "DELETE" });
    if (res.ok) onDeleted();
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <input className="bg-zinc-900 border border-zinc-700 rounded px-3 py-2" value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value.toUpperCase() })} />
        <input className="bg-zinc-900 border border-zinc-700 rounded px-3 py-2" value={form.path} onChange={(e) => setForm({ ...form, path: e.target.value })} />
        <input type="number" className="bg-zinc-900 border border-zinc-700 rounded px-3 py-2" value={form.status} onChange={(e) => setForm({ ...form, status: parseInt(e.target.value, 10) })} />
        <input type="number" className="bg-zinc-900 border border-zinc-700 rounded px-3 py-2" value={form.delayMs} onChange={(e) => setForm({ ...form, delayMs: parseInt(e.target.value, 10) || 0 })} />
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.enabled} onChange={(e) => setForm({ ...form, enabled: e.target.checked })} />
          <span>Ativo</span>
        </label>
      </div>

      <div>
        <div className="text-sm mb-1 opacity-75">Headers (JSON)</div>
        <CodeEditor storageKey={`headers:${mock.id}`} language="json" height={160} value={form.headersJson} onChange={(v) => setForm({ ...form, headersJson: v })} />
      </div>

      <div className="mt-6 space-y-2">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-medium">Regras (ordem importa)</h3>
          <button
            className="ml-auto bg-zinc-800 border border-zinc-700 rounded px-3 py-1 text-sm"
            onClick={async () => {
              const res = await fetch(`/api/admin/mocks/${mock.id}/rules`, {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                  name: "Nova regra",
                  whenJson: "{}",
                  status: 200,
                  delayMs: 0,
                  headersJson: '{"content-type":"application/json"}',
                  bodyTemplate: '{"ok":true}',
                  enabled: true,
                }),
              });
              if (!res.ok) {
                const err = await res.text().catch(() => "");
                alert("Falha ao criar regra: " + err);
                return;
              }
              // atualiza localmente sem depender do pai
              await loadDetails();
              onSaved();
            }}
          >
            + Adicionar regra
          </button>
        </div>

        <div onDragOver={(e) => e.preventDefault()} className="space-y-3">
          {rules.map((r: any, idx: number) => (
            <div
              key={r.id}
              draggable
              onDragStart={(e) => e.dataTransfer.setData("text/plain", String(idx))}
              onDrop={async (e) => {
                const from = parseInt(e.dataTransfer.getData("text/plain"), 10);
                const to = idx;
                if (Number.isNaN(from) || from === to) return;
                const arr = [...rules];
                const [moved] = arr.splice(from, 1);
                arr.splice(to, 0, moved);
                setRules(arr); // otimista

                const res = await fetch("/api/admin/rules/reorder", {
                  method: "POST",
                  headers: { "content-type": "application/json" },
                  body: JSON.stringify({ routeId: mock.id, order: arr.map((x: any) => x.id) }),
                });
                if (!res.ok) alert("Falha ao reordenar regras");
                await loadDetails();
                onSaved();
              }}
            >
              <RuleEditor
                rule={r}
                onChange={async (nr) => {
                  setRules((prev) => prev.map((x) => (x.id === r.id ? nr : x))); // otimista
                  const res = await fetch(`/api/admin/rules/${r.id}`, {
                    method: "PATCH",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify(nr),
                  });
                  if (!res.ok) alert("Falha ao salvar a regra");
                  await loadDetails();
                  onSaved();
                }}
                onDelete={async () => {
                  const res = await fetch(`/api/admin/rules/${r.id}`, { method: "DELETE" });
                  if (!res.ok) alert("Falha ao excluir a regra");
                  await loadDetails();
                  onSaved();
                }}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <button onClick={save} className="bg-emerald-600 hover:bg-emerald-700 rounded px-4 py-2">
          Salvar
        </button>
        <button onClick={del} className="bg-red-600 hover:bg-red-700 rounded px-4 py-2">
          Excluir
        </button>
        <a className="ml-auto underline text-zinc-300" target="_blank" href={`/mock/hello?env=${env}`}>
          Testar /mock/...
        </a>
      </div>
    </div>
  );
}
