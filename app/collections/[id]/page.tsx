'use client';

import { useEffect, useState, useCallback } from 'react';
import { MockEditor } from '@/components/MockEditor';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Collection } from '@prisma/client';
import {
  FiDownload,
  FiSettings,
  FiUsers,
  FiSearch,
  FiLock,
  FiArrowLeft,
} from 'react-icons/fi';

type Mock = {
  id: string;
  method: string;
  path: string;
  status: number;
  delayMs: number;
  headersJson: string;
  bodyTemplate: string;
  enabled: boolean;
  version: number;
};

export default function CollectionPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [isLoading, setIsLoading] = useState(true);
  const [isUnauthorized, setIsUnauthorized] = useState(false);
  const [collection, setCollection] = useState<Collection | null>(null);
  const [mockList, setMockList] = useState<Mock[]>([]);
  const [sel, setSel] = useState<Mock | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Filter mockList based on search term
  const filteredMockList = mockList.filter(mock =>
    mock.path.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const load = useCallback(async () => {
    try {
      const responseCollection = await fetch(`/api/admin/collections/${id}`, {
        cache: 'no-store',
      });
      const dataCollection = await responseCollection.json();
      setCollection(dataCollection);

      const responseMocks = await fetch(`/api/admin/mocks?collection=${id}`, {
        cache: 'no-store',
      });
      if (responseMocks.status === 401) {
        setIsUnauthorized(true);
      } else {
        const data = await responseMocks.json();
        const mocksList = Array.isArray(data) ? data : [];
        setMockList(mocksList);
        setSel(currentSel =>
          currentSel
            ? mocksList.find((m: Mock) => m.id === currentSel.id) || null
            : mocksList[0] || null
        );
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Failed to load mocks:', error);
      setMockList([]);
      setSel(null);
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <main className="p-6 max-w-6xl mx-auto">
      {isUnauthorized ? (
        <div className="flex flex-col items-center justify-center w-full mt-10">
          <FiLock className="text-2xl text-zinc-400 w-[150px] h-20 py-2" />
          <p className="text-zinc-400 cursor-default">Unauthorized access</p>
          <Link href="/" className="text-emerald-400 hover:underline mt-2">
            <span className="flex items-center">
              <FiArrowLeft /> Back to collections
            </span>
          </Link>
        </div>
      ) : (
        <>
          <header className="flex flex-row gap-4 mb-6 relative">
            {isLoading ? (
              <div className="animate-pulse space-y-3 grow">
                <div className="grid grid-cols-12 gap-4">
                  <div className="h-9 bg-white/20 rounded-md col-span-9 py-2"></div>
                  <div className="h-9 bg-white/20 rounded-md col-span-1 py-2"></div>
                  <div className="h-9 bg-white/20 rounded-md col-span-1 py-2"></div>
                  <div className="h-9 bg-white/20 rounded-md col-span-1 py-2"></div>
                </div>
              </div>
            ) : (
              <>
                <div className="grow">
                  <div className="font-mono">
                    <h1 className="text-2xl font-semibold">
                      <span className="text-emerald-400 cursor-default">
                        {collection?.name}
                      </span>
                    </h1>
                  </div>
                </div>
                <div className="flex flex-row gap-4">
                  <div className="bg-zinc-100/10 rounded-md p-1">
                    <FiUsers
                      title="Collaboration"
                      className="text-2xl text-zinc-400 hover:text-zinc-300 w-[50px] h-7 py-2 cursor-pointer"
                    />
                  </div>
                  <Link
                    href={`/api/admin/collections/${id}/swagger.json`}
                    className="bg-zinc-100/10 rounded-md p-1"
                    target="_blank"
                  >
                    <FiDownload
                      title="Download"
                      className="text-2xl text-zinc-400 hover:text-zinc-300 w-[50px] h-7 py-2 cursor-pointer"
                    />
                  </Link>
                  <div className="bg-zinc-100/10 rounded-md p-1">
                    <FiSettings
                      title="Settings"
                      className="text-2xl text-zinc-400 hover:text-zinc-300 w-[50px] h-7 py-2 cursor-pointer"
                    />
                  </div>
                </div>
              </>
            )}
          </header>

          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <aside className="md:col-span-1 space-y-2">
              {isLoading ? (
                <div className="animate-pulse space-y-3 mb-3">
                  <div className="grid grid-cols-12 gap-4">
                    <div className="h-10 bg-white/20 rounded-md col-span-12 py-2"></div>
                    <div className="h-14 bg-white/20 rounded-md col-span-12 py-2"></div>
                    <hr className="border-zinc-700 col-span-12" />
                    <div className="h-14 bg-white/20 rounded-md col-span-12"></div>
                    <div className="h-14 bg-white/20 rounded-md col-span-12"></div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="relative mb-4">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiSearch className="h-5 w-5 text-zinc-400" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search by path..."
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-3 py-2 border border-zinc-700 rounded-md bg-zinc-800/50 text-white placeholder-zinc-400 focus:outline-none  focus:outline-emerald-700"
                    />
                  </div>
                  <button
                    className="w-full text-left border border-zinc-700 rounded px-3 py-2 hover:border-zinc-500 bg-zinc-800/50"
                    onClick={async () => {
                      setIsLoading(true);
                      setSel(null);
                      const res = await fetch('/api/admin/mocks', {
                        method: 'POST',
                        headers: { 'content-type': 'application/json' },
                        body: JSON.stringify({
                          collectionId: id,
                          method: 'GET',
                          path: '/hello',
                          status: 200,
                          delayMs: 0,
                          headersJson: '{"content-type":"application/json"}',
                          bodyTemplate: '',
                        }),
                      });
                      if (res.ok) load();
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="rounded-full bg-emerald-400/10 border border-emerald-400/30 p-1 flex items-center justify-center">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          className="h-5 w-5 text-emerald-400 flex-shrink-0"
                          aria-hidden="true"
                        >
                          <path
                            fill="currentColor"
                            d="M12 4a1 1 0 0 1 1 1v6h6a1 1 0 1 1 0 2h-6v6a1 1 0 1 1-2 0v-6H5a1 1 0 1 1 0-2h6V5a1 1 0 0 1 1-1z"
                          />
                        </svg>
                      </div>
                      <div>
                        <div className="text-sm opacity-75">
                          Click here to add a new request
                        </div>
                        <div className="font-mono truncate">NEW MOCK</div>
                      </div>
                    </div>
                  </button>
                  <hr className="border-zinc-700 mt-3 mb-3" />
                  {filteredMockList.map(m => (
                    <button
                      key={m.id}
                      onClick={() => setSel(m)}
                      className={`w-full text-left border rounded px-3 py-2 ${sel?.id === m.id ? 'border-emerald-500 hover:border-emerald-300' : 'border-zinc-700 hover:border-zinc-500'} `}
                    >
                      <div className="text-sm opacity-75 mb-1">
                        <span
                          className={`px-2 py-1 text-xs font-mono rounded text-white ${
                            m.method === 'GET'
                              ? 'bg-blue-600'
                              : m.method === 'POST'
                                ? 'bg-green-600'
                                : m.method === 'PUT'
                                  ? 'bg-orange-600'
                                  : m.method === 'DELETE'
                                    ? 'bg-red-600'
                                    : m.method === 'PATCH'
                                      ? 'bg-purple-600'
                                      : 'bg-gray-600'
                          }`}
                        >
                          {m.method}
                        </span>
                      </div>
                      <div className="font-mono truncate">{m.path}</div>
                    </button>
                  ))}
                </>
              )}
            </aside>

            <section className="md:col-span-2">
              {sel ? (
                <MockEditor
                  mock={sel}
                  collectionId={id}
                  onSaved={load}
                  onDeleted={() => {
                    setSel(null);
                    load();
                  }}
                />
              ) : isLoading ? (
                <div className="animate-pulse space-y-3 mb-3">
                  <div className="grid grid-cols-12 gap-4">
                    <div className="h-10 bg-white/20 rounded-md col-span-6"></div>
                    <div className="h-10 bg-white/20 rounded-md col-span-6"></div>
                  </div>
                  <div className="grid grid-cols-12 gap-4">
                    <div className="h-10 bg-white/20 rounded-md col-span-3"></div>
                  </div>
                  <div className="grid grid-cols-12 gap-4">
                    <div className="bg-white/20 rounded-md col-span-12 h-[300px]"></div>
                  </div>
                </div>
              ) : (
                <div className="text-zinc-400">Select a mock to edit</div>
              )}
            </section>
          </section>
        </>
      )}
    </main>
  );
}
