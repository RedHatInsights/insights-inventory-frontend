import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useDataViewFilters } from '@patternfly/react-data-view';
import type { FilterSpec } from './filters/types';
import {
  defaultValuesFrom,
  filtersDifferFromDefaults as specFiltersDiffer,
  isEmptyFilterValue,
} from './filters/defaultValuesFrom';
import {
  normalizeLastSeenFilterValue,
  SYSTEMS_VIEW_WORKSPACE_FILTER_PARAM,
} from './constants';
import { useConditionalRBAC } from '../../Utilities/hooks/useConditionalRBAC';
import { GENERAL_GROUPS_READ_PERMISSION } from '../../constants';
import { useUngroupedWorkspaceId } from '../../hooks/useUngroupedWorkspaceId';
import type {
  CustomDateRanges,
  LastSeenCustomRange,
  SystemsViewFilterState,
} from './types';

export type { CustomDateRanges, LastSeenCustomRange } from './types';

export interface DataViewFiltersContextValue {
  filters: SystemsViewFilterState;
  resolvedFilters: readonly FilterSpec[];
  onSetFilters: (_: Partial<SystemsViewFilterState>) => void;
  clearAllFilters: () => void;
  /** True once live toolbar values differ from resolved spec `defaultValue`s. */
  filtersDifferFromDefaults: boolean;
  /** True after this mount has written missing spec defaults. */
  filtersHydrated: boolean;
  /** Every date filter's custom range, keyed by `filterId`. */
  customDateRanges: CustomDateRanges;
  /** Writes one date filter's custom range; `null` drops it. */
  setCustomDateRange: (
    filterId: string,
    range: React.SetStateAction<LastSeenCustomRange>,
  ) => void;
  lastSeenCustomRange: LastSeenCustomRange;
  setLastSeenCustomRange: React.Dispatch<
    React.SetStateAction<LastSeenCustomRange>
  >;
  /** Kessel ungrouped workspace UUID when `/groups?group_type=ungrouped-hosts` returns it */
  ungroupedWorkspaceId: string | undefined;
}

export const LAST_SEEN_FILTER_ID = 'last_seen';

const DataViewFiltersContext =
  createContext<DataViewFiltersContextValue | null>(null);

/** Exported for tests that need to wrap with a provider */
export { DataViewFiltersContext };

export const useDataViewFiltersContext = () => {
  const context = useContext(DataViewFiltersContext);
  if (!context) {
    throw new Error(
      'useDataViewFiltersContext must be used within DataViewFiltersProvider',
    );
  }
  return context;
};

type SearchParamsTuple = ReturnType<
  typeof import('react-router-dom').useSearchParams
>;

interface DataViewFiltersProviderProps {
  children: React.ReactNode;
  resolvedFilters: readonly FilterSpec[];
  searchParams: SearchParamsTuple[0];
  setSearchParams: SearchParamsTuple[1];
  initialLastSeenCustomRange?: LastSeenCustomRange;
}

