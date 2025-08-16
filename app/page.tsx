'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Loading from '@/components/Loading';

type Collection = {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string | null;
};

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);
  const [list, setList] = useState<Collection[]>([]);
  const [form, setForm] = useState({ name: '', slug: '', imageUrl: '' });

  const load = async () => {
    setIsLoading(true);
    const res = await fetch('/api/admin/collections', { cache: 'no-store' });
    setList(await res.json());
    setIsLoading(false);
  };
  useEffect(() => {
    load();
  }, []);

  const create = async () => {
    if (!form.name || !form.slug) return alert('Name and slug are required');
    const res = await fetch('/api/admin/collections', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({ name: '', slug: '', imageUrl: '' });
      load();
    }
  };

  return (
    <main className="p-8 max-w-7xl mx-auto">
      <header className="flex items-center gap-4 mb-8">
        <h1 className="text-2xl font-semibold">Collections</h1>
        <div className="ml-auto flex gap-2">
          <input
            placeholder="Nome"
            className="bg-zinc-900 border border-zinc-700 rounded px-3 py-2"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
          />
          <input
            placeholder="slug"
            className="bg-zinc-900 border border-zinc-700 rounded px-3 py-2"
            value={form.slug}
            onChange={e =>
              setForm({
                ...form,
                slug: e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, ''),
              })
            }
          />
          <input
            placeholder="image url (opcional)"
            className="bg-zinc-900 border border-zinc-700 rounded px-3 py-2 w-[280px]"
            value={form.imageUrl}
            onChange={e => setForm({ ...form, imageUrl: e.target.value })}
          />
          <button
            onClick={create}
            className="bg-emerald-600 hover:bg-emerald-700 rounded px-4 py-2"
          >
            Nova collection
          </button>
        </div>
      </header>
      {isLoading ? (
        <Loading />
      ) : (
        <section className="honeycomb-grid">
          {list.map(c => (
            <CollectionCard key={c.id} c={c} />
          ))}
        </section>
      )}
    </main>
  );
}

function CollectionCard({
  c,
}: {
  c: { name: string; slug: string; imageUrl?: string | null };
}) {
  return (
    <Link href={`/collections/${c.slug}`} className="honeycomb-item">
      <div className="honeycomb-hexagon group cursor-pointer">
        <div className="honeycomb-content">
          <div
            className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 
          to-emerald-600/10 backdrop-blur-md transition-all 
          duration-500 group-hover:border-emerald-400/60 
          group-hover:from-emerald-400/30 group-hover:to-emerald-700/20"
          ></div>
          <div className="relative z-10 h-full flex flex-col items-center justify-center p-6 text-center">
            {c.imageUrl ? (
              <div className="mb-4 relative">
                <img
                  src={c.imageUrl}
                  alt={c.name}
                  className="w-16 h-16 rounded-full overflow-hidden border-2 border-emerald-400/50 
                  group-hover:border-emerald-400 transition-all duration-300 group-hover:scale-110 object-cover"
                />
              </div>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-4xl">
                📦
              </div>
            )}

            <div className="text-center">
              <div className="font-medium">{c.name}</div>
              <div className="text-xs text-zinc-400">/{c.slug}</div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
