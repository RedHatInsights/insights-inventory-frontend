import React, { useCallback, useEffect, useMemo } from 'react';
import { useIntl } from 'react-intl';
import { useQueryClient } from '@tanstack/react-query';
import {
  DataView,
  useDataViewPagination,
  useDataViewSort,
} from '@patternfly/react-data-view';
import { DataViewTable } from '@patternfly/react-data-view/dist/dynamic/DataViewTable';
import { useDataViewSelection } from '@patternfly/react-data-view/dist/dynamic/Hooks';
import {
  Button,
  PageSection,
  Pagination,
  Toolbar,
  ToolbarContent,
  ToolbarGroup,
  ToolbarItem,
} from '@patternfly/react-core';
import { DataViewToolbar } from '@patternfly/react-data-view/dist/dynamic/DataViewToolbar';
import { BulkSelect } from '../BulkSelect';
import { useHostIdsWithKessel } from '../../Utilities/hooks/useHostIdsWithKessel';
import { ErrorState } from '@redhat-cloud-services/frontend-components/ErrorState';
import SkeletonTable from '@patternfly/react-component-groups/dist/dynamic/SkeletonTable';
import NoEntitiesFound from '../InventoryTable/NoEntitiesFound';
import { SystemsViewFilters } from './filters/SystemsViewFilters';
import { INITIAL_SORT, useColumns } from './hooks/useColumns';
import { SetURLSearchParams, useSearchParams } from 'react-router-dom';
import { TagsModalProvider } from './TagsModalContext';
import { SystemsViewBulkActions } from './SystemsViewBulkActions';
import { useBulkSelect } from './hooks/useBulkSelect';
import {
  mapSystemsToRows,
  type SystemsViewTableRow,
} from './utils/mapSystemsToRows';
import './SystemsView.scss';
import { InnerScrollContainer } from '@patternfly/react-table';
import { ColumnManagementModalProvider } from './ColumnManagementModalContext';
import {
  DataViewFiltersProvider,
  useDataViewFiltersContext,
} from './DataViewFiltersContext';
import { useOnColumnsSettled } from './hooks/useOnColumnsSettled';
import { useOnFiltersSettled } from './hooks/useOnFiltersSettled';
import { useResetPage } from './hooks/useResetPage';
import { useSystemsViewQuery } from './hooks/useSystemsViewQuery';
import { INITIAL_PAGE, NO_HEADER } from '../InventoryViews/constants';
import { PER_PAGE } from '../../constants';
import { useDebouncedFilters } from './filters/useDebouncedFilters';
import { normalizeLegacySortSearchParams } from './utils/normalizeLegacySortSearchParams';
import {
  EMPTY_SERVICES,
  SORT_DIR_URL_PARAM,
  SORT_URL_PARAM,
} from './constants';
import useInventoryViewsFeatureFlag from '../../Utilities/useInventoryViewsFeatureFlag';
import type { Column } from './columns/types';
import type { System } from '../InventoryViews/hostsQueryOptions';
import type {
  CustomDateRanges,
  SortDirection,
  SystemsViewFetchData,
  SystemsViewFetchParams,
  SystemsViewEvents,
  SystemsViewItem,
} from './types';
import type {
  SystemsViewExportConfig,
  SystemsViewExportState,
} from './export/types';
import { deriveActiveState } from './utils/deriveActiveState';
import {
  resolveColumnSelector,
  type ColumnSelector,
} from './columns/resolveColumnSelector';
import {
  resolveFilterSelector,
  type FilterSelector,
} from './filters/resolveFilterSelector';
import { buildFilterParams } from './filters/buildFilterParams';
import { hasActiveFilterChips } from './filters/defaultValuesFrom';
import type { BoundFilter } from './filters/types';
import type { BulkAction, RowAction } from './actions/types';
import useInventoryViewsColumnsRbacFeatureFlag from '../../Utilities/useInventoryViewsColumnsRbacFeatureFlag';

export type {
  ActionHelpers,
  ActionSpec,
  BulkAction,
  RowAction,
} from './actions/types';

