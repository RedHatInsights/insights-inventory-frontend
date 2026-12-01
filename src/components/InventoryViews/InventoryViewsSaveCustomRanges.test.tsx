/**
 * Saving a view twice must not drop the range saved by the first save.
 *
 * `handleSave` clears `currentLast*CustomRange` on success, so the second save
 * rebuilds the first range from the view's configuration. That fallback has to
 * read the refetched configuration — reading a snapshot frozen at mount replays
 * the pre-save state and silently drops `last_check_in_*` (or `last_scan_*`)
 * from the payload.
 */
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { BrowserRouter, useSearchParams } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { expect, jest } from '@jest/globals';
import { createTestQueryClient } from '../../Utilities/TestingUtilities';
import type { ViewConfiguration } from '../../api/inventoryViewsApi';

const VIEW_ID = 'view-1';

/** Stands in for the server copy: `handleSave` writes it, `useViewsQuery` reads it. */
let savedConfiguration: ViewConfiguration = {
  columns: [{ key: 'display_name', shown: true }],
};
const savePayloads: ViewConfiguration[] = [];

jest.mock('./hooks/useViewsQuery', () => ({
  useViewsQuery: () => ({
    data: {
      pages: [
        {
          results: [
            {
              id: VIEW_ID,
              name: 'My view',
              is_system_view: false,
              is_owner: true,
              configuration: savedConfiguration,
            },
          ],
          default_view_id: VIEW_ID,
        },
      ],
    },
    fetchNextPage: jest.fn(),
    hasNextPage: false,
    isFetchingNextPage: false,
    isPending: false,
  }),
}));

jest.mock('./hooks/useViewQuery', () => ({
  useViewQuery: () => ({ data: undefined, isLoading: false, isError: false }),
}));

jest.mock('./hooks/useUpdateViewMutation', () => ({
  useUpdateViewMutation: () => ({
    isPending: false,
    mutate: (
      { data }: { id: string; data: { configuration: ViewConfiguration } },
      options?: { onSuccess?: () => void },
    ) => {
      savePayloads.push(data.configuration);
      // The real mutation awaits a refetch of ['views'] before this callback,
      // so the list already carries the new configuration by now.
      savedConfiguration = data.configuration;
      options?.onSuccess?.();
    },
  }),
}));

jest.mock('./hooks/useSetDefaultViewMutation', () => ({
  useSetDefaultViewMutation: () => ({ mutate: jest.fn(), isPending: false }),
}));

jest.mock('./hooks/useWysiwygExportConfig', () => ({
  useWysiwygExportConfig: () => undefined,
}));

jest.mock('./inventoryViewsQueryOptions', () => ({
  INVENTORY_VIEWS_QUERY_KEY: 'inventory-views-test',
  fetchInventoryViews: jest.fn(async () => ({ results: [], total: 0 })),
}));

jest.mock('./actions', () => ({
  Actions: ({ children }: { children: (props: unknown) => React.ReactNode }) =>
    children({ bulkActions: [], rowActions: [] }),
}));

jest.mock('../../Utilities/hooks/useConditionalRBAC', () => ({
  useConditionalRBAC: () => ({ hasAccess: true, isOrgAdmin: true }),
}));

jest.mock('../../Utilities/hooks/useHostIdsWithKessel', () => ({
  useHostIdsWithKessel: (hosts: unknown) => ({
    hostIds: [],
    isKesselEnabled: false,
    hostsWithPermissions: hosts,
    permissionsLoading: false,
    permissionsError: null,
  }),
}));

// Gates the views toolbar that owns the Save button.
jest.mock('../../Utilities/useInventoryViewsPrivateFeatureFlag', () => ({
  __esModule: true,
  default: () => true,
}));

// Malware's Last scan filter only exists with the app-data filters on.
jest.mock('../../Utilities/useInventoryViewsFiltersFeatureFlag', () => ({
  __esModule: true,
  default: () => true,
}));

jest.mock('../../Utilities/useTagKeyColumnsFeatureFlag', () => ({
  __esModule: true,
  default: () => false,
}));

jest.mock('../../Utilities/useFeatureFlag', () => ({
  __esModule: true,
  default: jest.fn(() => false),
}));

jest.mock('../../Utilities/useInventoryViewsFeatureFlag', () => ({
  __esModule: true,
  default: () => true,
}));

