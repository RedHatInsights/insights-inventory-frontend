import { isDataViewTdObject } from '@patternfly/react-data-view';
import { expect, jest } from '@jest/globals';
import React from 'react';
import type { Column } from '../columns/types';
import type { System } from '../../InventoryViews/hostsQueryOptions';
import { DEFAULT_NAME_COLUMN_MIN_WIDTH } from './columnMinWidths';
import { mapSystemsToRows } from './mapSystemsToRows';
import { STICKY_ACTIONS_BODY_PROPS } from './stickyActionsColumn';
import { getStickyNameBodyProps } from './stickyNameColumn';
import type { ActionHelpers, RowAction } from '../actions/types';

jest.mock('../SystemsViewRowActions', () => ({
  __esModule: true,
  default: jest.fn(({ system }: { system: { id: string } }) =>
    React.createElement('span', { 'data-testid': 'row-actions' }, system.id),
  ),
}));

const mockSystem = {
  id: 'host-1',
  display_name: 'Test Host',
} as System;

const noopActionHelpers: ActionHelpers = {
  invalidateQuery: jest.fn(async () => {}),
  clearSelection: jest.fn(),
};

const dummyRowActions: readonly RowAction<System>[] = [
  {
    id: 'delete',
    label: 'Delete',
    onAction: jest.fn(),
  },
];

function createColumn(
  overrides: Partial<Column<System>> &
    Pick<Column<System>, 'key' | 'renderCell'>,
): Column<System> {
  return {
    title: overrides.key,
    isShown: true,
    isShownByDefault: true,
    getValue: () => undefined,
    appName: 'inventory',
    ...overrides,
  } as Column<System>;
}

function mapRows({
  rowActions = [],
  ...params
}: Omit<
  Parameters<typeof mapSystemsToRows<System>>[0],
  'actionHelpers' | 'rowActions'
> & {
  rowActions?: readonly RowAction<System>[];
}) {
  return mapSystemsToRows({
    actionHelpers: noopActionHelpers,
    rowActions,
    ...params,
  });
}

