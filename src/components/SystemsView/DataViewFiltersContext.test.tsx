import '@testing-library/jest-dom';
import { act, renderHook, waitFor } from '@testing-library/react';
import React from 'react';
import type { QueryClient } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes, useSearchParams } from 'react-router-dom';
import { expect, jest } from '@jest/globals';
import {
  DataViewFiltersProvider,
  useDataViewFiltersContext,
} from './DataViewFiltersContext';
import {
  hostnameSpec,
  inventoryFilterSpecs,
  lastSeenSpec,
  statusSpec,
  tagsSpec,
} from './filters/inventory/filterDefinitions';
import { defaultValuesFrom } from './filters/defaultValuesFrom';
import type { FilterSpec } from './filters/types';
import type { LastSeenCustomRange } from './types';
import {
  QueryClientWrapper,
  createTestQueryClient,
  flushPromises,
} from '../../Utilities/TestingUtilities';

jest.mock('../../Utilities/hooks/useConditionalRBAC', () => ({
  useConditionalRBAC: jest.fn(() => ({ hasAccess: true, isOrgAdmin: false })),
}));

/** What the active view holds; re-seeds the provider when a save changes it. */
type SeededRanges = { initialLastSeenCustomRange?: LastSeenCustomRange };

function FiltersHarness({
  children,
  queryClient,
  resolvedFilters = inventoryFilterSpecs,
  onSearchParams,
  initialLastSeenCustomRange,
}: {
  children: React.ReactNode;
  queryClient?: QueryClient;
  resolvedFilters?: readonly FilterSpec[];
  onSearchParams?: (params: URLSearchParams) => void;
} & SeededRanges) {
  const [searchParams, setSearchParams] = useSearchParams();
  onSearchParams?.(searchParams);

  return (
    <QueryClientWrapper client={queryClient}>
      <DataViewFiltersProvider
        searchParams={searchParams}
        setSearchParams={setSearchParams}
        resolvedFilters={resolvedFilters}
        initialLastSeenCustomRange={initialLastSeenCustomRange}
      >
        {children}
      </DataViewFiltersProvider>
    </QueryClientWrapper>
  );
}

function renderFiltersContext(
  initialRoute = '/',
  queryClient = createTestQueryClient(),
  resolvedFilters: readonly FilterSpec[] = inventoryFilterSpecs,
  onSearchParams?: (params: URLSearchParams) => void,
  seededRanges: SeededRanges = {},
) {
  // `seededRanges` is read on every render, so a test can stand in for a save
  // re-seeding the provider by mutating it and calling `rerender`.
  return renderHook(() => useDataViewFiltersContext(), {
    wrapper: ({ children }) => (
      <MemoryRouter initialEntries={[initialRoute]}>
        <Routes>
          <Route
            path="/"
            element={
              <FiltersHarness
                queryClient={queryClient}
                resolvedFilters={resolvedFilters}
                onSearchParams={onSearchParams}
                {...seededRanges}
              >
                {children}
              </FiltersHarness>
            }
          />
        </Routes>
      </MemoryRouter>
    ),
  });
}

const LAST_SEEN_CUSTOM_RANGE = {
  start: '2024-01-01T00:00:00.000Z',
  end: '2024-01-31T23:59:59.999Z',
};

describe('useDataViewFiltersContext', () => {
  it('throws when used outside DataViewFiltersProvider', () => {
    expect(() => renderHook(() => useDataViewFiltersContext())).toThrow(
      'useDataViewFiltersContext must be used within DataViewFiltersProvider',
    );
  });
});

