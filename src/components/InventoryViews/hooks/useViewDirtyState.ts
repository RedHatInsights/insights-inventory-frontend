import { useMemo } from 'react';
import type { ViewConfiguration } from '../../../api/inventoryViewsApi';
import type { Column } from '../../SystemsView/columns/types';
import {
  SORT_URL_PARAM,
  SORT_DIR_URL_PARAM,
} from '../../SystemsView/constants';
import { INITIAL_SORT } from '../../SystemsView/hooks/useColumns';
import { inventoryViewsFilterSpecs } from '../inventoryViewsFilterSpecs';
import { isTagColumnKey } from '../tagKeys';
import {
  parseViewConfigLastScanCustomRange,
  parseViewConfigLastSeenCustomRange,
} from '../utils/viewConfigFilters';
import type {
  LastScanCustomRange,
  LastSeenCustomRange,
} from '../../SystemsView/types';

export const FILTER_PARAM_KEYS = inventoryViewsFilterSpecs.map(
  (spec) => spec.filterId,
);

type ColumnVisibility = Pick<Column, 'key' | 'isShown'>;

interface UseViewDirtyStateParams {
  activeViewId: string;
  savedConfiguration?: ViewConfiguration;
  searchParams: URLSearchParams;
  baselineColumns?: readonly ColumnVisibility[];
  currentColumns?: readonly ColumnVisibility[];
  currentLastSeenCustomRange?: LastSeenCustomRange;
  currentLastScanCustomRange?: LastScanCustomRange;
  defaultValues?: Record<string, unknown>;
  filterParamKeys?: readonly string[];
}

export const isSortDirty = (
  searchParams: URLSearchParams,
  savedSort?: ViewConfiguration['sort'],
): boolean => {
  const currentKey = searchParams.get(SORT_URL_PARAM);
  const currentDir = searchParams.get(SORT_DIR_URL_PARAM);

  if (!currentKey && !currentDir) return false;

  const savedKey = savedSort?.key ?? INITIAL_SORT.sortBy;
  const savedDir = savedSort?.direction ?? INITIAL_SORT.direction;

  return (
    (currentKey ?? savedKey) !== savedKey ||
    (currentDir ?? savedDir) !== savedDir
  );
};

export const areFiltersDirty = (
  searchParams: URLSearchParams,
  defaultValues?: Record<string, unknown>,
  effectiveLastSeenCustomRange?: LastSeenCustomRange,
  filterParamKeys: readonly string[] = FILTER_PARAM_KEYS,
  effectiveLastScanCustomRange?: LastScanCustomRange,
): boolean => {
  const defaults = (defaultValues ?? {}) as Record<string, unknown>;
  const hasEffectiveCustomRange: Record<string, boolean> = {
    last_seen: Boolean(
      effectiveLastSeenCustomRange?.start || effectiveLastSeenCustomRange?.end,
    ),
    last_scan: Boolean(
      effectiveLastScanCustomRange?.start || effectiveLastScanCustomRange?.end,
    ),
  };

  for (const key of filterParamKeys) {
    let current = searchParams.getAll(key).sort();

    if (
      key in hasEffectiveCustomRange &&
      !hasEffectiveCustomRange[key] &&
      current.length === 1 &&
      current[0] === 'custom'
    ) {
      current = [];
    }

    const rawSaved = defaults[key];
    let saved: string[];
    if (Array.isArray(rawSaved)) {
      saved = rawSaved.map(String).sort();
    } else if (typeof rawSaved === 'string' && rawSaved !== '') {
      saved = [rawSaved];
    } else if (typeof rawSaved === 'object' && rawSaved !== null) {
      // Skip nested objects like system_profile filters - these are handled
      // by DataViewFiltersContext and already synchronized with URL params
      continue;
    } else {
      saved = [];
    }

    if (current.length !== saved.length) return true;
    if (current.some((v, i) => v !== saved[i])) return true;
  }

  return false;
};

