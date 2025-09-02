'use client';

import { useEffect, useState } from 'react';
import { MockEditor } from '@/components/MockEditor';
import { useParams } from 'next/navigation';
import { useCollectionData } from '@/hooks/useCollectionData';
import { mockService, filterMocksByPath } from '@/services/mockService';
import {
  LoadingSkeleton,
  UnauthorizedView,
  HeaderActions,
  SearchInput,
  AddMockButton,
  MockListItem,
  SidebarLoadingSkeleton,
  EditorLoadingSkeleton,
} from '@/components/CollectionComponents';

export default function CollectionPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [searchTerm, setSearchTerm] = useState('');

  const {
    isLoading,
    isUnauthorized,
    collection,
    mockList,
    selectedMock,
    setSelectedMock,
    loadData,
  } = useCollectionData(id);

  const filteredMockList = filterMocksByPath(mockList, searchTerm);

  const handleAddMock = async () => {
    try {
      await mockService.createMock(id);
      setSelectedMock(null);
      await loadData();
    } catch (error) {
      console.error('Failed to add mock:', error);
    }
  };

  const handleMockDeleted = () => {
    setSelectedMock(null);
    loadData();
  };

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (isUnauthorized) {
    return (
      <main className="p-6 max-w-6xl mx-auto">
        <UnauthorizedView />
      </main>
    );
  }

  return (
    <main className="p-6 max-w-6xl mx-auto">
      <header className="flex flex-row gap-4 mb-6 relative">
        {isLoading ? (
          <LoadingSkeleton />
        ) : (
          <>
            <div className="grow">
              <div className="font-mono">
                <h1 className="text-2xl font-semibold flex gap-2 items-center">
                  <img
                    src={collection?.imageUrl || '/logo.png'}
                    alt=""
                    className="inline-block w-7 h-7 rounded-full overflow-hidden border-2 border-emerald-400/50 transition-all duration-300 object-cover group-hover:border-emerald-400"
                  />
                  <span className="text-emerald-400 cursor-default">
                    {collection?.name}
                  </span>
                </h1>
              </div>
            </div>
            <HeaderActions collectionId={id} />
          </>
        )}
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <aside className="md:col-span-1 space-y-2 overflow-y-auto h-[75vh]">
          {isLoading ? (
            <SidebarLoadingSkeleton />
          ) : (
            <>
              <SearchInput value={searchTerm} onChange={setSearchTerm} />
              <AddMockButton onAdd={handleAddMock} isLoading={isLoading} />
              <hr className="border-zinc-700 mt-3 mb-3" />
              {filteredMockList.map(mock => (
                <MockListItem
                  key={mock.id}
                  mock={mock}
                  isSelected={selectedMock?.id === mock.id}
                  onSelect={() => setSelectedMock(mock)}
                />
              ))}
            </>
          )}
        </aside>

        <section className="md:col-span-2">
          {selectedMock ? (
            <MockEditor
              mock={selectedMock}
              collectionId={id}
              onSaved={loadData}
              onDeleted={handleMockDeleted}
            />
          ) : isLoading ? (
            <EditorLoadingSkeleton />
          ) : (
            <div className="text-zinc-400">Select a mock to edit</div>
          )}
        </section>
      </section>
    </main>
  );
}
