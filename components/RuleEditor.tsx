'use client';
import { useState } from 'react';
import { CodeEditor } from './CodeEditor';
import { Tabs } from './Tabs';
import { CurlExamples } from './CurlExamples';

export function RuleEditor({
  rule,
  routeMethod,
  routePath,
  env,
  collectionSlug,
  selected,
  onSelect,
  onChange,
  onDelete,
}: {
  rule: any;
  routeMethod: string;
  routePath: string;
  env: string;
  collectionSlug: string;
  selected: boolean;
  onSelect: () => void;
  onChange: (r: any) => void;
  onDelete: () => void;
}) {
  const [r, setR] = useState(rule);
  const patch = (p: any) => {
    const v = { ...r, ...p };
    setR(v);
    onChange(v);
  };

  return (
    <div
      className={`border border-zinc-700 rounded-xl ${selected ? 'bg-zinc-900' : 'bg-zinc-950'}`}
    >
      <div
        className="flex items-center gap-2 px-3 py-2 cursor-pointer select-none"
        title="Clique para expandir/contrair. Arraste para reordenar."
        onClick={onSelect}
        draggable={false}
      >
        <div className="cursor-grab pr-2 text-zinc-500">⋮⋮</div>
        <input
          className="bg-transparent border border-zinc-700 rounded px-2 py-1 flex-1"
          value={r.name || ''}
          onChange={e => patch({ name: e.target.value })}
          onClick={e => e.stopPropagation()}
          placeholder="Nome da regra"
        />
        <span className="text-xs px-2 py-1 rounded border border-zinc-700">
          order: {r.order ?? '—'}
        </span>
        <label
          className="text-xs flex items-center gap-2 ml-2"
          onClick={e => e.stopPropagation()}
        >
          <input
            type="checkbox"
            checked={!!r.enabled}
            onChange={e => patch({ enabled: e.target.checked })}
          />
          Ativa
        </label>
        <button
          onClick={e => {
            e.stopPropagation();
            onDelete();
          }}
          className="ml-2 text-red-400 hover:underline"
        >
          Excluir
        </button>
      </div>

      {/* Conteúdo expandido em abas */}
      {selected && (
        <div className="p-3 pt-0">
          <Tabs
            tabs={[
              {
                label: 'Rules',
                content: (
                  <div>
                    <div className="text-xs opacity-70 mb-1">Rules (JSON)</div>
                    <CodeEditor
                      storageKey={`rule:when:${r.id}`}
                      language="json"
                      height={160}
                      value={r.whenJson || '{}'}
                      onChange={v => patch({ whenJson: v })}
                    />
                    <div className="text-[11px] opacity-60 mt-1">
                      Ex.:{' '}
                      {
                        '{ "params": {"id":"123"}, "headers":{"authorization":{"$ne":"Bearer 123"}} }'
                      }
                    </div>
                  </div>
                ),
              },
              {
                label: 'Response',
                content: (
                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs opacity-70">
                      Status
                      <input
                        type="number"
                        className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1"
                        value={r.status ?? 200}
                        onChange={e =>
                          patch({ status: parseInt(e.target.value, 10) })
                        }
                      />
                    </label>
                    <label className="text-xs opacity-70">
                      Delay (ms)
                      <input
                        type="number"
                        className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1"
                        value={r.delayMs ?? 0}
                        onChange={e =>
                          patch({ delayMs: parseInt(e.target.value, 10) || 0 })
                        }
                      />
                    </label>
                    <div className="col-span-2">
                      <div className="text-xs opacity-70 mb-1">
                        Headers (JSON)
                      </div>
                      <CodeEditor
                        storageKey={`rule:hdr:${r.id}`}
                        language="json"
                        height={120}
                        value={r.headersJson || '{}'}
                        onChange={v => patch({ headersJson: v })}
                      />
                    </div>
                    <div className="col-span-2">
                      <div className="text-xs opacity-70 mb-1">
                        Body Template (Handlebars)
                      </div>
                      <CodeEditor
                        storageKey={`rule:body:${r.id}`}
                        language="handlebars"
                        height={180}
                        value={r.bodyTemplate || '{}'}
                        onChange={v => patch({ bodyTemplate: v })}
                      />
                    </div>
                  </div>
                ),
              },
              {
                label: 'cURL',
                content: (
                  <CurlExamples
                    env={env}
                    collectionSlug={collectionSlug}
                    method={routeMethod}
                    path={routePath}
                    whenJson={r.whenJson || '{}'}
                  />
                ),
              },
            ]}
          />
        </div>
      )}
    </div>
  );
}