jest.mock('@redhat-cloud-services/frontend-components/useChrome', () => {
  const useChrome = () => ({
    getBundle: () => 'inventory',
    analytics: { track: jest.fn() },
    auth: {
      getUser: () =>
        Promise.resolve({
          identity: {
            account_number: '1234567',
            type: 'User',
            user: { username: 'views-test-user', is_org_admin: true },
          },
        }),
    },
  });
  return { __esModule: true, useChrome, default: useChrome };
});

jest.mock(
  '@redhat-cloud-services/frontend-components-utilities/interceptors',
  () => ({
    useAxiosWithPlatformInterceptors: jest.fn(() => ({})),
  }),
);

// @swc/jest does not hoist jest.mock above the compiled requires, so the
// component under test must be required after the registrations above.
const InventoryViews = require('./InventoryViews').default;

/**
 * A real history-backed router, not `TestWrapper`'s MemoryRouter: `useResetPage`
 * rebuilds the query string from `window.location.search` after every filter
 * change, which a memory router never updates.
 */
const renderViews = () => {
  window.history.replaceState({}, '', `/?view_id=${VIEW_ID}`);
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <BrowserRouter>
        <InventoryViews />
      </BrowserRouter>
    </QueryClientProvider>,
  );
};

const LAST_SEEN = {
  attribute: 'Last seen',
  placeholder: 'Filter by last seen',
  label: 'Last seen',
  start: '2025-01-01',
  end: '2025-01-05',
};

const LAST_SCAN = {
  attribute: 'Last scan',
  placeholder: 'Filter by last scan',
  label: 'Last scan',
  start: '2025-03-01',
  end: '2025-03-05',
};

/** Points the attribute dropdown at `name`, whatever it currently shows. */
const selectAttribute = async (
  user: ReturnType<typeof userEvent.setup>,
  name: string,
) => {
  // The attribute dropdown reads out whichever attribute it currently shows, so
  // it has no stable accessible name to query by — only its position in the
  // filter group identifies it.
  // eslint-disable-next-line testing-library/no-node-access
  const attributeToggle = document.querySelector(
    '.pf-v6-c-toolbar__group.pf-m-filter-group button',
  );
  await user.click(attributeToggle as HTMLElement);
  await user.click(await screen.findByRole('menuitem', { name }));
};

const pickCustomRange = async (
  user: ReturnType<typeof userEvent.setup>,
  {
    attribute,
    placeholder,
    label,
    start,
    end,
  }: {
    attribute: string;
    placeholder: string;
    label: string;
    start: string;
    end: string;
  },
) => {
  await selectAttribute(user, attribute);
  await user.click(await screen.findByRole('button', { name: placeholder }));
  await user.click(await screen.findByRole('option', { name: 'Custom' }));
  await user.type(await screen.findByLabelText(`${label} start date`), start);
  await user.type(await screen.findByLabelText(`${label} end date`), end);
};

const save = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(await screen.findByRole('button', { name: 'Save' }));
};

beforeEach(() => {
  savedConfiguration = { columns: [{ key: 'display_name', shown: true }] };
  savePayloads.length = 0;
});

const SEEN_BOUNDS = ['last_check_in_start', 'last_check_in_end'] as const;
const SCAN_BOUNDS = ['last_scan_start', 'last_scan_end'] as const;

describe('InventoryViews saving custom date ranges', () => {
  it.each([
    ['Last seen', LAST_SEEN, SEEN_BOUNDS, LAST_SCAN, SCAN_BOUNDS],
    ['Last scan', LAST_SCAN, SCAN_BOUNDS, LAST_SEEN, SEEN_BOUNDS],
  ])(
    'keeps the %s range when a later save adds the other one',
    async (_name, first, firstBounds, second, secondBounds) => {
      const user = userEvent.setup();
      renderViews();

      await pickCustomRange(user, first);
      await save(user);

      await waitFor(() => expect(savePayloads).toHaveLength(1));
      const firstHost = savePayloads[0].filters?.host as Record<string, string>;
      for (const bound of firstBounds) {
        expect(firstHost?.[bound]).toEqual(expect.any(String));
      }

      await pickCustomRange(user, second);
      await save(user);

      await waitFor(() => expect(savePayloads).toHaveLength(2));
      const secondHost = savePayloads[1].filters?.host as Record<
        string,
        string
      >;
      // The first range has not been touched since its own save, so the second
      // save rebuilds it from the view's refetched configuration. It has to
      // survive alongside the range that was just added.
      for (const bound of firstBounds) {
        expect(secondHost?.[bound]).toBe(firstHost?.[bound]);
      }
      for (const bound of secondBounds) {
        expect(secondHost?.[bound]).toEqual(expect.any(String));
      }
    },
  );
});