describe('DataViewFiltersProvider', () => {
  it('exposes the resolved filter list passed into the provider', () => {
    const { result } = renderFiltersContext();

    expect(result.current.resolvedFilters).toEqual(inventoryFilterSpecs);
    expect(result.current.filtersDifferFromDefaults).toBe(false);
  });

  it('normalizes invalid last_seen values from URL to empty string', async () => {
    const { result } = renderFiltersContext('/?last_seen=not-a-valid-key');

    await waitFor(() => {
      expect(result.current.filters.last_seen).toBe('');
    });
  });

  it('clears lastSeenCustomRange when last_seen is no longer custom', async () => {
    const { result } = renderFiltersContext('/?last_seen=custom');

    act(() => {
      result.current.setLastSeenCustomRange(LAST_SEEN_CUSTOM_RANGE);
    });

    act(() => {
      result.current.onSetFilters({ last_seen: 'last24' });
    });

    await waitFor(() => {
      expect(result.current.lastSeenCustomRange).toBeNull();
      expect(result.current.filters.last_seen).toBe('last24');
    });
  });

  // "Reset filters" restores the active view's configuration. For a view saved
  // on a custom range the spec default is the bare key `custom`, so the dates
  // have to come back with it or the filter reads `Custom` with nothing behind.
  it('clearAllFilters restores the seeded range when custom is the default', async () => {
    const savedSpecs = [{ ...lastSeenSpec, defaultValue: 'custom' as const }];
    const { result } = renderFiltersContext(
      '/?last_seen=custom',
      createTestQueryClient(),
      savedSpecs,
      undefined,
      { initialLastSeenCustomRange: LAST_SEEN_CUSTOM_RANGE },
    );

    // Clearing the chip drops the range, the way removing it in the toolbar does.
    act(() => {
      result.current.onSetFilters({ last_seen: '' });
    });
    await waitFor(() => expect(result.current.lastSeenCustomRange).toBeNull());

    act(() => {
      result.current.clearAllFilters();
    });

    await waitFor(() => {
      expect(result.current.filters.last_seen).toBe('custom');
      expect(result.current.lastSeenCustomRange).toEqual(
        LAST_SEEN_CUSTOM_RANGE,
      );
    });
  });

  it('clearAllFilters resets to the latest seeded range, not the one from mount', async () => {
    const savedSpecs = [{ ...lastSeenSpec, defaultValue: 'custom' as const }];
    const resaved = {
      start: '2024-09-01T00:00:00.000Z',
      end: '2024-09-30T23:59:59.999Z',
    };
    const seeded = { initialLastSeenCustomRange: LAST_SEEN_CUSTOM_RANGE };
    const { result, rerender } = renderFiltersContext(
      '/?last_seen=custom',
      createTestQueryClient(),
      savedSpecs,
      undefined,
      seeded,
    );

    // Saving the view mid-session re-seeds the provider with what it wrote.
    seeded.initialLastSeenCustomRange = resaved;
    rerender();

    act(() => {
      result.current.clearAllFilters();
    });

    await waitFor(() =>
      expect(result.current.lastSeenCustomRange).toEqual(resaved),
    );
  });

  it('clearAllFilters clears the custom last-seen range and resets filter state', async () => {
    const { result } = renderFiltersContext('/?last_seen=custom&status=fresh');

    act(() => {
      result.current.setLastSeenCustomRange({
        start: '2024-06-01T00:00:00.000Z',
        end: '2024-06-30T23:59:59.999Z',
      });
    });

    act(() => {
      result.current.clearAllFilters();
    });

    await waitFor(() => {
      expect(result.current.lastSeenCustomRange).toBeNull();
      expect(result.current.filters).toEqual(
        defaultValuesFrom(inventoryFilterSpecs),
      );
    });
  });

  it('replaces empty group_id with ungrouped workspace UUID when the id loads', async () => {
    const ungroupedWorkspaceId = 'ungrouped-kessel-uuid';
    const queryClient = createTestQueryClient();
    const { result } = renderFiltersContext('/?group_id=', queryClient);

    await waitFor(() => {
      expect(result.current.filters.group_id).toEqual(['']);
    });
    expect(result.current.ungroupedWorkspaceId).toBeUndefined();

    queryClient.setQueryData(
      ['groups', 'ungrouped-hosts-workspace'],
      ungroupedWorkspaceId,
    );
    await act(async () => {
      await flushPromises();
    });

    await waitFor(() => {
      expect(result.current.ungroupedWorkspaceId).toBe(ungroupedWorkspaceId);
      expect(result.current.filters.group_id).toEqual([ungroupedWorkspaceId]);
    });
  });

  it('initializes only keys from the resolved spec list', () => {
    const { result } = renderFiltersContext('/', createTestQueryClient(), [
      hostnameSpec,
      statusSpec,
    ]);

    expect(result.current.filters).toEqual({
      hostname_or_id: '',
      status: [],
    });
    expect(result.current.filters).not.toHaveProperty('tags');
  });

  it('adds a URL key to empty state when that spec is included', () => {
    const { result } = renderFiltersContext('/', createTestQueryClient(), [
      hostnameSpec,
      statusSpec,
      tagsSpec,
    ]);

    expect(result.current.filters).toEqual({
      hostname_or_id: '',
      status: [],
      tags: [],
    });
  });

  it('uses spec defaultValue as the initial bag', () => {
    const { result } = renderFiltersContext('/', createTestQueryClient(), [
      { ...hostnameSpec, defaultValue: 'web-01' },
      statusSpec,
    ]);

    expect(result.current.filters).toEqual({
      hostname_or_id: 'web-01',
      status: [],
    });
  });

  it('seeds a stamped array defaultValue when the URL omits that key', async () => {
    const { result } = renderFiltersContext('/', createTestQueryClient(), [
      hostnameSpec,
      { ...statusSpec, defaultValue: ['stale'] },
    ]);

    await waitFor(() => {
      expect(result.current.filters).toEqual({
        hostname_or_id: '',
        status: ['stale'],
      });
    });
    expect(result.current.filtersDifferFromDefaults).toBe(false);
  });

  it('seeds a stamped text defaultValue into the URL when the param is absent', async () => {
    let latestParams = new URLSearchParams();
    renderFiltersContext(
      '/',
      createTestQueryClient(),
      [{ ...hostnameSpec, defaultValue: 'web-01' }, statusSpec],
      (params) => {
        latestParams = params;
      },
    );

    await waitFor(() => {
      expect(latestParams.get('hostname_or_id')).toBe('web-01');
    });
  });

  it('does not overwrite a text filter already present in the URL', async () => {
    let latestParams = new URLSearchParams();
    const { result } = renderFiltersContext(
      '/?hostname_or_id=db-02',
      createTestQueryClient(),
      [{ ...hostnameSpec, defaultValue: 'web-01' }, statusSpec],
      (params) => {
        latestParams = params;
      },
    );

    await waitFor(() => {
      expect(result.current.filters.hostname_or_id).toBe('db-02');
    });
    expect(latestParams.get('hostname_or_id')).toBe('db-02');
  });

  it('is true when live filters differ from stamped spec defaults', async () => {
    const { result } = renderFiltersContext(
      '/?status=fresh',
      createTestQueryClient(),
      [hostnameSpec, { ...statusSpec, defaultValue: ['stale'] }],
    );

    await waitFor(() => {
      expect(result.current.filters.status).toEqual(['fresh']);
      expect(result.current.filtersDifferFromDefaults).toBe(true);
    });
  });

  it('is true after chip-X clears a stamped default', async () => {
    const { result } = renderFiltersContext('/', createTestQueryClient(), [
      hostnameSpec,
      { ...statusSpec, defaultValue: ['stale'] },
    ]);

    await waitFor(() => {
      expect(result.current.filters.status).toEqual(['stale']);
      expect(result.current.filtersDifferFromDefaults).toBe(false);
    });

    act(() => {
      result.current.onSetFilters({ status: [] });
    });

    await waitFor(() => {
      expect(result.current.filters.status).toEqual([]);
      expect(result.current.filtersDifferFromDefaults).toBe(true);
    });
  });

  it('is false again after clearAllFilters restores spec defaults', async () => {
    const { result } = renderFiltersContext(
      '/?hostname_or_id=foo',
      createTestQueryClient(),
      [hostnameSpec, { ...statusSpec, defaultValue: ['stale'] }],
    );

    await waitFor(() => {
      expect(result.current.filtersDifferFromDefaults).toBe(true);
    });

    act(() => {
      result.current.clearAllFilters();
    });

    await waitFor(() => {
      expect(result.current.filters).toEqual({
        hostname_or_id: '',
        status: ['stale'],
      });
      expect(result.current.filtersDifferFromDefaults).toBe(false);
    });
  });

  it('clearAllFilters resets only resolved spec keys', async () => {
    const { result } = renderFiltersContext(
      '/?hostname_or_id=foo&status=fresh&tags=env%3Dprod',
      createTestQueryClient(),
      [hostnameSpec, statusSpec],
    );

    await waitFor(() => {
      expect(result.current.filters.hostname_or_id).toBe('foo');
      expect(result.current.filters.status).toEqual(['fresh']);
    });
    expect(result.current.filters).not.toHaveProperty('tags');

    act(() => {
      result.current.clearAllFilters();
    });

    await waitFor(() => {
      expect(result.current.filters).toEqual({
        hostname_or_id: '',
        status: [],
      });
    });
  });

  it('clearAllFilters writes stamped defaultValue, not catalog zeros', async () => {
    const { result } = renderFiltersContext(
      '/?hostname_or_id=foo&status=fresh',
      createTestQueryClient(),
      [hostnameSpec, { ...statusSpec, defaultValue: ['stale'] }],
    );

    act(() => {
      result.current.clearAllFilters();
    });

    await waitFor(() => {
      expect(result.current.filters).toEqual({
        hostname_or_id: '',
        status: ['stale'],
      });
    });
  });

  it('chip-X empty updates stay empty so default can be cleared', async () => {
    const { result } = renderFiltersContext(
      '/?status=fresh&status=stale',
      createTestQueryClient(),
      [hostnameSpec, { ...statusSpec, defaultValue: ['stale'] }],
    );

    await waitFor(() => {
      expect(result.current.filters.status).toEqual(['fresh', 'stale']);
    });

    act(() => {
      result.current.onSetFilters({ status: [] });
    });

    await waitFor(() => {
      expect(result.current.filters.status).toEqual([]);
    });
  });

  it('does not re-seed a stamped array default after chip-X clears it', async () => {
    const { result } = renderFiltersContext('/', createTestQueryClient(), [
      hostnameSpec,
      { ...statusSpec, defaultValue: ['stale'] },
    ]);

    await waitFor(() => {
      expect(result.current.filters.status).toEqual(['stale']);
    });

    act(() => {
      result.current.onSetFilters({ status: [] });
    });

    await waitFor(() => {
      expect(result.current.filters.status).toEqual([]);
    });
  });

  it('lets an empty Name write stay empty when that spec has a stamped default', async () => {
    const { result } = renderFiltersContext(
      '/?hostname_or_id=web-01',
      createTestQueryClient(),
      [{ ...hostnameSpec, defaultValue: 'web-01' }, statusSpec],
    );

    await waitFor(() => {
      expect(result.current.filters.hostname_or_id).toBe('web-01');
    });

    act(() => {
      result.current.onSetFilters({ hostname_or_id: '' });
    });

    await waitFor(() => {
      expect(result.current.filters.hostname_or_id).toBe('');
    });
  });

  it('clearAllFilters restores stamped defaults after chip-X', async () => {
    const { result } = renderFiltersContext('/', createTestQueryClient(), [
      hostnameSpec,
      { ...statusSpec, defaultValue: ['stale'] },
    ]);

    await waitFor(() => {
      expect(result.current.filters.status).toEqual(['stale']);
    });

    act(() => {
      result.current.onSetFilters({ status: [] });
    });

    await waitFor(() => {
      expect(result.current.filters.status).toEqual([]);
    });

    act(() => {
      result.current.clearAllFilters();
    });

    await waitFor(() => {
      expect(result.current.filters).toEqual({
        hostname_or_id: '',
        status: ['stale'],
      });
    });
  });
});