export type { SortDirection } from './types';
export type {
  SystemsViewFetchData,
  SystemsViewItem,
  SystemsViewQueryData,
} from './types';
export type OnSort = (
  _event: React.MouseEvent | React.KeyboardEvent | MouseEvent | undefined,
  newSortBy: string,
  newSortDirection: SortDirection,
) => void;
export type Pagination = ReturnType<typeof useDataViewPagination>;

export type SystemsViewProps<
  TItem extends SystemsViewItem,
  TFilterParams = unknown,
> = {
  /**
   * Unique & stable queryKey prefix (`'hosts'`, `'inventory-views'`). SystemsView keys the
   * inner query as `[queryKeyPrefix, fetchParams]` and invalidates by this prefix after mutations.
   */
  queryKeyPrefix: string;
  /**
   * Fetches the data for table. Receives table state for pagination, sorting, and
   * filtering, and should use those values to fetch from backend.
   */
  fetchData: SystemsViewFetchData<TItem, TFilterParams>;
  /**
   * Selects view's columns from the shared catalog. The returned bound columns are
   * what SystemsView uses. For optimal performance use a stable reference, not an
   * inline definition.
   */
  columns?: ColumnSelector<TItem>;
  /**
   * Selects view's filters from the shared catalog. The returned bound filters are
   * what SystemsView uses. For optimal performance use a stable reference, not an
   * inline definition.
   */
  filters?: FilterSelector<TFilterParams>;
  /**
   * Toolbar bulk actions. For optimal performance use a stable reference, not an
   * inline array.
   */
  bulkActions?: readonly BulkAction<TItem>[];
  /**
   * Per-row kebab actions. For optimal performance use a stable reference, not an
   * inline array.
   */
  rowActions?: readonly RowAction<TItem>[];
  /**
   * Shows the Manage columns toolbar action when inventory views are enabled.
   * Defaults to true for in-app consumers. The federated module forces this off.
   */
  showColumnManagement?: boolean;
  /**
   * Heads each service's filters with its app name in the attribute dropdown
   * (Inventory, Advisor, Vulnerability, ...). For a view that binds filters
   * from several services and has to say which is which; a consumer binding
   * one service's filters wants the plain list. Defaults to off.
   */
  showFilterGroups?: boolean;
  initialSort?: { sortBy: Column['sortBy']; direction: SortDirection };
  /**
   * Custom date ranges the view is configured with, keyed by `filterId`.
   */
  initialCustomDateRanges?: CustomDateRanges;
  /**
   * Observers for various events
   */
  events?: SystemsViewEvents<TItem>;
  /** Export menu config. The export menu renders only when this is provided. */
  exportConfig?: SystemsViewExportConfig<TItem>;
};

interface SystemsViewInnerProps<TItem extends SystemsViewItem, TFilterParams> {
  searchParams: URLSearchParams;
  setSearchParams: SetURLSearchParams;
  queryKeyPrefix: string;
  fetchData: SystemsViewFetchData<TItem, TFilterParams>;
  resolvedDefaultColumns: readonly Column<TItem>[];
  resolvedFilters: readonly BoundFilter<TFilterParams>[];
  bulkActions: readonly BulkAction<TItem>[];
  rowActions: readonly RowAction<TItem>[];
  showColumnManagement: boolean;
  showFilterGroups: boolean;
  initialSort?: { sortBy: Column['sortBy']; direction: SortDirection };
  events?: SystemsViewEvents<TItem>;
  exportConfig?: SystemsViewExportConfig<TItem>;
}

