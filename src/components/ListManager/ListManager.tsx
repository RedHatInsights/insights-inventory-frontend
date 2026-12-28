/**
 * Vendored from PatternFly `react-component-groups` (ListManager).
 * Source: https://github.com/patternfly/react-component-groups/blob/main/packages/module/src/ListManager/ListManager.tsx
 * License: MIT (PatternFly / Red Hat)
 *
 * Copied locally for customization; keep in sync with upstream when upgrading PatternFly packages.
 * Drag-drop rows follow PatternFly's draggable DataList markup (checkbox in DataListControl with otherControls).
 * Local customization: `pinnedColumnKeys` renders locked columns as static, non-draggable
 * rows above the sortable set (upstream has no per-item drag lock).
 */
import React, { useEffect, useState, type FunctionComponent } from 'react';
import {
  DataList,
  DataListItem,
  DataListItemRow,
  DataListCheck,
  DataListControl,
  DataListCell,
  DataListItemCells,
  Button,
  ButtonVariant,
  ActionList,
  ActionListItem,
  ActionListGroup,
  Flex,
  FlexItem,
  Tooltip,
} from '@patternfly/react-core';
import {
  DragDropSort,
  type DraggableObject,
} from '@patternfly/react-drag-drop';
import { moveColumnsFirst } from './moveColumnsFirst';
import {
  BulkSelect,
  type BulkSelectValue,
} from '@patternfly/react-component-groups';
import { LockIcon } from '@patternfly/react-icons';
import {
  DISABLED_TEXT_COLOR,
  noServicePermissionTooltip,
} from '../../constants';

export interface ListManagerItem {
  /** Internal identifier of a column by which table displayed columns are filtered. */
  key: string;
  /** The actual display name of the column possibly with a tooltip or icon. */
  title: React.ReactNode;
  /** If user changes checkboxes, the component will send back column array with this property altered. */
  isSelected?: boolean;
  /** Set to false if the column should be hidden initially */
  isShownByDefault: boolean;
  /** The checkbox will be disabled, this is applicable to columns which should not be toggleable by user */
  isUntoggleable?: boolean;
  /** Optional app identifier displayed alongside the column title. */
  appName?: string;
  /** When true, the column is gated by a per-service RBAC permission the user lacks. */
  isPermissionLocked?: boolean;
  /** When true, the row shows a Remove control. */
  isRemovable?: boolean;
}

export interface ListManagerProps {
  /** Current column state */
  columns: ListManagerItem[];
  /** Custom OUIA ID */
  ouiaId?: string | number;
  /** Callback when a column is selected or deselected */
  onSelect?: (column: ListManagerItem) => void;
  /** Callback when all columns are selected or deselected */
  onSelectAll?: (columns: ListManagerItem[]) => void;
  /** Callback when the column order changes */
  onOrderChange?: (columns: ListManagerItem[]) => void;
  /** Callback to save the column state */
  onSave?: (columns: ListManagerItem[]) => void;
  /** Callback to close the modal */
  onCancel?: () => void;
  /** Enable drag and drop functionality for reordering items */
  enableDragDrop?: boolean;
  /**
   * Keys of columns locked to the leading positions. Pinned columns are not
   * part of the sortable set at all: they render as static rows above the
   * draggable ones, with no drag handle, and orders emitted by drops keep
   * them in front.
   */
  pinnedColumnKeys?: string[];
  /** Custom aria-label for the DataList */
  dataListAriaLabel?: string;
  /** When false, Save/Cancel actions are omitted (e.g. when rendered in a ModalFooter). */
  showActions?: boolean;
  /** Removes a row from the configured list. Used by tag columns. */
  onRemove?: (key: string) => void;
}

interface PinnedRowsDataListProps extends Omit<
  React.ComponentProps<typeof DataList>,
  'children'
> {
  /** Static, non-draggable rows rendered above the sortable ones. */
  pinnedRows?: React.ReactNode;
  /** Sortable rows injected by Droppable when it clones the wrapper. */
  children?: React.ReactNode;
}

/**
 * `DragDropSort` hands its children to `Droppable` as the list `wrapper`,
 * which is cloned with the sortable rows as `children` and a ref for the drop
 * container — so pinning rows is only possible through a custom wrapper
 * element like this one (upstream has no per-item drag lock).
 */
const PinnedRowsDataList = React.forwardRef<
  React.ComponentRef<typeof DataList>,
  PinnedRowsDataListProps
>(({ pinnedRows, children, ...props }, ref) => (
  <DataList {...props} ref={ref}>
    {pinnedRows}
    {children}
  </DataList>
));
PinnedRowsDataList.displayName = 'PinnedRowsDataList';

