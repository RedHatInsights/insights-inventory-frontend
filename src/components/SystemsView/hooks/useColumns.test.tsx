import '@testing-library/jest-dom';
import { render, renderHook, screen } from '@testing-library/react';
import React from 'react';
import type { Column } from '../columns/types';
import { useColumns } from './useColumns';

const tagColumn = {
  key: 'tag:insights-client/env',
  title: 'insights-client/env',
  tableHeader: <span>env</span>,
  isShown: true,
  isShownByDefault: true,
  appName: 'tag',
  getValue: () => [],
  renderCell: () => null,
} as Column;

describe('useColumns table headers', () => {
  it('uses tableHeader for the table and leaves title for Manage columns', () => {
    const { result } = renderHook(() =>
      useColumns({
        defaultColumns: [tagColumn],
        sortBy: undefined,
        onSort: jest.fn(),
        direction: 'asc',
        isInventoryViewsEnabled: true,
        deniedServices: [],
        hasRowActions: false,
        nameColumnWidth: undefined,
        onNameColumnResize: jest.fn(),
      }),
    );

    render(<>{result.current.tableHeaderNodes[0].cell}</>);

    expect(screen.getByText('env')).toBeInTheDocument();
    expect(screen.queryByText('insights-client/env')).not.toBeInTheDocument();
    expect(result.current.columns[0].title).toBe('insights-client/env');
  });

  const nameColumn = {
    key: 'display_name',
    title: 'Name',
    isShown: true,
    isShownByDefault: true,
    appName: 'inventory',
    getValue: () => null,
    renderCell: () => null,
  } as Column;

  it('sets up PatternFly resize props on the Name column header (InventoryViews)', () => {
    const onNameColumnResize = jest.fn();
    const { result } = renderHook(() =>
      useColumns({
        defaultColumns: [nameColumn],
        sortBy: undefined,
        onSort: jest.fn(),
        direction: 'asc',
        isInventoryViewsEnabled: true,
        deniedServices: [],
        hasRowActions: false,
        nameColumnWidth: 320,
        onNameColumnResize,
      }),
    );

    const header = result.current.tableHeaderNodes[0] as {
      resizableProps: {
        isResizable: boolean;
        width: number | undefined;
        minWidth: number;
        resizeButtonAriaLabel: string;
        onResize?: (
          event: TouchEvent,
          id: string | number | undefined,
          width: number,
        ) => void;
      };
    };
    expect(header.resizableProps).toEqual({
      isResizable: true,
      width: 320,
      minWidth: 176,
      resizeButtonAriaLabel: 'Resize name column',
      onResize: expect.any(Function),
    });

    header.resizableProps.onResize?.(
      new MouseEvent('click') as unknown as TouchEvent,
      'display_name',
      402,
    );
    expect(onNameColumnResize).toHaveBeenCalledWith(402);
  });

  it('keeps the stored width flowing to the header while unconstrained', () => {
    const { result } = renderHook(() =>
      useColumns({
        defaultColumns: [nameColumn],
        sortBy: undefined,
        onSort: jest.fn(),
        direction: 'asc',
        isInventoryViewsEnabled: true,
        deniedServices: [],
        hasRowActions: false,
        nameColumnWidth: undefined,
        onNameColumnResize: jest.fn(),
      }),
    );

    const header = result.current.tableHeaderNodes[0] as {
      resizableProps: {
        isResizable: boolean;
        width: number | undefined;
      };
    };
    expect(header.resizableProps.isResizable).toBe(true);
    expect(header.resizableProps.width).toBeUndefined();
  });

  it('has no resize props without the inventory views feature', () => {
    const { result } = renderHook(() =>
      useColumns({
        defaultColumns: [nameColumn],
        sortBy: undefined,
        onSort: jest.fn(),
        direction: 'asc',
        isInventoryViewsEnabled: false,
        deniedServices: [],
        hasRowActions: false,
        nameColumnWidth: 320,
        onNameColumnResize: jest.fn(),
      }),
    );

    expect(
      (result.current.tableHeaderNodes[0] as { resizableProps?: unknown })
        .resizableProps,
    ).toBeUndefined();
  });
});