describe('mapSystemsToRows', () => {
  it('returns an empty array when data is undefined or empty', () => {
    const columns = [
      createColumn({
        key: 'display_name',
        renderCell: () => 'Name',
      }),
    ];

    expect(
      mapRows({
        data: undefined,
        columns,
        isInventoryViewsEnabled: false,
      }),
    ).toEqual([]);
    expect(
      mapRows({ data: [], columns, isInventoryViewsEnabled: false }),
    ).toEqual([]);
  });

  it('maps each system to a row with id, meta, and a trailing actions cell', () => {
    const rows = mapRows({
      data: [mockSystem],
      columns: [
        createColumn({
          key: 'display_name',
          renderCell: () => 'Name',
        }),
      ],
      isInventoryViewsEnabled: false,
      rowActions: dummyRowActions,
    });

    expect(rows).toHaveLength(1);
    expect(rows[0].id).toBe('host-1');
    expect(rows[0].meta).toBe(mockSystem);
    expect(rows[0].row).toHaveLength(2);

    const actionsCell = rows[0].row[1];
    expect(isDataViewTdObject(actionsCell)).toBe(true);
    if (isDataViewTdObject(actionsCell)) {
      expect(actionsCell.props).toEqual({ isActionCell: true });
    }
  });

  it('omits the trailing actions cell when rowActions is empty', () => {
    const rows = mapRows({
      data: [mockSystem],
      columns: [
        createColumn({
          key: 'display_name',
          renderCell: () => 'Name',
        }),
      ],
      isInventoryViewsEnabled: false,
    });

    expect(rows[0].row).toHaveLength(1);
    expect(rows[0].row[0]).toBe('Name');
  });

  it('renders column only when isShown is true', () => {
    const getShownValue = jest.fn((_item: System) => 'shown-dto');
    const renderShownCell = jest.fn<Column<System>['renderCell']>(
      () => 'Shown',
    );
    const getHiddenValue = jest.fn((_item: System) => 'hidden-dto');
    const renderHiddenCell = jest.fn<Column<System>['renderCell']>(
      () => 'Hidden',
    );

    mapRows({
      data: [mockSystem],
      columns: [
        createColumn({
          key: 'display_name',
          getValue: getShownValue,
          renderCell: renderShownCell,
        }),
        createColumn({
          key: 'tags',
          isShown: false,
          getValue: getHiddenValue,
          renderCell: renderHiddenCell,
        }),
      ],
      isInventoryViewsEnabled: false,
    });

    expect(getShownValue).toHaveBeenCalledWith(mockSystem);
    expect(renderShownCell).toHaveBeenCalledWith('shown-dto');
    expect(getHiddenValue).not.toHaveBeenCalled();
    expect(renderHiddenCell).not.toHaveBeenCalled();
  });

  describe('when inventory views are disabled', () => {
    it('returns plain cells without sticky or min-width props', () => {
      const rows = mapRows({
        data: [mockSystem],
        columns: [
          createColumn({
            key: 'display_name',
            minWidth: '12rem',
            renderCell: () => 'Name',
          }),
          createColumn({
            key: 'group_name',
            minWidth: '9rem',
            renderCell: () => 'Workspace',
          }),
        ],
        isInventoryViewsEnabled: false,
        rowActions: dummyRowActions,
      });

      const [nameCell, workspaceCell, actionsCell] = rows[0].row;

      expect(nameCell).toBe('Name');
      expect(workspaceCell).toBe('Workspace');
      expect(isDataViewTdObject(actionsCell)).toBe(true);
      if (isDataViewTdObject(actionsCell)) {
        expect(actionsCell.props).toEqual({ isActionCell: true });
        expect(actionsCell.props).not.toHaveProperty('isStickyColumn');
      }
    });
  });

  describe('when inventory views are enabled', () => {
    it('wraps the name column with sticky body props', () => {
      const rows = mapRows({
        data: [mockSystem],
        columns: [
          createColumn({
            key: 'display_name',
            minWidth: '12rem',
            renderCell: () => 'Name',
          }),
        ],
        isInventoryViewsEnabled: true,
      });

      const nameCell = rows[0].row[0];
      expect(isDataViewTdObject(nameCell)).toBe(true);
      if (isDataViewTdObject(nameCell)) {
        expect(nameCell.cell).toBe('Name');
        expect(nameCell.props).toEqual(getStickyNameBodyProps('12rem'));
      }
    });

    it('applies a resized name column width to the name cells', () => {
      const rows = mapRows({
        data: [mockSystem],
        columns: [
          createColumn({
            key: 'display_name',
            minWidth: '12rem',
            renderCell: () => 'Name',
          }),
        ],
        isInventoryViewsEnabled: true,
        nameColumnWidth: 320,
      });

      const nameCell = rows[0].row[0];
      expect(isDataViewTdObject(nameCell)).toBe(true);
      if (isDataViewTdObject(nameCell)) {
        expect(nameCell.props).toEqual(getStickyNameBodyProps('12rem', 320));
        expect(nameCell.props?.modifier).toBe('breakWord');
        expect(nameCell.props?.style).toEqual({ width: 320 });
      }
    });

    it('ignores the resized width without the inventory views feature', () => {
      const rows = mapRows({
        data: [mockSystem],
        columns: [
          createColumn({
            key: 'display_name',
            minWidth: '12rem',
            renderCell: () => 'Name',
          }),
        ],
        isInventoryViewsEnabled: false,
        nameColumnWidth: 320,
      });

      // Plain cell nodes (not sticky-prop objects) keep the legacy layout.
      expect(rows[0].row[0]).toBe('Name');
    });

    it('wraps the actions cell with sticky props', () => {
      const rows = mapRows({
        data: [mockSystem],
        columns: [
          createColumn({
            key: 'display_name',
            renderCell: () => 'Name',
          }),
        ],
        isInventoryViewsEnabled: true,
        rowActions: dummyRowActions,
      });

      const actionsCell = rows[0].row[1];
      expect(isDataViewTdObject(actionsCell)).toBe(true);
      if (isDataViewTdObject(actionsCell)) {
        expect(actionsCell.props).toEqual({
          ...STICKY_ACTIONS_BODY_PROPS,
          isActionCell: true,
        });
      }
    });

    it('uses the default name min-width when the column omits minWidth', () => {
      const rows = mapRows({
        data: [mockSystem],
        columns: [
          createColumn({
            key: 'display_name',
            renderCell: () => 'Name',
          }),
        ],
        isInventoryViewsEnabled: true,
      });

      const nameCell = rows[0].row[0];
      expect(isDataViewTdObject(nameCell)).toBe(true);
      if (isDataViewTdObject(nameCell)) {
        expect(nameCell.props).toEqual(
          getStickyNameBodyProps(DEFAULT_NAME_COLUMN_MIN_WIDTH),
        );
      }
    });
  });

  describe('permission-locked columns', () => {
    it('calls getValue then renderCell for all columns including locked ones', () => {
      const getValue = jest.fn((_item: System) => 'lock-dto');
      const renderCell = jest.fn<Column<System>['renderCell']>(
        () => 'lock icon',
      );

      mapRows({
        data: [mockSystem],
        columns: [
          createColumn({
            key: 'total_cves',
            appName: 'vulnerability',
            isPermissionLocked: true,
            getValue,
            renderCell,
          }),
        ],
        isInventoryViewsEnabled: false,
      });

      expect(getValue).toHaveBeenCalledWith(mockSystem);
      expect(renderCell).toHaveBeenCalledWith('lock-dto');
    });
  });
});
