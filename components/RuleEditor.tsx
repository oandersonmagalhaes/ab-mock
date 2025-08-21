'use client';
import { useState } from 'react';
import { CodeEditor } from './CodeEditor';
import { Tabs } from './Tabs';
import { CurlExamples } from './CurlExamples';
import { CurlHttpMethod } from '@/lib/curl';
import { FiAnchor } from 'react-icons/fi';

export function RuleEditor({
  rule,
  routeMethod,
  routePath,
  collectionId,
  selected,
  index,
  onSelect,
  onChange,
  onDelete,
}: {
  rule: any;
  routeMethod: string;
  routePath: string;
  collectionId: string;
  selected: boolean;
  index: number;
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
      className={`border rounded-xl bg-zinc-800/50 backdrop-blur ${selected ? ' border-emerald-900' : ' border-zinc-700'}`}
    >
      <div
        className={`flex items-center gap-2 px-3 py-2 cursor-pointer select-none ${r.enabled ? 'opacity-100' : 'opacity-50'}`}
        title="Click to expand/collapse. Drag to reorder."
        onClick={onSelect}
        draggable={false}
      >
        <div className="cursor-grab pr-2 text-zinc-500">⋮⋮</div>
        <FiAnchor
          title="Proxy Enabled/Disabled"
          className={`text-${r.proxyEnabled && r.proxyURL.length > 0 ? 'emerald' : 'zinc'}-600`}
        />
        <input
          className="bg-transparent border border-zinc-700 focus:outline-emerald-700 rounded px-2 py-1 flex-1"
          value={r.name || ''}
          onChange={e => patch({ name: e.target.value })}
          onClick={e => e.stopPropagation()}
          placeholder="Rule name"
        />
        <div
          className="text-xs flex items-center gap-2 ml-2"
          onClick={e => e.stopPropagation()}
        >
          <button
            type="button"
            role="switch"
            aria-checked={!!r.enabled}
            title={r.enabled ? 'Enabled' : 'Disabled'}
            onClick={e => {
              e.stopPropagation();
              patch({ enabled: !r.enabled });
            }}
            className={`relative inline-flex h-6 w-8 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-600/50 ${
              r.enabled ? 'bg-emerald-600' : 'bg-zinc-700'
            }`}
          >
            <span
              className={`relative inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                r.enabled ? 'translate-x-0' : 'translate-x-3'
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                className={`absolute inset-0 m-auto h-3.5 w-3.5 text-emerald-600 transition-opacity ${
                  r.enabled ? 'opacity-100' : 'opacity-0'
                }`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 6L9 17l-5-5" />
              </svg>
              <svg
                viewBox="0 0 24 24"
                className={`absolute inset-0 m-auto h-3.5 w-3.5 text-zinc-500 transition-opacity ${
                  r.enabled ? 'opacity-0' : 'opacity-100'
                }`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </span>
          </button>
          <span className="select-none inline-block w-16 text-center">
            {r.enabled ? 'Enabled' : 'Disabled'}
          </span>
        </div>
        {index > 0 ? (
          <button
            onClick={e => {
              e.stopPropagation();
              onDelete();
            }}
            className="ml-2 rounded p-1"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-red-600 hover:text-red-400"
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
        ) : (
          <button className="ml-2 rounded p-1" disabled>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-zinc-600 hover:text-zinc-600 cursor-not-allowed"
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
        )}
      </div>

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
                  <>
                    <div className="flex flex-col gap-2 mb-2">
                      <label className="text-xs opacity-70 mr-2 flex cursor-pointer">
                        <input
                          type="checkbox"
                          checked={r.proxyEnabled}
                          onChange={e =>
                            patch({ proxyEnabled: e.target.checked })
                          }
                          className="mr-1"
                        />
                        Enabled Proxy
                      </label>
                      <label
                        className={`text-xs ${r.proxyEnabled ? 'opacity-100' : 'opacity-20'}`}
                      >
                        Proxy
                        <input
                          type="url"
                          className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1"
                          value={r.proxyURL || ''}
                          placeholder="https://example.com"
                          onChange={e => patch({ proxyURL: e.target.value })}
                          disabled={!r.proxyEnabled}
                        />
                      </label>
                    </div>
                    <div
                      className={`${r.proxyEnabled ? 'opacity-20' : 'opacity-100'}`}
                    >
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
                            disabled={r.proxyEnabled}
                          />
                        </label>
                        <label className="text-xs opacity-70">
                          Delay (ms)
                          <input
                            type="number"
                            className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1"
                            value={r.delayMs ?? 0}
                            onChange={e =>
                              patch({
                                delayMs: parseInt(e.target.value, 10) || 0,
                              })
                            }
                            disabled={r.proxyEnabled}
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
                    </div>
                  </>
                ),
              },
              {
                label: 'cURL',
                content: (
                  <CurlExamples
                    collectionId={collectionId}
                    method={routeMethod as CurlHttpMethod}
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
