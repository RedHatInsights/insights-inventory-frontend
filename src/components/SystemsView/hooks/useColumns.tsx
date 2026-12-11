import React from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { OnSort, SortDirection } from '../SystemsView';
import {
  getColumnMinWidthStyle,
  getNameColumnMinWidth,
} from '../utils/columnMinWidths';
import { STICKY_ACTIONS_HEADER_PROPS } from '../utils/stickyActionsColumn';
import { getStickyNameHeaderProps } from '../utils/stickyNameColumn';
import { moveColumnsFirst } from '../../ListManager/moveColumnsFirst';
import { NAME_COLUMN_MIN_WIDTH_PX } from './useNameColumnWidth';
import { type Column } from '../columns/types';
import CellValue from '../columns/CellValue';

export const INITIAL_SORT: {
  sortBy: Column['sortBy'];
  direction: SortDirection;
} = {
  sortBy: 'last_check_in',
  direction: 'desc',
};

/**
 * Column keys locked to the leading positions of the Systems table.
 *
 * The Name column is first by design: its header/body cells are sticky at a
 * fixed left offset, and the user-resizable width feature (RHINENG-34467)
 * stores PatternFly's measured width on that header slot — a column reordered
 * into its position would inherit that stale width, and the Name column moved
 * elsewhere would break the sticky layout. Pinning is therefore enforced at
 * two levels: every column order (including anything a consumer restores
 * from persistence) is normalized here, and the manage-columns modal re-pins
 * drag drops via `ListManager`'s `pinnedColumnKeys`.
 */
export const SYSTEMS_VIEW_PINNED_COLUMN_KEYS = ['display_name'] as const;

const FALLBACK_SORT: {
  sortBy: Column['sortBy'];
  direction: SortDirection;
} = {
  sortBy: 'display_name',
  direction: 'asc',
};

interface UseColumnParams<TItem> {
  defaultColumns: readonly Column<TItem>[];
  sortBy: Column['sortBy'];
  onSort: OnSort;
  direction: SortDirection;
  isInventoryViewsEnabled: boolean;
  deniedServices: string[];
  hasRowActions: boolean;
  nameColumnWidth: number | undefined;
  onNameColumnResize: (width: number) => void;
}

export const useColumns = <TItem,>({
  defaultColumns,
  sortBy,
  onSort,
  direction,
  isInventoryViewsEnabled,
  deniedServices,
  hasRowActions,
  nameColumnWidth,
  onNameColumnResize,
}: UseColumnParams<TItem>) => {
  const [rawColumns, setColumns] =
    useState<readonly Column<TItem>[]>(defaultColumns);

  const annotatePermissions = useCallback(
    (cols: readonly Column<TItem>[]): readonly Column<TItem>[] =>
      cols.map((col) => {
        const isLocked =
          col.appName !== 'inventory' && deniedServices.includes(col.appName);
        return {
          ...col,
          isPermissionLocked: isLocked,
          renderCell: isLocked
            ? () => <CellValue type="noPermission" appName={col.appName} />
            : col.renderCell,
        };
      }),
    [deniedServices],
  );

  const columns: readonly Column<TItem>[] = useMemo(
    // Always evaluate through moveColumnsFirst so the pinned columns keep
    // their leading positions no matter what order the state was set in.
    () =>
      annotatePermissions(
        moveColumnsFirst(rawColumns, SYSTEMS_VIEW_PINNED_COLUMN_KEYS),
      ),
    [rawColumns, annotatePermissions],
  );

  const annotatedDefaults: readonly Column<TItem>[] = useMemo(
    () => annotatePermissions(defaultColumns),
    [annotatePermissions, defaultColumns],
  );

  const fromSortByToIndex = useCallback(
    (sortBy?: Column['sortBy']): number | undefined => {
      const index = columns
        .filter((col) => col.isShown)
        .findIndex((col) => col.sortBy === sortBy);
      // Return undefined (no active column) rather than -1 so PatternFly does not
      // receive an out-of-bounds index while the fallback useEffect fires.
      return index === -1 ? undefined : index;
    },
    [columns],
  );

  const tableHeaderNodes = useMemo(() => {
    const columnHeaders = columns
      .filter((col) => col.isShown)
      .map((col, index) => {
        return {
          cell: col.tableHeader ?? col.title,
          props: {
            ...(col.key === 'display_name'
              ? isInventoryViewsEnabled
                ? getStickyNameHeaderProps(getNameColumnMinWidth(col))
                : {}
              : isInventoryViewsEnabled
                ? (getColumnMinWidthStyle(col) ?? {})
                : {}),
            ...(col.sortBy &&
              !col.isPermissionLocked && {
                sort: {
                  sortBy: { index: fromSortByToIndex(sortBy), direction },
                  onSort: (
                    _event:
                      | React.MouseEvent
                      | React.KeyboardEvent
                      | MouseEvent
                      | undefined,
                    _columnIndex: number,
                    newDirection: SortDirection,
                  ) => {
                    onSort(undefined, col.sortBy!, newDirection);
                  },
                  columnIndex: index,
                },
              }),
          },
          ...(col.key === 'display_name' &&
            isInventoryViewsEnabled && {
              resizableProps: {
                isResizable: true,
                width: nameColumnWidth,
                minWidth: NAME_COLUMN_MIN_WIDTH_PX,
                resizeButtonAriaLabel: 'Resize name column',
                onResize: (
                  _event:
                    | React.MouseEvent
                    | React.KeyboardEvent
                    | MouseEvent
                    | KeyboardEvent
                    | TouchEvent,
                  _id: string | number | undefined,
                  width: number,
                ) => onNameColumnResize(width),
              },
            }),
        };
      });

    if (!hasRowActions) {
      return columnHeaders;
    }

    return [
      ...columnHeaders,
      {
        cell: '',
        props: isInventoryViewsEnabled
          ? STICKY_ACTIONS_HEADER_PROPS
          : { screenReaderText: 'Actions' },
      },
    ];
  }, [
    columns,
    fromSortByToIndex,
    sortBy,
    direction,
    onSort,
    isInventoryViewsEnabled,
    hasRowActions,
    nameColumnWidth,
    onNameColumnResize,
  ]);

  useEffect(() => {
    if (sortBy) {
      const isSortColumnVisible = columns.some(
        (col) =>
          col.sortBy === sortBy && col.isShown && !col.isPermissionLocked,
      );

      if (!isSortColumnVisible) {
        onSort(undefined, FALLBACK_SORT.sortBy!, FALLBACK_SORT.direction);
      }
    }
  }, [sortBy, columns, onSort]);

  return {
    columns,
    annotatedDefaults,
    setColumns,
    tableHeaderNodes,
  };
};
