# Spec: RHINENG-18125

## Summary
The 'Last seen' custom filter does not persist its selected start and end dates in the URL search parameters, causing the filter values to be lost upon page refresh.

## Root Cause
When a custom date range is selected in the 'Last seen' filter, only `last_seen=custom` is added to the URL search parameters. The actual start and end dates of the custom range are stored only in-memory in the `customDateRanges` state of `DataViewFiltersContext` and are not persisted to the URL. Consequently, when the page is refreshed, the in-memory state is lost, and only `last_seen=custom` is read from the URL, resulting in the filter being applied without any actual date values.

## Plan

- `src/components/SystemsView/DataViewFiltersContext.tsx` (modify): Three changes to persist custom date ranges in URL search params:

1. Modify the `useState` initializer for `customDateRanges` to also read `{filterId}_start` and `{filterId}_end` params from `searchParams` for each date-range filter in `resolvedFilters`, merging them on top of `initialCustomDateRanges`.

2. Add a `useEffect` that watches `customDateRanges` and `dateRangeFilterIds` and syncs the start/end values to URL search params via `setSearchParams` (functional form). For each date-range filter ID, set `{filterId}_start` and `{filterId}_end` when the range has values, and delete them when absent.

3. In `clearAllFilters`, also remove `{filterId}_start` and `{filterId}_end` URL params for all date-range filters via `setSearchParams` (the sync effect handles this automatically since `customDateRanges` state is being reset, but verify the effect fires correctly after `setCustomDateRanges(initialCustomDateRanges)`).

- `src/components/SystemsView/DataViewFiltersContext.test.tsx` (modify): Add three test cases:

1. 'persists custom date range start/end to URL search params': Set `last_seen=custom` in URL, call `setCustomDateRange` with start/end dates, and use the `onSearchParams` callback to verify that `last_seen_start` and `last_seen_end` appear in the URL params with the correct ISO date values.

2. 'restores custom date range from URL params on mount': Initialize with `/?last_seen=custom&last_seen_start=2024-01-01T00:00:00.000Z&last_seen_end=2024-01-31T23:59:59.999Z` and verify that `customDateRanges[LAST_SEEN_FILTER_ID]` is populated with the correct start/end values.

3. 'clears custom date range URL params when filter changes from custom': Start with custom date range URL params, change `last_seen` to `last24`, and verify that `last_seen_start` and `last_seen_end` are removed from URL params.

## Constraints
- URL param names must follow the pattern {filterId}_start and {filterId}_end (e.g., last_seen_start, last_seen_end) to avoid collisions with existing filter params
- The sync effect must not cause infinite re-render loops — use the functional form of setSearchParams and ensure the effect dependencies are stable
- The DateRangeToolbarFilter component must NOT be modified — it already delegates to setCustomDateRange which will now handle URL persistence
