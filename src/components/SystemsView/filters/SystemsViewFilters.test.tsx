import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, jest } from '@jest/globals';
import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { DataViewToolbar } from '@patternfly/react-data-view/dist/dynamic/DataViewToolbar';
import {
  TestWrapper,
  createTestQueryClient,
} from '../../../Utilities/TestingUtilities';
import { t_global_font_size_body_sm } from '@patternfly/react-tokens';
import {
  DataViewFiltersProvider,
  useDataViewFiltersContext,
} from '../DataViewFiltersContext';
import { SystemsViewFilters } from './SystemsViewFilters';
import {
  hostnameSpec,
  lastSeenSpec,
  statusSpec,
} from './inventory/filterDefinitions';
import { lastScanSpec } from './malware/filterDefinitions';
import { recommendationSeveritySpec } from './advisor/filterDefinitions';
import {
  cveSeveritySpec,
  knownExploitSpec,
} from './vulnerability/filterDefinitions';
import { filterCatalog } from './catalog';
import { selectLegacyInventoryFilters } from '../../InventoryViews/selectLegacyInventoryFilters';
import type { FilterSpec } from './types';
import type { LastScanCustomRange, LastSeenCustomRange } from '../types';

jest.mock('../../../Utilities/hooks/useConditionalRBAC', () => ({
  useConditionalRBAC: jest.fn(() => ({ hasAccess: true, isOrgAdmin: false })),
}));

/** Stands in for SystemsView's own "Reset filters" toolbar action. */
const ResetFiltersButton = () => {
  const { clearAllFilters } = useDataViewFiltersContext();
  return (
    <button type="button" onClick={clearAllFilters}>
      Reset filters
    </button>
  );
};

type HarnessOptions = {
  resolvedFilters: readonly FilterSpec[];
  showFilterGroups?: boolean;
  initialLastSeenCustomRange?: LastSeenCustomRange;
  initialLastScanCustomRange?: LastScanCustomRange;
};

function FiltersToolbarHarness({
  resolvedFilters,
  showFilterGroups,
  initialLastSeenCustomRange,
  initialLastScanCustomRange,
}: HarnessOptions) {
  const [searchParams, setSearchParams] = useSearchParams();

  return (
    <DataViewFiltersProvider
      searchParams={searchParams}
      setSearchParams={setSearchParams}
      resolvedFilters={resolvedFilters}
      initialLastSeenCustomRange={initialLastSeenCustomRange}
      initialLastScanCustomRange={initialLastScanCustomRange}
    >
      <DataViewToolbar
        filters={<SystemsViewFilters showFilterGroups={showFilterGroups} />}
      />
      <ResetFiltersButton />
    </DataViewFiltersProvider>
  );
}

const renderFiltersToolbar = (
  resolvedFilters: readonly FilterSpec[],
  initialRoute = '/',
  showFilterGroups = false,
  seededRanges: Pick<
    HarnessOptions,
    'initialLastSeenCustomRange' | 'initialLastScanCustomRange'
  > = {},
) =>
  render(
    <TestWrapper
      client={createTestQueryClient()}
      routerProps={{ initialEntries: [initialRoute] }}
    >
      <FiltersToolbarHarness
        resolvedFilters={resolvedFilters}
        showFilterGroups={showFilterGroups}
        {...seededRanges}
      />
    </TestWrapper>,
  );

/** Grouping is opt-in; these specs come from several services. */
const renderGroupedToolbar = (
  resolvedFilters: readonly FilterSpec[],
  initialRoute = '/',
) => renderFiltersToolbar(resolvedFilters, initialRoute, true);

