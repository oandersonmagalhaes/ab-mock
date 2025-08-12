'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { OnMount } from '@monaco-editor/react';

import '@/lib/monacoLoader';

const Monaco = dynamic(() => import('@monaco-editor/react'), { ssr: false });

type CacheState = {
  cache: Record<string, string>;
  setValue: (k: string, v: string) => void;
};

const useEditorStore = create<CacheState>()(
  persist(
    set => ({
      cache: {},
      setValue: (k, v) => set(s => ({ cache: { ...s.cache, [k]: v } })),
    }),
    { name: 'mock-admin-editor-cache' }
  )
);

export function CodeEditor({
  storageKey,
  value = '',
  language = 'json',
  height = 240,
  onChange,
}: {
  storageKey: string;
  value?: string;
  language?: string;
  height?: number | string;
  onChange?: (v: string) => void;
}) {
  const cached = useEditorStore(s => s.cache[storageKey]);
  const setCached = useEditorStore(s => s.setValue);
  const [val, setVal] = useState(cached ?? value);

  useEffect(() => {
    setVal(cached ?? value);
  }, [storageKey, value, cached]);

  const handleChange = (v?: string) => {
    const nv = v ?? '';
    setVal(nv);
    setCached(storageKey, nv);
    onChange?.(nv);
  };

  const onMount: OnMount = (editor, monaco) => {
    monaco.editor.defineTheme('mock-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: { 'editor.background': '#0a0a0a' },
    });
    monaco.editor.setTheme('mock-dark');

    if (language === 'json') {
      monaco.languages.json.jsonDefaults.setDiagnosticsOptions({
        validate: true,
        allowComments: true,
        schemas: [
          {
            uri: 'inmemory://headers.schema.json',
            fileMatch: ['*'],
            schema: {
              type: 'object',
              description: 'HTTP headers (key/value)',
              additionalProperties: { type: ['string', 'number', 'boolean'] },
            },
          },
        ],
      });
    }

    setTimeout(
      () =>
        editor
          .getAction('editor.action.formatDocument')
          ?.run()
          .catch(() => {}),
      0
    );

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      window.dispatchEvent(new CustomEvent('mock-save'));
    });
  };

  return (
    <Monaco
      height={height}
      language={language}
      value={val}
      onChange={handleChange}
      onMount={onMount}
      options={{
        minimap: { enabled: false },
        fontSize: 13,
        automaticLayout: true,
        scrollBeyondLastLine: false,
        renderWhitespace: 'selection',
        wordWrap: 'on',
        formatOnPaste: true,
        formatOnType: true,
      }}
    />
  );
}
