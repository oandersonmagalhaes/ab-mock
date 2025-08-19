'use client';
import { useEffect, useState } from 'react';
import CollectionCard from '@/components/CollectionCard';
import { CollectionCardLoading } from '@/components/CollectionCardLoading';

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
      <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {isLoading ? (
          <>
            {[...Array(4)].map((_, i) => (
              <CollectionCardLoading key={i} />
            ))}
          </>
        ) : (
          <>
            {list.map(collection => (
              <CollectionCard key={collection.id} collection={collection} />
            ))}
          </>
        )}
      </section>
    </main>
  );
}