describe('SystemsViewFilters', () => {
  it('renders only the passed specs, in array order', async () => {
    renderFiltersToolbar([statusSpec, hostnameSpec]);

    const user = userEvent.setup();
    // Attribute toggle label is the first spec's title (`DataViewFilters`).
    await user.click(screen.getByRole('button', { name: 'Status' }));

    const menuItems = screen.getAllByRole('menuitem');
    expect(menuItems.map((item) => item.textContent)).toEqual([
      'Status',
      'Name',
    ]);
    expect(
      screen.queryByRole('menuitem', { name: 'Tags' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('menuitem', { name: 'Workspace' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('menuitem', { name: 'Last seen' }),
    ).not.toBeInTheDocument();
  });

  it('hides a control when that factory is dropped from the inventory selector', async () => {
    renderFiltersToolbar(
      selectLegacyInventoryFilters(filterCatalog).filter(
        (filter) => filter.filterId !== 'tags',
      ),
    );

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Name' }));

    expect(screen.getByRole('menuitem', { name: 'Name' })).toBeInTheDocument();
    expect(
      screen.getByRole('menuitem', { name: 'Status' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('menuitem', { name: 'Tags' }),
    ).not.toBeInTheDocument();
  });

  it('omits the last-seen date range when that spec is not in the list', () => {
    renderFiltersToolbar([hostnameSpec], '/?last_seen=custom');

    expect(
      screen.queryByLabelText('Last seen start date'),
    ).not.toBeInTheDocument();
  });

  it('shows the last-seen date range when custom is selected on the active attribute', () => {
    renderFiltersToolbar([lastSeenSpec, hostnameSpec], '/?last_seen=custom');

    expect(screen.getByLabelText('Last seen start date')).toBeInTheDocument();
  });

  // The range picker belongs to its filter, not to the toolbar. Rendering it
  // outside put one picker per date filter on screen at once, with nothing to
  // say which was which — and that does not survive a third date filter.
  it('hides the date range while another attribute is selected', () => {
    renderFiltersToolbar([hostnameSpec, lastSeenSpec], '/?last_seen=custom');

    expect(
      screen.queryByLabelText('Last seen start date'),
    ).not.toBeInTheDocument();
  });

  it('shows one date range at a time, and keeps both when switching attribute', async () => {
    const user = userEvent.setup();
    renderFiltersToolbar(
      [lastSeenSpec, lastScanSpec],
      '/?last_seen=custom&last_scan=custom',
    );

    await user.type(
      screen.getByLabelText('Last seen start date'),
      '2025-01-01',
    );
    expect(
      screen.queryByLabelText('Last scan start date'),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Last seen' }));
    await user.click(
      await screen.findByRole('menuitem', { name: 'Last scan' }),
    );

    await user.type(
      await screen.findByLabelText('Last scan start date'),
      '2025-03-01',
    );
    expect(
      screen.queryByLabelText('Last seen start date'),
    ).not.toBeInTheDocument();

    // Switching back shows the Last seen range the first edit stored.
    await user.click(screen.getByRole('button', { name: 'Last scan' }));
    await user.click(
      await screen.findByRole('menuitem', { name: 'Last seen' }),
    );

    await waitFor(() =>
      expect(screen.getByLabelText('Last seen start date')).toHaveValue(
        '2025-01-01',
      ),
    );
  });

  it('labels the applied-filter chip with the custom dates, not "Custom"', async () => {
    const user = userEvent.setup();
    renderFiltersToolbar([lastSeenSpec], '/?last_seen=custom');

    // Stay inside the current year so the chip omits it.
    const year = new Date().getFullYear();
    await user.type(
      screen.getByLabelText('Last seen start date'),
      `${year}-01-01`,
    );
    await user.type(
      screen.getByLabelText('Last seen end date'),
      `${year}-01-05`,
    );

    expect(await screen.findByText('Jan 1 – Jan 5')).toBeInTheDocument();
    // The chip's own close button reads the dates too, not "[object Object]".
    expect(
      screen.getByRole('button', { name: 'Close Jan 1 – Jan 5' }),
    ).toBeInTheDocument();
  });

  // "Reset filters" restores the active view's saved configuration. The spec
  // `defaultValue`s carry that for everything on the URL, but a date filter's
  // dates are not on the URL — resetting without them left the chip reading
  // "Custom" with no range behind it.
  it("restores the view's saved dates when filters are reset", async () => {
    const user = userEvent.setup();
    const year = new Date().getFullYear();
    const savedView = [
      { ...lastSeenSpec, defaultValue: 'custom' as const },
      { ...lastScanSpec, defaultValue: 'custom' as const },
    ];

    renderFiltersToolbar(
      savedView,
      '/?last_seen=custom&last_scan=custom',
      false,
      {
        initialLastSeenCustomRange: {
          start: `${year}-10-01T00:00:00.000Z`,
          end: `${year}-10-15T23:59:59.999Z`,
        },
        initialLastScanCustomRange: {
          start: `${year}-11-01T00:00:00.000Z`,
          end: `${year}-11-30T23:59:59.999Z`,
        },
      },
    );

    expect(await screen.findByText('Oct 1 – Oct 15')).toBeInTheDocument();
    expect(screen.getByText('Nov 1 – Nov 30')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Close Oct 1 – Oct 15' }),
    );
    await user.click(
      screen.getByRole('button', { name: 'Close Nov 1 – Nov 30' }),
    );
    await waitFor(() =>
      expect(screen.queryByText('Oct 1 – Oct 15')).not.toBeInTheDocument(),
    );

    await user.click(screen.getByRole('button', { name: 'Reset filters' }));

    expect(await screen.findByText('Oct 1 – Oct 15')).toBeInTheDocument();
    expect(screen.getByText('Nov 1 – Nov 30')).toBeInTheDocument();
  });

  describe('app grouping in the attribute dropdown', () => {
    // Deliberately interleaved so a passing assertion proves regrouping, not
    // just that the input order was preserved.
    const mixedSpecs = [
      cveSeveritySpec,
      hostnameSpec,
      recommendationSeveritySpec,
      statusSpec,
      knownExploitSpec,
    ];

    const openAttributeMenu = async () => {
      const user = userEvent.setup();
      // Toggle label is the first spec's title, which grouping does not change.
      await user.click(screen.getByRole('button', { name: 'CVE severity' }));
      return user;
    };

    it('stays off by default, so other pages keep the plain list', async () => {
      // Same multi-service specs, without opting in.
      renderFiltersToolbar(mixedSpecs);
      await openAttributeMenu();

      expect(screen.queryByRole('heading')).not.toBeInTheDocument();
      expect(screen.queryByRole('separator')).not.toBeInTheDocument();
      // Every filter is still listed, just unheaded.
      expect(screen.getAllByRole('menuitem')).toHaveLength(mixedSpecs.length);
    });

    it('heads each service group and orders them by APP_GROUP_ORDER', async () => {
      renderGroupedToolbar(mixedSpecs);
      await openAttributeMenu();

      expect(
        screen.getAllByRole('heading').map((heading) => heading.textContent),
      ).toEqual(['Inventory', 'Advisor', 'Vulnerability']);
    });

    it('lists each service its own filters, keeping within-service order', async () => {
      renderGroupedToolbar(mixedSpecs);
      await openAttributeMenu();

      expect(
        screen.getAllByRole('menuitem').map((item) => item.textContent),
      ).toEqual([
        'Name',
        'Status',
        'Recommendation severity',
        'CVE severity',
        'Known exploit',
      ]);
    });

    it('draws a divider between groups but not above the first', async () => {
      renderGroupedToolbar(mixedSpecs);
      await openAttributeMenu();

      expect(screen.getAllByRole('separator')).toHaveLength(2);
    });

    it('omits headings a view binds no filters for', async () => {
      renderGroupedToolbar([hostnameSpec, statusSpec]);

      const user = userEvent.setup();
      await user.click(screen.getByRole('button', { name: 'Name' }));

      expect(
        screen.getAllByRole('heading').map((heading) => heading.textContent),
      ).toEqual(['Inventory']);
      expect(screen.queryByRole('separator')).not.toBeInTheDocument();
    });

    it('selecting a grouped filter shows that filter control', async () => {
      renderGroupedToolbar(mixedSpecs);
      const user = await openAttributeMenu();

      await user.click(
        screen.getByRole('menuitem', { name: 'Recommendation severity' }),
      );

      expect(
        screen.getByRole('button', { name: 'Recommendation severity' }),
      ).toBeInTheDocument();
    });

    it('tells same-titled filters from two services apart', async () => {
      // No shipped title collides today, and this is not a proposal to change
      // one — titles are UX copy. It is a guard: nothing makes `title` unique,
      // so this pins the toolbar's behaviour if two ever do match. The title
      // here is deliberately synthetic; the placeholders only exist to tell
      // the two controls apart in the assertions.
      const advisorSpec = {
        ...recommendationSeveritySpec,
        title: 'Shared title',
        placeholder: 'Advisor control',
      };
      const vulnerabilitySpec = {
        ...cveSeveritySpec,
        title: 'Shared title',
        placeholder: 'Vulnerability control',
      };
      renderGroupedToolbar([advisorSpec, vulnerabilitySpec]);

      // First spec is active on mount, so only its control is in the toolbar.
      expect(
        screen.getByRole('button', { name: 'Advisor control' }),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole('button', { name: 'Vulnerability control' }),
      ).not.toBeInTheDocument();

      const user = userEvent.setup();
      await user.click(screen.getByRole('button', { name: 'Shared title' }));
      // Advisor leads Vulnerability in APP_GROUP_ORDER, so [1] is the CVE one.
      await user.click(
        screen.getAllByRole('menuitem', { name: 'Shared title' })[1],
      );

      // Matching on title instead of filterId would show both at once here.
      expect(
        screen.getByRole('button', { name: 'Vulnerability control' }),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole('button', { name: 'Advisor control' }),
      ).not.toBeInTheDocument();
    });

    it('leaves the applied-filter chip free of the group name', async () => {
      renderGroupedToolbar(mixedSpecs, '/?hostname_or_id=web-01');

      // Chip reads the filter's own chipTitle ("Display name"), not "Inventory".
      expect(screen.getByText('Display name')).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /close web-01/i }),
      ).toBeInTheDocument();
      expect(screen.queryByText('Inventory')).not.toBeInTheDocument();
    });
  });

  it('lets chip-X remove a Name chip when that spec has a stamped defaultValue', async () => {
    renderFiltersToolbar(
      [{ ...hostnameSpec, defaultValue: 'web-01' }],
      '/?hostname_or_id=web-01',
    );

    expect(screen.getByDisplayValue('web-01')).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /close web-01/i }));

    await waitFor(() => {
      expect(screen.queryByDisplayValue('web-01')).not.toBeInTheDocument();
    });
  });
});
