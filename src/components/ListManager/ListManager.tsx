import { useIntl } from 'react-intl';
import { sharedMessages } from '../../i18n/sharedMessages';
/**
 * Vendored from PatternFly `react-component-groups` (ListManager).
 * Source: https://github.com/patternfly/react-component-groups/blob/main/packages/module/src/ListManager/ListManager.tsx
 * License: MIT (PatternFly / Red Hat)
 *
 * Copied locally for customization; keep in sync with upstream when upgrading PatternFly packages.
 * Drag-drop rows follow PatternFly's draggable DataList markup (checkbox in DataListControl with otherControls).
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
  Droppable,
  type DraggableObject,
} from '@patternfly/react-drag-drop';
import { BulkSelect, type BulkSelectValue } from '../BulkSelect';
import { LockIcon } from '@patternfly/react-icons';
import { DISABLED_TEXT_COLOR } from '../../constants';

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
  /** Custom aria-label for the DataList */
  dataListAriaLabel?: string;
  /** When false, Save/Cancel actions are omitted (e.g. when rendered in a ModalFooter). */
  showActions?: boolean;
  /** Removes a row from the configured list. Used by tag columns. */
  onRemove?: (key: string) => void;
}

const ListManager: FunctionComponent<ListManagerProps> = ({
  columns,
  ouiaId = 'Column',
  onSelect,
  onSelectAll,
  onOrderChange,
  onSave,
  onCancel,
  enableDragDrop = true,
  dataListAriaLabel,
  showActions = true,
  onRemove,
}: ListManagerProps) => {
  const intl = useIntl();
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
    const newColumns = newOrder.map((item: DraggableObject) => {
      const found = currentColumns.find((c) => c.key === String(item.id));
      if (!found) {
        throw new Error(`Column with key ${item.id} not found`);
      }
      return found;
    });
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
      (column.appName ?? intl.formatMessage(sharedMessages.service))
        .charAt(0)
        .toUpperCase() +
      (column.appName ?? intl.formatMessage(sharedMessages.service)).slice(1);
    const permissionLabel = column.isPermissionLocked
      ? intl.formatMessage(sharedMessages.missingServicePermission, {
          service: capitalizedApp,
        })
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
                  aria-label={intl.formatMessage(sharedMessages.removeColumn, {
                    column:
                      typeof column.title === 'string'
                        ? column.title
                        : column.key,
                  })}
                >
                  {intl.formatMessage(sharedMessages.remove)}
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
          items={currentColumns.map((column, index) => ({
            id: column.key,
            content: renderDraggableDataListItem(column, index),
          }))}
          onDrop={onDrag}
          overlayProps={{ isCompact: true }}
        >
          <Droppable
            items={currentColumns.map((column) => ({
              id: column.key,
              content: column.title,
            }))}
            wrapper={
              <DataList
                aria-label={
                  dataListAriaLabel ??
                  intl.formatMessage(sharedMessages.selectedColumns)
                }
                isCompact
                data-ouia-component-id={`${ouiaId}-column-list`}
              />
            }
          />
        </DragDropSort>
      ) : (
        <DataList
          aria-label={
            dataListAriaLabel ??
            intl.formatMessage(sharedMessages.selectedColumns)
          }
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
                {intl.formatMessage(sharedMessages.save)}
              </Button>
            </ActionListItem>
            <ActionListItem>
              <Button
                key="cancel"
                variant={ButtonVariant.link}
                onClick={onCancel}
                ouiaId={`${ouiaId}-cancel-button`}
              >
                {intl.formatMessage(sharedMessages.cancel)}
              </Button>
            </ActionListItem>
          </ActionListGroup>
        </ActionList>
      )}
    </>
  );
};

export default ListManager;
