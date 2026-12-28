import React, { cloneElement, Fragment, useState } from 'react';
import { useIntl } from 'react-intl';
import {
  Button,
  Dropdown,
  DropdownItem,
  DropdownList,
  MenuToggle,
  Tooltip,
} from '@patternfly/react-core';
import { EllipsisVIcon } from '@patternfly/react-icons';
import { SystemsViewExport } from './SystemsViewExport';
import { useColumnManagementModalContext } from './ColumnManagementModalContext';
import useInventoryViewsFeatureFlag from '../../Utilities/useInventoryViewsFeatureFlag';
import type { ActionHelpers, BulkAction } from './actions/types';
import type { SystemsViewActiveState } from './utils/deriveActiveState';
import type {
  SystemsViewExportConfig,
  SystemsViewExportState,
} from './export/types';
import type { SystemsViewItem } from './types';

interface SystemsViewBulkActionsProps<TItem extends SystemsViewItem> {
  selectedSystems: TItem[];
  activeState: SystemsViewActiveState;
  bulkActions: readonly BulkAction<TItem>[];
  actionHelpers: ActionHelpers;
  /** Inventory-owned tables keep Manage columns. Module consumers pass false. */
  showColumnManagement?: boolean;
  /** Export menu config. The export menu renders only when this is provided. */
  exportConfig?: SystemsViewExportConfig<TItem>;
  exportState?: SystemsViewExportState<TItem>;
}

const disabledControlProps = (
  isActionDisabled: boolean,
  hasTooltip: boolean,
) =>
  isActionDisabled && hasTooltip
    ? { isAriaDisabled: true }
    : { isDisabled: isActionDisabled };

/**
 * The tooltip listens on a span around the button. A natively disabled button
 * does not receive hover, and PatternFly's tooltip trigger can miss the button.
 */
const ActionTooltip = ({
  content,
  children,
}: {
  content: React.ReactNode;
  children: React.ReactElement;
}) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <Tooltip content={content} trigger="manual" isVisible={isVisible}>
      <span
        style={{ display: 'inline-block' }}
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
      >
        {cloneElement(children, {
          onFocus: () => setIsVisible(true),
          onBlur: () => setIsVisible(false),
        })}
      </span>
    </Tooltip>
  );
};

export const SystemsViewBulkActions = <TItem extends SystemsViewItem>({
  selectedSystems,
  activeState,
  bulkActions,
  actionHelpers,
  showColumnManagement = true,
  exportConfig,
  exportState,
}: SystemsViewBulkActionsProps<TItem>) => {
  const intl = useIntl();
  const isInventoryViewsEnabled = useInventoryViewsFeatureFlag();
  const { openColumnManagementModal } = useColumnManagementModalContext();
  const [isOverflowOpen, setIsOverflowOpen] = useState(false);

  const showManageColumns = showColumnManagement && isInventoryViewsEnabled;
  const persistentActions = bulkActions.filter((action) => action.isPersistent);
  const overflowActions = bulkActions.filter((action) => !action.isPersistent);
  const hasOverflow = overflowActions.length > 0 || showManageColumns;

  return (
    <Fragment>
      {exportConfig && exportState && (
        <SystemsViewExport
          exportConfig={exportConfig}
          exportState={exportState}
        />
      )}
      {persistentActions.map((action) => {
        const tooltip = action.tooltip?.(selectedSystems);
        const isActionDisabled =
          activeState !== 'active' ||
          (action.isDisabled?.(selectedSystems) ?? false);
        const button = (
          <Button
            ouiaId={action.ouiaId}
            isDanger={action.isDanger}
            variant={action.variant}
            onClick={() => action.onAction(selectedSystems, actionHelpers)}
            {...disabledControlProps(isActionDisabled, Boolean(tooltip))}
          >
            {action.label}
          </Button>
        );

        return tooltip ? (
          <ActionTooltip key={action.id} content={tooltip}>
            {button}
          </ActionTooltip>
        ) : (
          <Fragment key={action.id}>{button}</Fragment>
        );
      })}
      {hasOverflow && (
        <Dropdown
          ouiaId="systems-view-toolbar-actions"
          isOpen={isOverflowOpen}
          onOpenChange={setIsOverflowOpen}
          onSelect={() => setIsOverflowOpen(false)}
          toggle={(toggleRef) => (
            <MenuToggle
              ref={toggleRef}
              aria-label={intl.formatMessage({
                id: 'inventory.systems.actions.overflow.aria-label',
                defaultMessage: 'Actions overflow menu',
              })}
              ouiaId="systems-view-toolbar-actions-menu-dropdown-toggle"
              variant="plain"
              icon={<EllipsisVIcon />}
              isExpanded={isOverflowOpen}
              onClick={() => setIsOverflowOpen((isOpen) => !isOpen)}
            />
          )}
        >
          <DropdownList>
            {overflowActions.map((action) => {
              const tooltip = action.tooltip?.(selectedSystems);
              const isActionDisabled =
                activeState !== 'active' ||
                (action.isDisabled?.(selectedSystems) ?? false);

              return (
                <DropdownItem
                  key={action.id}
                  ouiaId={action.ouiaId}
                  onClick={() =>
                    action.onAction(selectedSystems, actionHelpers)
                  }
                  {...(tooltip ? { tooltipProps: { content: tooltip } } : {})}
                  {...disabledControlProps(isActionDisabled, Boolean(tooltip))}
                >
                  {action.label}
                </DropdownItem>
              );
            })}
            {showManageColumns && (
              <DropdownItem
                key="manage-columns"
                onClick={() => openColumnManagementModal()}
              >
                {intl.formatMessage({
                  id: 'inventory.systems.actions.manage-columns',
                  defaultMessage: 'Manage columns',
                })}
              </DropdownItem>
            )}
          </DropdownList>
        </Dropdown>
      )}
    </Fragment>
  );
};
