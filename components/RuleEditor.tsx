"use client";
import { useState } from "react";
import { CodeEditor } from "./CodeEditor";

export function RuleEditor({ rule, onChange, onDelete }: { rule: any; onChange: (r: any) => void; onDelete: () => void }) {
  const [r, setR] = useState(rule);
  const patch = (p: any) => {
    const v = { ...r, ...p };
    setR(v);
    onChange(v);
  };

  return (
    <div className="border border-zinc-700 rounded-xl p-3 bg-zinc-900">
      <div className="flex items-center gap-2">
        <div className="cursor-grab select-none pr-2" title="Arraste para reordenar">
          ⋮⋮
        </div>
        <input className="bg-zinc-950 border border-zinc-700 rounded px-2 py-1 flex-1" placeholder="Nome da regra" value={r.name || ""} onChange={(e) => patch({ name: e.target.value })} />
        <label className="text-sm flex items-center gap-2">
          <input type="checkbox" checked={!!r.enabled} onChange={(e) => patch({ enabled: e.target.checked })} /> Ativa
        </label>
        <button onClick={onDelete} className="text-red-400 hover:underline">
          Excluir
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-3">
        <div>
          <div className="text-xs opacity-70 mb-1">Condição (JSON)</div>
          <CodeEditor storageKey={`rule:when:${r.id}`} language="json" height={140} value={r.whenJson || "{}"} onChange={(v) => patch({ whenJson: v })} />
          <div className="text-[11px] opacity-60 mt-1">Ex.: {'{ "params": {"id":"123"}, "headers":{"authorization":{"$ne":"Bearer 123"}} }'}</div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs opacity-70">
            Status
            <input type="number" className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1" value={r.status ?? 200} onChange={(e) => patch({ status: parseInt(e.target.value, 10) })} />
          </label>
          <label className="text-xs opacity-70">
            Delay (ms)
            <input type="number" className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1" value={r.delayMs ?? 0} onChange={(e) => patch({ delayMs: parseInt(e.target.value, 10) || 0 })} />
          </label>
          <div className="col-span-2">
            <div className="text-xs opacity-70 mb-1">Headers (JSON)</div>
            <CodeEditor storageKey={`rule:hdr:${r.id}`} language="json" height={100} value={r.headersJson || "{}"} onChange={(v) => patch({ headersJson: v })} />
          </div>
        </div>
      </div>

      <div className="mt-3">
        <div className="text-xs opacity-70 mb-1">Body Template (Handlebars)</div>
        <CodeEditor storageKey={`rule:body:${r.id}`} language="handlebars" height={160} value={r.bodyTemplate || "{}"} onChange={(v) => patch({ bodyTemplate: v })} />
      </div>
    </div>
  );
}
