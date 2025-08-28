import { useState, useCallback } from 'react';
import { Collection } from '@prisma/client';
import { Mock } from '@/types/mock';

export const useCollectionData = (collectionId: string) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isUnauthorized, setIsUnauthorized] = useState(false);
  const [collection, setCollection] = useState<Collection | null>(null);
  const [mockList, setMockList] = useState<Mock[]>([]);
  const [selectedMock, setSelectedMock] = useState<Mock | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [collectionResponse, mocksResponse] = await Promise.all([
        fetch(`/api/admin/collections/${collectionId}`, { cache: 'no-store' }),
        fetch(`/api/admin/mocks?collection=${collectionId}`, {
          cache: 'no-store',
        }),
      ]);

      const collectionData = await collectionResponse.json();
      setCollection(collectionData);

      if (mocksResponse.status === 401) {
        setIsUnauthorized(true);
        return;
      }

      const mocksData = await mocksResponse.json();
      const mocksList = Array.isArray(mocksData) ? mocksData : [];
      setMockList(mocksList);

      setSelectedMock((currentMock: Mock | null) =>
        currentMock
          ? mocksList.find((m: Mock) => m.id === currentMock.id) || null
          : mocksList[0] || null
      );

      setIsLoading(false);
    } catch (error) {
      console.error('Failed to load data:', error);
      setMockList([]);
      setSelectedMock(null);
      setIsLoading(false);
    }
  }, [collectionId]);

  return {
    isLoading,
    isUnauthorized,
    collection,
    mockList,
    selectedMock,
    setSelectedMock,
    loadData,
  };
};
