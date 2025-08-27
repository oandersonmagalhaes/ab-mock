import { Mock } from '@/types/mock';

const DEFAULT_MOCK = {
  method: 'GET',
  path: '/hello',
  status: 200,
  delayMs: 0,
  headersJson: '{"content-type":"application/json"}',
  bodyTemplate: '',
};

export const mockService = {
  async createMock(collectionId: string) {
    const response = await fetch('/api/admin/mocks', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        collectionId,
        ...DEFAULT_MOCK,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to create mock');
    }

    return response.json();
  },
};

export const filterMocksByPath = (mocks: Mock[], searchTerm: string): Mock[] =>
  mocks.filter(mock =>
    mock.path.toLowerCase().includes(searchTerm.toLowerCase())
  );
