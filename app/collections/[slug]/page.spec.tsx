import React from 'react';
import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from '@testing-library/react';
import '@testing-library/jest-dom';
import CollectionPage from './page';

// Mock Next.js hooks
jest.mock('next/navigation', () => ({
  useParams: jest.fn(),
}));

jest.mock('next/link', () => {
  return ({
    children,
    href,
    className,
  }: {
    children: React.ReactNode;
    href: string;
    className?: string;
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  );
});

// Mock MockEditor component
jest.mock('@/components/MockEditor', () => ({
  MockEditor: ({
    mock,
    onSaved,
    onDeleted,
  }: {
    mock: any;
    onSaved: () => void;
    onDeleted: () => void;
  }) => {
    // If mock is null or undefined, don't render anything
    if (!mock) return null;

    return (
      <div data-testid="mock-editor">
        <div>Mock Editor for: {mock.path}</div>
        <button onClick={onSaved} data-testid="save-button">
          Save
        </button>
        <button onClick={onDeleted} data-testid="delete-button">
          Delete
        </button>
      </div>
    );
  },
}));

// Mock EventSource
const mockEventSource = {
  onmessage: null as ((event: MessageEvent) => void) | null,
  close: jest.fn(),
};

Object.defineProperty(global, 'EventSource', {
  writable: true,
  value: jest.fn().mockImplementation(() => mockEventSource),
});

// Helper to create mock Response
const createMockResponse = (data: any, ok = true, status = 200) => {
  const mockHeaders = new Map();
  mockHeaders.set('content-type', 'application/json');

  return Promise.resolve({
    ok,
    status,
    json: () => Promise.resolve(data),
    headers: {
      get: (name: string) => mockHeaders.get(name) || null,
    } as Headers,
  } as Response);
};

// Mock fetch
const mockFetch = jest.fn() as jest.MockedFunction<typeof fetch>;
global.fetch = mockFetch;

describe('CollectionPage', () => {
  const mockUseParams = require('next/navigation')
    .useParams as jest.MockedFunction<any>;

  const mockMocks = [
    {
      id: '1',
      method: 'GET',
      path: '/api/users',
      status: 200,
      delayMs: 0,
      headersJson: '{"content-type":"application/json"}',
      bodyTemplate: '{"users": []}',
      enabled: true,
      version: 1,
    },
    {
      id: '2',
      method: 'POST',
      path: '/api/products',
      status: 201,
      delayMs: 100,
      headersJson: '{"content-type":"application/json"}',
      bodyTemplate: '{"id": 1}',
      enabled: true,
      version: 1,
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseParams.mockReturnValue({ slug: 'test-collection' });
    mockFetch.mockImplementation(() => createMockResponse(mockMocks));
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders the collection page with correct title', async () => {
    await act(async () => {
      render(<CollectionPage />);
    });

    expect(screen.getByText('test-collection')).toBeInTheDocument();
    expect(screen.getByText('← Collections')).toBeInTheDocument();
    expect(screen.getByText('NEW MOCK')).toBeInTheDocument();
  });

  it('loads mocks from API on mount', async () => {
    await act(async () => {
      render(<CollectionPage />);
    });

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        '/api/admin/mocks?env=dev&collection=test-collection',
        { cache: 'no-store' }
      );
    });
  });

  it('displays mock list correctly', async () => {
    await act(async () => {
      render(<CollectionPage />);
    });

    await waitFor(() => {
      expect(screen.getByText('GET')).toBeInTheDocument();
      expect(screen.getByText('/api/users')).toBeInTheDocument();
      expect(screen.getByText('POST')).toBeInTheDocument();
      expect(screen.getByText('/api/products')).toBeInTheDocument();
    });
  });

  it('shows placeholder when no mock is selected', async () => {
    // Mock empty response to ensure no mocks are loaded
    mockFetch.mockImplementationOnce(() => createMockResponse([]));

    await act(async () => {
      render(<CollectionPage />);
    });

    await waitFor(() => {
      expect(
        screen.getByText('Selecione um mock para editar')
      ).toBeInTheDocument();
    });
  });

  it('selects a mock when clicked', async () => {
    await act(async () => {
      render(<CollectionPage />);
    });

    await waitFor(() => {
      expect(screen.getByText('/api/users')).toBeInTheDocument();
    });

    await act(async () => {
      fireEvent.click(screen.getByText('/api/users'));
    });

    await waitFor(() => {
      expect(screen.getByTestId('mock-editor')).toBeInTheDocument();
      expect(
        screen.getByText('Mock Editor for: /api/users')
      ).toBeInTheDocument();
    });
  });

  it('highlights selected mock', async () => {
    await act(async () => {
      render(<CollectionPage />);
    });

    await waitFor(() => {
      expect(screen.getByText('/api/users')).toBeInTheDocument();
    });

    await act(async () => {
      fireEvent.click(screen.getByText('/api/users'));
    });

    await waitFor(() => {
      const mockButton = screen.getByText('/api/users').closest('button');
      expect(mockButton).toHaveClass('border-emerald-500');
    });
  });

  it('creates new mock when button is clicked', async () => {
    mockFetch
      .mockImplementationOnce(() => createMockResponse(mockMocks))
      .mockImplementationOnce(() => createMockResponse({}))
      .mockImplementationOnce(() =>
        createMockResponse([
          ...mockMocks,
          { id: '3', method: 'GET', path: '/hello' },
        ])
      );

    await act(async () => {
      render(<CollectionPage />);
    });

    await waitFor(() => {
      expect(screen.getByText('NEW MOCK')).toBeInTheDocument();
    });

    await act(async () => {
      fireEvent.click(screen.getByText('NEW MOCK'));
    });

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/admin/mocks', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          envName: 'dev',
          collectionSlug: 'test-collection',
          method: 'GET',
          path: '/hello',
          status: 200,
          delayMs: 0,
          headersJson: '{"content-type":"application/json"}',
          bodyTemplate: '',
        }),
      });
    });
  });

  it('reloads data after creating new mock', async () => {
    mockFetch
      .mockImplementationOnce(() => createMockResponse(mockMocks))
      .mockImplementationOnce(() => createMockResponse({}))
      .mockImplementationOnce(() => createMockResponse(mockMocks));

    await act(async () => {
      render(<CollectionPage />);
    });

    await waitFor(() => {
      expect(screen.getByText('NEW MOCK')).toBeInTheDocument();
    });

    await act(async () => {
      fireEvent.click(screen.getByText('NEW MOCK'));
    });

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledTimes(3); // Initial load + create + reload
    });
  });

  it('sets up EventSource for real-time updates', async () => {
    await act(async () => {
      render(<CollectionPage />);
    });

    expect(global.EventSource).toHaveBeenCalledWith('/api/rt/stream');
  });

  it('closes EventSource on unmount', async () => {
    let component: any;
    await act(async () => {
      component = render(<CollectionPage />);
    });

    act(() => {
      component.unmount();
    });

    expect(mockEventSource.close).toHaveBeenCalled();
  });

  it('reloads data when EventSource receives message', async () => {
    mockFetch
      .mockImplementationOnce(() => createMockResponse(mockMocks))
      .mockImplementationOnce(() => createMockResponse(mockMocks));

    await act(async () => {
      render(<CollectionPage />);
    });

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    // Simulate EventSource message
    await act(async () => {
      if (mockEventSource.onmessage) {
        mockEventSource.onmessage(
          new MessageEvent('message', { data: 'update' })
        );
      }
    });

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledTimes(2);
    });
  });

  it('handles save callback from MockEditor', async () => {
    mockFetch
      .mockImplementationOnce(() => createMockResponse(mockMocks))
      .mockImplementationOnce(() => createMockResponse(mockMocks));

    await act(async () => {
      render(<CollectionPage />);
    });

    await waitFor(() => {
      expect(screen.getByText('/api/users')).toBeInTheDocument();
    });

    await act(async () => {
      fireEvent.click(screen.getByText('/api/users'));
    });

    await waitFor(() => {
      expect(screen.getByTestId('save-button')).toBeInTheDocument();
    });

    await act(async () => {
      fireEvent.click(screen.getByTestId('save-button'));
    });

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledTimes(2); // Initial load + save callback reload
    });
  });

  it('handles delete callback from MockEditor', async () => {
    mockFetch
      .mockImplementationOnce(() => createMockResponse(mockMocks))
      .mockImplementationOnce(() => createMockResponse([])); // All mocks deleted

    await act(async () => {
      render(<CollectionPage />);
    });

    await waitFor(() => {
      expect(screen.getByText('/api/users')).toBeInTheDocument();
    });

    await act(async () => {
      fireEvent.click(screen.getByText('/api/users'));
    });

    await waitFor(() => {
      expect(screen.getByTestId('delete-button')).toBeInTheDocument();
    });

    await act(async () => {
      fireEvent.click(screen.getByTestId('delete-button'));
    });

    await waitFor(() => {
      expect(
        screen.getByText('Selecione um mock para editar')
      ).toBeInTheDocument();
      expect(mockFetch).toHaveBeenCalledTimes(2); // Initial load + delete callback reload
    });
  });

  it('maintains selected mock state after reload if mock still exists', async () => {
    const updatedMock = { ...mockMocks[0], status: 404 };

    mockFetch
      .mockImplementationOnce(() => createMockResponse(mockMocks))
      .mockImplementationOnce(() =>
        createMockResponse([updatedMock, mockMocks[1]])
      );

    await act(async () => {
      render(<CollectionPage />);
    });

    await waitFor(() => {
      expect(screen.getByText('/api/users')).toBeInTheDocument();
    });

    await act(async () => {
      fireEvent.click(screen.getByText('/api/users'));
    });

    await waitFor(() => {
      expect(screen.getByTestId('mock-editor')).toBeInTheDocument();
    });

    // Trigger reload through EventSource
    await act(async () => {
      if (mockEventSource.onmessage) {
        mockEventSource.onmessage(
          new MessageEvent('message', { data: 'update' })
        );
      }
    });

    await waitFor(() => {
      expect(screen.getByTestId('mock-editor')).toBeInTheDocument();
      expect(mockFetch).toHaveBeenCalledTimes(2);
    });
  });

  it('clears selected mock if it no longer exists after reload', async () => {
    // Setup the fetch mock to return all mocks first, then only the second mock
    mockFetch
      .mockImplementationOnce(() => createMockResponse(mockMocks)) // Initial load
      .mockImplementationOnce(() => createMockResponse([mockMocks[1]])); // After EventSource trigger

    await act(async () => {
      render(<CollectionPage />);
    });

    // Wait for initial load
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(screen.getByText('/api/users')).toBeInTheDocument();
    });

    // Select the first mock (/api/users)
    await act(async () => {
      fireEvent.click(screen.getByText('/api/users'));
    });

    // Verify mock is selected and editor is shown
    await waitFor(() => {
      expect(screen.getByTestId('mock-editor')).toBeInTheDocument();
      expect(
        screen.getByText('Mock Editor for: /api/users')
      ).toBeInTheDocument();
    });

    // Trigger reload through EventSource - this should cause the second fetch call
    await act(async () => {
      if (mockEventSource.onmessage) {
        mockEventSource.onmessage(
          new MessageEvent('message', { data: 'update' })
        );
      }
    });

    // Wait for the second API call to complete
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledTimes(2);
    });

    // Give React some time to update the state
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 50));
    });

    // Verify the mock was removed from the list
    await waitFor(() => {
      expect(screen.queryByText('/api/users')).not.toBeInTheDocument();
    });

    // Verify only the second mock remains
    await waitFor(() => {
      expect(screen.getByText('/api/products')).toBeInTheDocument();
    });

    // Now verify that the selected mock is cleared since it no longer exists
    // Split this into separate assertions to make debugging easier
    await waitFor(
      () => {
        expect(screen.queryByTestId('mock-editor')).not.toBeInTheDocument();
      },
      { timeout: 1000 }
    );

    await waitFor(
      () => {
        expect(
          screen.getByText('Selecione um mock para editar')
        ).toBeInTheDocument();
      },
      { timeout: 1000 }
    );
  });

  it('handles API error gracefully', async () => {
    // Suppress console errors for this test
    const consoleSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    mockFetch.mockRejectedValueOnce(new Error('API Error'));

    await act(async () => {
      render(<CollectionPage />);
    });

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalled();
      // Wait for loading to complete and make sure we don't have Loading... text
      expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    });

    // Should not crash and show empty state
    expect(
      screen.getByText('Selecione um mock para editar')
    ).toBeInTheDocument();

    consoleSpy.mockRestore();
  });

  it('handles failed mock creation', async () => {
    mockFetch
      .mockImplementationOnce(() => createMockResponse(mockMocks))
      .mockImplementationOnce(() => createMockResponse({}, false, 500));

    await act(async () => {
      render(<CollectionPage />);
    });

    await waitFor(() => {
      expect(screen.getByText('NEW MOCK')).toBeInTheDocument();
    });

    await act(async () => {
      fireEvent.click(screen.getByText('NEW MOCK'));
    });

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledTimes(2);
      // Should not trigger reload since creation failed
    });
  });
});
