'use client';
import { useState } from 'react';

export function Tabs({
  tabs,
  initial = 0,
}: {
  tabs: { label: string; content: React.ReactNode }[];
  initial?: number;
}) {
  const [idx, setIdx] = useState(initial);
  return (
    <div>
      <div className="flex gap-2 border-b border-zinc-800">
        {tabs.map((t, i) => (
          <button
            key={i}
            onClick={() => setIdx(i)}
            className={`px-3 py-2 text-sm ${i === idx ? 'border-b-2 border-emerald-500 text-white' : 'text-zinc-400 hover:text-zinc-200'}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="pt-3">{tabs[idx]?.content}</div>
    </div>
  );
}