/**
 * The custom Last seen range lives in in-memory state, not the URL, so areFiltersDirty
 * cannot see it: editing a saved custom range keeps `last_seen=custom` in searchParams
 * unchanged. This compares the live range against the saved one directly.
 *
 *  @param savedConfiguration - The view's saved configuration.
 *  @param currentRange       - Live range; `undefined` means untouched (never dirty).
 *  @returns                  True when the live range differs from the saved one.
 */
export const isLastSeenCustomRangeDirty = (
  savedConfiguration: ViewConfiguration | undefined,
  currentRange: LastSeenCustomRange | undefined,
): boolean => {
  if (currentRange === undefined) return false;

  const saved = parseViewConfigLastSeenCustomRange(savedConfiguration?.filters);
  return (
    (currentRange?.start ?? '') !== (saved?.start ?? '') ||
    (currentRange?.end ?? '') !== (saved?.end ?? '')
  );
};

/** Malware counterpart of `isLastSeenCustomRangeDirty`. */
export const isLastScanCustomRangeDirty = (
  savedConfiguration: ViewConfiguration | undefined,
  currentRange: LastScanCustomRange | undefined,
): boolean => {
  if (currentRange === undefined) return false;

  const saved = parseViewConfigLastScanCustomRange(savedConfiguration?.filters);
  return (
    (currentRange?.start ?? '') !== (saved?.start ?? '') ||
    (currentRange?.end ?? '') !== (saved?.end ?? '')
  );
};

/** Shown columns, plus every tag column even when it is unchecked. */
const persistedColumnSignature = (
  columns: readonly ColumnVisibility[],
): string[] =>
  columns.flatMap((column) => {
    const key = column.key == null ? '' : String(column.key);
    if (!key) return [];
    if (column.isShown || isTagColumnKey(key)) {
      return [`${key}:${column.isShown === true}`];
    }
    return [];
  });

export const areColumnsDirty = (
  baselineColumns?: readonly ColumnVisibility[],
  currentColumns?: readonly ColumnVisibility[],
): boolean => {
  if (!baselineColumns || !currentColumns) return false;

  const baseline = persistedColumnSignature(baselineColumns);
  const current = persistedColumnSignature(currentColumns);
  if (baseline.length !== current.length) return true;
  return baseline.some((key, index) => key !== current[index]);
};

export const useViewDirtyState = ({
  savedConfiguration,
  searchParams,
  baselineColumns,
  currentColumns,
  currentLastSeenCustomRange,
  currentLastScanCustomRange,
  defaultValues,
  filterParamKeys = FILTER_PARAM_KEYS,
}: UseViewDirtyStateParams) =>
  useMemo(() => {
    const effectiveLastSeenCustomRange =
      currentLastSeenCustomRange === undefined
        ? parseViewConfigLastSeenCustomRange(savedConfiguration?.filters)
        : currentLastSeenCustomRange;
    const effectiveLastScanCustomRange =
      currentLastScanCustomRange === undefined
        ? parseViewConfigLastScanCustomRange(savedConfiguration?.filters)
        : currentLastScanCustomRange;

    const sortIsDirty = isSortDirty(searchParams, savedConfiguration?.sort);
    const filtersAreDirty = areFiltersDirty(
      searchParams,
      defaultValues,
      effectiveLastSeenCustomRange,
      filterParamKeys,
      effectiveLastScanCustomRange,
    );
    const columnsAreDirty = areColumnsDirty(baselineColumns, currentColumns);
    const lastSeenRangeIsDirty = isLastSeenCustomRangeDirty(
      savedConfiguration,
      currentLastSeenCustomRange,
    );
    const lastScanRangeIsDirty = isLastScanCustomRangeDirty(
      savedConfiguration,
      currentLastScanCustomRange,
    );

    return (
      sortIsDirty ||
      filtersAreDirty ||
      columnsAreDirty ||
      lastSeenRangeIsDirty ||
      lastScanRangeIsDirty
    );
  }, [
    savedConfiguration,
    searchParams,
    baselineColumns,
    currentColumns,
    currentLastSeenCustomRange,
    currentLastScanCustomRange,
    defaultValues,
    filterParamKeys,
  ]);