const ListManager: FunctionComponent<ListManagerProps> = ({
  columns,
  ouiaId = 'Column',
  onSelect,
  onSelectAll,
  onOrderChange,
  onSave,
  onCancel,
  enableDragDrop = true,
  pinnedColumnKeys = [],
  dataListAriaLabel = 'Selected columns',
  showActions = true,
  onRemove,
}: ListManagerProps) => {
  const [currentColumns, setCurrentColumns] = useState(() =>
    columns.map((column) => ({
      ...column,
      isSelected: column.isSelected ?? column.isShownByDefault,
      id: column.key,
    })),
  );

  useEffect(() => {
    setCurrentColumns(
      columns.map((column) => ({
        ...column,
        isSelected: column.isSelected ?? column.isShownByDefault,
        id: column.key,
      })),
    );
  }, [columns]);

  const handleChange = (columnKey: string) => {
    const newColumns = [...currentColumns];
    const index = newColumns.findIndex((col) => col.key === columnKey);
    if (index === -1) {
      return;
    }

    const changedColumn = { ...newColumns[index] };
    changedColumn.isSelected = !changedColumn.isSelected;
    newColumns[index] = changedColumn;

    setCurrentColumns(newColumns);
    onSelect?.(changedColumn);
  };

  const onDrag = (_event: unknown, newOrder: DraggableObject[]) => {
    const droppedColumns = newOrder.map((item: DraggableObject) => {
      const found = currentColumns.find((c) => c.key === String(item.id));
      if (!found) {
        throw new Error(`Column with key ${item.id} not found`);
      }
      return found;
    });
    // Pinned columns are never part of the sortable set, so a drop cannot move
    // them — re-merge them in front. moveColumnsFirst also orders multiple
    // pinned keys and defends against a pinned key ever entering a drop order.
    const newColumns = moveColumnsFirst(
      [
        ...currentColumns.filter((c) => pinnedColumnKeys.includes(c.key)),
        ...droppedColumns,
      ],
      pinnedColumnKeys,
    );
    setCurrentColumns(newColumns);
    onOrderChange?.(newColumns);
  };

  const handleSave = () => {
    onSave?.(currentColumns);
  };

  const handleBulkSelect = (value: BulkSelectValue) => {
    const allSelected = value === 'all' || value === 'page';
    handleSelectAll(allSelected);
  };

  const handleSelectAll = (select = true) => {
    const newColumns = currentColumns.map((c) => ({
      ...c,
      isSelected: c.isUntoggleable ? c.isSelected : select,
    }));
    setCurrentColumns(newColumns);
    onSelectAll?.(newColumns);
  };

  const renderColumnCheck = (
    column: ListManagerItem & { id: string },
    index: number,
    otherControls = false,
  ) => (
    <DataListCheck
      data-testid={`column-check-${column.key}`}
      otherControls={otherControls}
      isChecked={column.isSelected}
      onChange={() => handleChange(column.key)}
      isDisabled={column.isUntoggleable}
      ouiaId={`${ouiaId}-column-${index}-checkbox`}
      id={`${ouiaId}-column-${index}-checkbox`}
      aria-labelledby={`${ouiaId}-column-${index}-label`}
    />
  );

  const renderColumnLabel = (
    column: ListManagerItem & { id: string },
    index: number,
  ) => {
    const capitalizedApp =
      (column.appName ?? 'service').charAt(0).toUpperCase() +
      (column.appName ?? 'service').slice(1);
    const permissionLabel = column.isPermissionLocked
      ? noServicePermissionTooltip(capitalizedApp)
      : undefined;

    return (
      <Flex
        justifyContent={{ default: 'justifyContentSpaceBetween' }}
        fullWidth={{ default: 'fullWidth' }}
      >
        <FlexItem>
          <label htmlFor={`${ouiaId}-column-${index}-checkbox`}>
            {column.title}
          </label>
          {permissionLabel && (
            <Tooltip content={permissionLabel} position="top">
              <span
                aria-label={permissionLabel}
                style={{
                  marginInlineStart: 'var(--pf-t--global--spacer--sm)',
                }}
              >
                <LockIcon style={{ color: DISABLED_TEXT_COLOR }} />
              </span>
            </Tooltip>
          )}
        </FlexItem>
        {(column.appName || column.isRemovable) && (
          <FlexItem>
            <Flex
              alignItems={{ default: 'alignItemsCenter' }}
              spaceItems={{ default: 'spaceItemsSm' }}
            >
              {column.appName && (
                <span className="pf-v6-u-text-color-subtle">
                  {capitalizedApp}
                </span>
              )}
              {column.isRemovable && onRemove && (
                <Button
                  variant={ButtonVariant.link}
                  isInline
                  onClick={(event) => {
                    event.stopPropagation();
                    onRemove(column.key);
                  }}
                  aria-label={`Remove ${typeof column.title === 'string' ? column.title : column.key}`}
                >
                  Remove
                </Button>
              )}
            </Flex>
          </FlexItem>
        )}
      </Flex>
    );
  };

  const renderColumnCells = (
    column: ListManagerItem & { id: string },
    index: number,
  ) => (
    <DataListItemCells
      dataListCells={[
        <DataListCell
          key={column.key}
          data-ouia-component-id={`${ouiaId}-column-${index}-label`}
        >
          {renderColumnLabel(column, index)}
        </DataListCell>,
      ]}
    />
  );

  const renderDataListItem = (
    column: ListManagerItem & { id: string },
    index: number,
  ) => (
    <DataListItemRow key={column.key}>
      {renderColumnCheck(column, index)}
      {renderColumnCells(column, index)}
    </DataListItemRow>
  );

  const renderDraggableDataListItem = (
    column: ListManagerItem & { id: string },
    index: number,
  ) => (
    <>
      <DataListControl>
        {renderColumnCheck(column, index, true)}
      </DataListControl>
      {renderColumnCells(column, index)}
    </>
  );

  // Pinned columns render as static rows and are not part of the sortable set
  // at all, so they cannot be picked up. Original indexes are preserved so
  // element ids stay unique across the pinned and draggable rows.
  const isPinnedColumn = (key: string) => pinnedColumnKeys.includes(key);
  const orderedColumns = moveColumnsFirst(currentColumns, pinnedColumnKeys);
  const pinnedRows = orderedColumns
    .filter((column) => isPinnedColumn(column.key))
    .map((column) => (
      <DataListItem key={column.key}>
        {renderDataListItem(column, currentColumns.indexOf(column))}
      </DataListItem>
    ));
  const dragItems = orderedColumns
    .filter((column) => !isPinnedColumn(column.key))
    .map((column) => ({
      id: column.key,
      content: renderDraggableDataListItem(
        column,
        currentColumns.indexOf(column),
      ),
    }));

  return (
    <>
      <div style={{ paddingBlockEnd: 'var(--pf-t--global--spacer--md)' }}>
        <BulkSelect
          canSelectAll
          isDataPaginated={false}
          selectedCount={
            currentColumns.filter(({ isSelected }) => isSelected).length
          }
          totalCount={currentColumns.length}
          onSelect={handleBulkSelect}
          pageSelected={currentColumns.every((item) => item.isSelected)}
          pagePartiallySelected={
            currentColumns.some((item) => item.isSelected) &&
            !currentColumns.every((item) => item.isSelected)
          }
        />
      </div>
      {enableDragDrop ? (
        <DragDropSort
          variant="DataList"
          items={dragItems}
          onDrop={onDrag}
          overlayProps={{ isCompact: true }}
        >
          {/* DragDropSort passes this element to Droppable as the list
              wrapper, which clones it with the sortable rows as children —
              the pinned rows therefore always sit above them. */}
          <PinnedRowsDataList
            aria-label={dataListAriaLabel}
            isCompact
            data-ouia-component-id={`${ouiaId}-column-list`}
            pinnedRows={pinnedRows}
          />
        </DragDropSort>
      ) : (
        <DataList
          aria-label={dataListAriaLabel}
          isCompact
          data-ouia-component-id={`${ouiaId}-column-list`}
        >
          {currentColumns.map((column, index) => (
            <DataListItem key={column.key}>
              {renderDataListItem(column, index)}
            </DataListItem>
          ))}
        </DataList>
      )}
      {showActions && (
        <ActionList
          style={{ paddingBlockStart: 'var(--pf-t--global--spacer--md)' }}
        >
          <ActionListGroup>
            <ActionListItem>
              <Button
                key="save"
                variant={ButtonVariant.primary}
                onClick={handleSave}
                ouiaId={`${ouiaId}-save-button`}
              >
                Save
              </Button>
            </ActionListItem>
            <ActionListItem>
              <Button
                key="cancel"
                variant={ButtonVariant.link}
                onClick={onCancel}
                ouiaId={`${ouiaId}-cancel-button`}
              >
                Cancel
              </Button>
            </ActionListItem>
          </ActionListGroup>
        </ActionList>
      )}
    </>
  );
};

export default ListManager;