function SystemsViewInner<TItem extends SystemsViewItem, TFilterParams>({
  searchParams,
  setSearchParams,
  queryKeyPrefix,
  fetchData,
  resolvedDefaultColumns,
  resolvedFilters,
  bulkActions,
  rowActions,
  showColumnManagement,
  showFilterGroups,
  initialSort,
  events,
  exportConfig,
}: SystemsViewInnerProps<TItem, TFilterParams>) {
  const intl = useIntl();
  const paginationTitles = {
    optionsToggleAriaLabel: intl.formatMessage({
      id: 'inventory.table.pagination.items-per-page',
      defaultMessage: 'Items per page',
    }),
    perPageSuffix: intl.formatMessage({
      id: 'inventory.table.pagination.per-page-suffix',
      defaultMessage: 'per page',
    }),
    ofWord: intl.formatMessage({
      id: 'inventory.table.pagination.of',
      defaultMessage: 'of',
    }),
  };
  const queryClient = useQueryClient();
  const {
    filters,
    clearAllFilters,
    filtersDifferFromDefaults,
    filtersHydrated,
    customDateRanges,
  } = useDataViewFiltersContext();

  const hasFilterChips = useMemo(
    () => hasActiveFilterChips(filters, resolvedFilters),
    [filters, resolvedFilters],
  );

  const resetFiltersButton = filtersDifferFromDefaults ? (
    <ToolbarItem>
      <Button
        ouiaId="systems-view-header-reset-filters"
        variant="link"
        onClick={clearAllFilters}
        isInline
      >
        {intl.formatMessage({
          id: 'inventory.systems.table.reset-filters',
          defaultMessage: 'Reset filters',
        })}
      </Button>
    </ToolbarItem>
  ) : null;

  const onCustomDateRangesChange = events?.onCustomDateRangesChange;
  useEffect(() => {
    onCustomDateRangesChange?.(customDateRanges);
  }, [customDateRanges, onCustomDateRangesChange]);

  const pagination = useDataViewPagination({
    perPage: PER_PAGE,
    page: INITIAL_PAGE,
    perPageParam: 'per_page',
    searchParams,
    setSearchParams,
  });

  useResetPage(filters, setSearchParams, customDateRanges);

  const debouncedFilters = useDebouncedFilters(filters, resolvedFilters);

  const filterParams = useMemo(
    () =>
      buildFilterParams(resolvedFilters, debouncedFilters, {
        customDateRanges,
      }),
    [resolvedFilters, debouncedFilters, customDateRanges],
  );

  const selection = useDataViewSelection<SystemsViewTableRow<TItem>>({
    matchOption: (a, b) => a.id === b.id,
    initialSelected: [],
  });
  const { selected, setSelected } = selection;

  const sortSearchParams = useMemo(
    () =>
      normalizeLegacySortSearchParams(searchParams, {
        sortParam: SORT_URL_PARAM,
        directionParam: SORT_DIR_URL_PARAM,
      }),
    [searchParams],
  );

  const sort = useDataViewSort({
    initialSort: initialSort ?? INITIAL_SORT,
    defaultDirection: 'asc',
    searchParams: sortSearchParams,
    setSearchParams,
    sortByParam: SORT_URL_PARAM,
    directionParam: SORT_DIR_URL_PARAM,
  });

  const sortBy = sort?.sortBy as Column['sortBy'];
  const { direction, onSort } = sort;

  const fetchParams = useMemo(
    (): SystemsViewFetchParams<TFilterParams> => ({
      page: pagination.page,
      perPage: pagination.perPage,
      sortBy,
      direction,
      filterParams,
    }),
    [pagination.page, pagination.perPage, sortBy, direction, filterParams],
  );

  const { data, isLoading, isFetching, isError, isRecovering } =
    useSystemsViewQuery({
      queryKeyPrefix,
      fetchData,
      fetchParams,
      setSearchParams,
    });
  const rowsData = data?.results;
  const total = data?.total;
  const isInventoryViewsRbacEnabled = useInventoryViewsColumnsRbacFeatureFlag();
  const deniedServices = isInventoryViewsRbacEnabled
    ? (data?.deniedServices ?? EMPTY_SERVICES)
    : EMPTY_SERVICES;

  const onInvalidate = useCallback(() => {
    return queryClient.invalidateQueries({ queryKey: [queryKeyPrefix] });
  }, [queryClient, queryKeyPrefix]);

  const clearSelection = useCallback(() => {
    setSelected([]);
  }, [setSelected]);

  const actionHelpers = useMemo(
    () => ({
      invalidateQuery: onInvalidate,
      clearSelection,
    }),
    [onInvalidate, clearSelection],
  );

  const activeState = isRecovering
    ? 'loading'
    : deriveActiveState({
        data: rowsData,
        isLoading,
        isFetching,
        isError,
      });

  const isInventoryViewsEnabled = useInventoryViewsFeatureFlag();

  const { columns, annotatedDefaults, setColumns, tableHeaderNodes } =
    useColumns({
      defaultColumns: resolvedDefaultColumns,
      sortBy,
      onSort,
      direction,
      isInventoryViewsEnabled,
      deniedServices: deniedServices ?? [],
      hasRowActions: rowActions.length > 0,
    });

  const selectedItems = useMemo(
    () => selected.map((row) => row.meta),
    [selected],
  );

  useOnColumnsSettled({
    onColumnsSettled: events?.onColumnsSettled,
    columns,
  });

  useOnFiltersSettled({
    onFiltersSettled: events?.onFiltersSettled,
    filters: debouncedFilters,
    filtersHydrated,
  });

  // Snapshot of the live table state handed to the consumer's onExport so
  // the consumer — not the table — decides the export scope. Uses the same
  // debounced filters the table query runs on.
  const exportState = useMemo<SystemsViewExportState<TItem>>(
    () => ({
      filters: debouncedFilters,
      customDateRanges,
      columns,
      sortBy,
      direction,
      selectedItems,
      total: total ?? 0,
    }),
    [
      debouncedFilters,
      customDateRanges,
      columns,
      sortBy,
      direction,
      selectedItems,
      total,
    ],
  );

  const onColumnsChange = events?.onColumnsChange;
  // Wrapper to call both setColumns and onColumnsChange when user applies columns in modal.
  // Note: ColumnManagementModal always calls this with direct column array, never with updater function.
  const handleApplyColumns = useCallback(
    (newColumns: React.SetStateAction<readonly Column<TItem>[]>) => {
      setColumns(newColumns);
      // Only notify parent when columns are directly provided (modal always does this)
      if (typeof newColumns !== 'function') {
        onColumnsChange?.(newColumns);
      }
    },
    [setColumns, onColumnsChange],
  );

  // FIXME remove type casting
  const { hostsWithPermissions } = useHostIdsWithKessel(
    rowsData as unknown as System[] | undefined,
  );

  const rows = mapSystemsToRows({
    // FIXME: useHostIdsWithKessel still returns SystemWithPermissions[]
    data: (hostsWithPermissions ?? rowsData) as TItem[] | undefined,
    columns,
    isInventoryViewsEnabled,
    rowActions,
    actionHelpers,
  });

  const selectedSystems = selectedItems;

  const { isPageSelected, isPartiallySelected, onBulkSelect } = useBulkSelect({
    selection,
    rows,
    total,
  });

  const systemsTableClassName = [
    'ins-c-systems-view-table',
    isInventoryViewsEnabled && 'ins-c-systems-view-table--scroll-layout',
  ]
    .filter(Boolean)
    .join(' ');

  const systemsTable = (
    <DataViewTable
      aria-label={intl.formatMessage({
        id: 'inventory.systems.table.aria-label',
        defaultMessage: 'Systems table',
      })}
      variant="compact"
      ouiaId="systems-view-table"
      columns={tableHeaderNodes}
      className={systemsTableClassName}
      rows={rows}
      headStates={{
        loading: NO_HEADER,
        empty: NO_HEADER,
        error: NO_HEADER,
      }}
      bodyStates={{
        loading: (
          <SkeletonTable
            isSelectable
            rowsCount={pagination.perPage}
            columns={tableHeaderNodes}
          />
        ),
        empty: <NoEntitiesFound />,
        error: (
          <ErrorState
            ouiaId="error-state"
            titleText="Unable to load data"
            bodyText="There was an error retrieving data. Check your connection and reload the page."
          />
        ),
      }}
    />
  );

  return (
    <TagsModalProvider>
      <ColumnManagementModalProvider
        columns={columns}
        defaultColumns={annotatedDefaults}
        setColumns={handleApplyColumns}
      >
        <DataView selection={selection} activeState={activeState}>
          <PageSection hasBodyWrapper={false}>
            <DataViewToolbar
              className={
                !hasFilterChips && filtersDifferFromDefaults
                  ? 'ins-c-systems-view-toolbar ins-c-systems-view-toolbar--with-reset-row'
                  : 'ins-c-systems-view-toolbar'
              }
              ouiaId="systems-view-header"
              clearAllFilters={clearAllFilters}
              customLabelGroupContent={
                // Always pass a node so DataViewToolbar does not fall back to
                // "Clear filters", which would no-op at spec defaults.
                <>{hasFilterChips ? resetFiltersButton : null}</>
              }
              bulkSelect={
                <BulkSelect
                  pageCount={rows.length}
                  // canSelectAll disabled see JIRA: RHINENG-22312 for details
                  totalCount={total}
                  selectedCount={selected.length}
                  pagePartiallySelected={isPartiallySelected}
                  pageSelected={isPageSelected}
                  onSelect={onBulkSelect}
                />
              }
              filters={
                resolvedFilters.length > 0 ? (
                  <SystemsViewFilters showFilterGroups={showFilterGroups} />
                ) : undefined
              }
              actions={
                <SystemsViewBulkActions
                  selectedSystems={selectedSystems}
                  activeState={activeState}
                  bulkActions={bulkActions}
                  actionHelpers={actionHelpers}
                  showColumnManagement={showColumnManagement}
                  exportConfig={exportConfig}
                  exportState={exportState}
                />
              }
              pagination={
                <Pagination
                  isCompact
                  itemCount={total}
                  {...pagination}
                  titles={paginationTitles}
                />
              }
            />
            {/* PF hides the chip row at 0 chips; this row matches that chip-row layout. */}
            {!hasFilterChips && resetFiltersButton ? (
              <Toolbar
                className="ins-c-systems-view-reset-filters-row"
                ouiaId="systems-view-header-reset-row"
              >
                <ToolbarContent>
                  <ToolbarGroup variant="action-group-inline">
                    {resetFiltersButton}
                  </ToolbarGroup>
                </ToolbarContent>
              </Toolbar>
            ) : null}
            {isInventoryViewsEnabled ? (
              <InnerScrollContainer className="ins-c-systems-view-table-scroll">
                {systemsTable}
              </InnerScrollContainer>
            ) : (
              systemsTable
            )}
            <DataViewToolbar
              ouiaId="systems-view-footer"
              pagination={
                <Pagination
                  itemCount={total}
                  {...pagination}
                  titles={paginationTitles}
                />
              }
            />
          </PageSection>
        </DataView>
      </ColumnManagementModalProvider>
    </TagsModalProvider>
  );
}