export const DataViewFiltersProvider = ({
  children,
  resolvedFilters,
  searchParams,
  setSearchParams,
  initialLastSeenCustomRange,
}: DataViewFiltersProviderProps) => {
  // Seeds the ranges on mount, and is what "Reset filters" restores them to.
  // Follows the props rather than freezing at mount, so a save mid-session
  // resets to the dates that save wrote.
  const defaultCustomDateRanges = useMemo<CustomDateRanges>(
    () => ({
      ...(initialLastSeenCustomRange && {
        [LAST_SEEN_FILTER_ID]: initialLastSeenCustomRange,
      }),
    }),
    [initialLastSeenCustomRange],
  );

  const [customDateRanges, setCustomDateRanges] = useState<CustomDateRanges>(
    () => defaultCustomDateRanges,
  );

  const setCustomDateRange = useCallback(
    (filterId: string, range: React.SetStateAction<LastSeenCustomRange>) =>
      setCustomDateRanges((previous) => {
        const next =
          typeof range === 'function'
            ? range(previous[filterId] ?? null)
            : range;
        if ((previous[filterId] ?? null) === next) {
          return previous;
        }
        if (!next) {
          if (!(filterId in previous)) {
            return previous;
          }
          const { [filterId]: _dropped, ...rest } = previous;
          return rest;
        }
        return { ...previous, [filterId]: next };
      }),
    [],
  );

  const lastSeenCustomRange = customDateRanges[LAST_SEEN_FILTER_ID] ?? null;

  const setLastSeenCustomRange = useCallback(
    (range: React.SetStateAction<LastSeenCustomRange>) =>
      setCustomDateRange(LAST_SEEN_FILTER_ID, range),
    [setCustomDateRange],
  );

  const { hasAccess } = useConditionalRBAC(
    [GENERAL_GROUPS_READ_PERMISSION],
    true,
    false,
  );

  const hasWorkspaceFilter = resolvedFilters.some(
    (spec) => spec.filterId === SYSTEMS_VIEW_WORKSPACE_FILTER_PARAM,
  );
  const dateRangeFilterIds = useMemo(
    () =>
      resolvedFilters
        .filter((spec) => spec.type === 'date-range')
        .map((spec) => spec.filterId),
    [resolvedFilters],
  );

  const specDefaultValues = useMemo(
    () => defaultValuesFrom(resolvedFilters),
    [resolvedFilters],
  );

  const { data: ungroupedWorkspaceId } = useUngroupedWorkspaceId(
    hasAccess && hasWorkspaceFilter,
  );

  const { filters: rawFilters, onSetFilters } =
    useDataViewFilters<SystemsViewFilterState>({
      initialFilters: specDefaultValues,
      searchParams,
      setSearchParams,
    });

  const [hasHydratedDefaults, setHasHydratedDefaults] = useState(false);

  const workspaceFilterIds = rawFilters[SYSTEMS_VIEW_WORKSPACE_FILTER_PARAM];

  // Every date filter shares the Last seen preset keys, so one normalizer
  // guards them all — a junk key from the URL must not reach the toolbar.
  const filters = useMemo(() => {
    if (dateRangeFilterIds.length === 0) return rawFilters;
    const normalized = { ...rawFilters };
    for (const filterId of dateRangeFilterIds) {
      normalized[filterId] = normalizeLastSeenFilterValue(rawFilters[filterId]);
    }
    return normalized;
  }, [dateRangeFilterIds, rawFilters]);

  useEffect(() => {
    setCustomDateRanges((previous) => {
      const stale = Object.keys(previous).filter(
        (filterId) =>
          normalizeLastSeenFilterValue(rawFilters[filterId]) !== 'custom',
      );
      if (stale.length === 0) {
        return previous;
      }
      const next: Record<string, LastSeenCustomRange> = { ...previous };
      for (const filterId of stale) {
        delete next[filterId];
      }
      return next;
    });
  }, [rawFilters]);

  useEffect(() => {
    if (!hasWorkspaceFilter || !ungroupedWorkspaceId) {
      return;
    }
    if (
      !Array.isArray(workspaceFilterIds) ||
      !workspaceFilterIds.includes('')
    ) {
      return;
    }
    onSetFilters({
      [SYSTEMS_VIEW_WORKSPACE_FILTER_PARAM]: workspaceFilterIds.map((id) =>
        id === '' ? ungroupedWorkspaceId : id,
      ),
    });
  }, [
    hasWorkspaceFilter,
    ungroupedWorkspaceId,
    workspaceFilterIds,
    onSetFilters,
  ]);

  useEffect(() => {
    if (hasHydratedDefaults) {
      return;
    }

    const updates: Partial<SystemsViewFilterState> = {};
    for (const spec of resolvedFilters) {
      // Decide from the URL, not rawFilters: PF's useDataViewFilters seeds text
      // filters from initialFilters when the param is absent (get() -> null),
      // so rawFilters already carries the default and would never look "empty".
      // Array filters seed from getAll() -> [], so they read empty as expected.
      const hasUrlValue = searchParams.getAll(spec.filterId).length > 0;
      if (!hasUrlValue && !isEmptyFilterValue(spec.defaultValue)) {
        updates[spec.filterId] = spec.defaultValue;
      }
    }
    if (Object.keys(updates).length > 0) {
      onSetFilters(updates);
    }
    setHasHydratedDefaults(true);
  }, [hasHydratedDefaults, searchParams, resolvedFilters, onSetFilters]);

  const clearAllFilters = useCallback(() => {
    // Restore, not clear: a view saved on a custom range defaults to the key
    // `custom`, so dropping the dates leaves the chip reading "Custom".
    setCustomDateRanges(defaultCustomDateRanges);
    onSetFilters({ ...specDefaultValues });
  }, [defaultCustomDateRanges, specDefaultValues, onSetFilters]);

  const filtersDifferFromDefaults = useMemo(
    () => hasHydratedDefaults && specFiltersDiffer(filters, resolvedFilters),
    [hasHydratedDefaults, filters, resolvedFilters],
  );

  const value = useMemo(
    () => ({
      filters,
      resolvedFilters,
      onSetFilters,
      clearAllFilters,
      filtersDifferFromDefaults,
      filtersHydrated: hasHydratedDefaults,
      customDateRanges,
      setCustomDateRange,
      lastSeenCustomRange,
      setLastSeenCustomRange,
      ungroupedWorkspaceId,
    }),
    [
      filters,
      resolvedFilters,
      onSetFilters,
      clearAllFilters,
      filtersDifferFromDefaults,
      hasHydratedDefaults,
      customDateRanges,
      setCustomDateRange,
      lastSeenCustomRange,
      setLastSeenCustomRange,
      ungroupedWorkspaceId,
    ],
  );

  return (
    <DataViewFiltersContext.Provider value={value}>
      {children}
    </DataViewFiltersContext.Provider>
  );
};
