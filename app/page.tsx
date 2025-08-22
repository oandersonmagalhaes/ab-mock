'use client';
import { useEffect, useState } from 'react';
import CollectionCard from '@/components/CollectionCard';
import Dialog from '@/components/Dialog';
import Loading from '@/components/Loading';
import { FiGlobe, FiLock } from 'react-icons/fi';
import Link from 'next/link';

type Collection = {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string | null;
  isPrivate: boolean;
  ownerId: string | null;
};

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);
  const [list, setList] = useState<Collection[]>([]);
  const [form, setForm] = useState({ name: '', slug: '', imageUrl: '' });
  const [isNewCollectionDialogOpen, setIsNewCollectionDialogOpen] =
    useState(false);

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
    setIsLoading(true);
    setIsNewCollectionDialogOpen(false);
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
      </header>
      <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        <Dialog
          isOpen={isNewCollectionDialogOpen}
          title={'New collection'}
          onClose={() => {
            setIsNewCollectionDialogOpen(false);
          }}
        >
          <div className="ml-auto flex flex-col gap-2">
            <input
              placeholder="Name"
              className="bg-zinc-900 border border-emerald-700 rounded px-3 py-2"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
            />
            <input
              placeholder="Slug"
              className="bg-zinc-900 border border-emerald-700 rounded px-3 py-2"
              value={form.slug}
              onChange={e =>
                setForm({
                  ...form,
                  slug: e.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9-_]/g, ''),
                })
              }
            />
            <input
              placeholder="Image url (opcional)"
              className="bg-zinc-900 border border-zinc-700 rounded px-3 py-2 w-[280px]"
              value={form.imageUrl}
              onChange={e => setForm({ ...form, imageUrl: e.target.value })}
            />

            <button
              onClick={create}
              className="bg-emerald-600 hover:bg-emerald-700 rounded px-4 py-2 mt-4"
            >
              New collection
            </button>
            <div className="flex items-center my-2">
              <div className="flex-1 border-t border-gray-600"></div>
              <span className="px-3 text-xs text-gray-400 bg-gray-800">OR</span>
              <div className="flex-1 border-t border-gray-600"></div>
            </div>

            <Link
              href={`/collections/importer`}
              className="text-zinc-300 text-sm rounded px-4 py-2 w-full text-center"
            >
              Import from Swagger
            </Link>
          </div>
        </Dialog>
        {isLoading ? (
          <>
            {[...Array(4)].map((_, i) => (
              <CollectionCard key={i}>
                <div className="pt-12">
                  <Loading size={8} />
                </div>
              </CollectionCard>
            ))}
          </>
        ) : (
          <>
            <CollectionCard
              key={'new-collection'}
              onClick={() => setIsNewCollectionDialogOpen(true)}
            >
              <>
                <div className="flex flex-col items-center justify-center pt-8">
                  <div className="rounded-full bg-emerald-400/10 border border-emerald-400/30 p-1 flex items-center justify-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      className="h-10 w-10 text-emerald-400 flex-shrink-0"
                      aria-hidden="true"
                    >
                      <path
                        fill="currentColor"
                        d="M12 4a1 1 0 0 1 1 1v6h6a1 1 0 1 1 0 2h-6v6a1 1 0 1 1-2 0v-6H5a1 1 0 1 1 0-2h6V5a1 1 0 0 1 1-1z"
                      />
                    </svg>
                  </div>
                  <div className="text-center mt-3">
                    <div className="font-mono font-medium">NEW COLLECTION</div>
                  </div>
                </div>
              </>
            </CollectionCard>
            {list.map(collection => (
              <CollectionCard
                key={collection.id}
                href={`/collections/${collection.id}`}
              >
                <>
                  <div className="flex flex-col items-center justify-center pt-6">
                    {collection.imageUrl ? (
                      <div className="mb-4 relative">
                        <img
                          src={collection.imageUrl}
                          alt={collection.name}
                          className="
                w-16 h-16 rounded-full overflow-hidden border-2 border-emerald-400/50
                transition-all duration-300 object-cover
                group-hover:border-emerald-400
              "
                        />
                      </div>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl pt-4 pb-4">
                        📦
                      </div>
                    )}

                    <div className="text-center">
                      <div className="font-medium">{collection.name}</div>
                      <div className="text-xs text-zinc-100">
                        {collection.slug}
                      </div>
                    </div>
                  </div>
                  <span className="absolute right-4 top-4 text-xs text-zinc-100/50">
                    {collection.isPrivate ? <FiLock /> : <FiGlobe />}
                  </span>
                </>
              </CollectionCard>
            ))}
          </>
        )}
      </section>
    </main>
  );
}