const EMPTY_ACTIONS = [] as const;

export function SystemsView<
  TItem extends SystemsViewItem,
  TFilterParams = unknown,
>({
  queryKeyPrefix,
  fetchData,
  columns,
  filters,
  bulkActions = EMPTY_ACTIONS,
  rowActions = EMPTY_ACTIONS,
  showColumnManagement = true,
  showFilterGroups = false,
  initialSort,
  initialCustomDateRanges,
  events,
  exportConfig,
}: SystemsViewProps<TItem, TFilterParams>) {
  const [searchParams, setSearchParams] = useSearchParams();
  const resolvedDefaultColumns = useMemo(
    () => resolveColumnSelector(columns),
    [columns],
  );
  const resolvedFilters = useMemo(
    () => resolveFilterSelector(filters),
    [filters],
  );

  return (
    <DataViewFiltersProvider
      searchParams={searchParams}
      setSearchParams={setSearchParams}
      resolvedFilters={resolvedFilters}
      initialCustomDateRanges={initialCustomDateRanges}
    >
      <SystemsViewInner
        searchParams={searchParams}
        setSearchParams={setSearchParams}
        queryKeyPrefix={queryKeyPrefix}
        fetchData={fetchData}
        resolvedDefaultColumns={resolvedDefaultColumns}
        resolvedFilters={resolvedFilters}
        bulkActions={bulkActions}
        rowActions={rowActions}
        showColumnManagement={showColumnManagement}
        showFilterGroups={showFilterGroups}
        initialSort={initialSort}
        events={events}
        exportConfig={exportConfig}
      />
    </DataViewFiltersProvider>
  );
}

export default SystemsView;
