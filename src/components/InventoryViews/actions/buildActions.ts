import type { IntlShape, MessageDescriptor } from 'react-intl';
import { sharedMessages } from '../../../i18n/sharedMessages';
import {
  isKesselBulkMoveSystemsDisabled,
  isKesselMoveSystemRowDisabled,
} from '../../InventoryTable/helpers';
import { hasWorkspace } from '../../SystemsView/utils/systemHelpers';
import type {
  ActionSpec,
  BulkAction,
  RowAction,
} from '../../SystemsView/actions/types';
import { ACTION_IDS, type ActionItem } from './types';

export type HostActionCallbacks<TItem extends ActionItem> = {
  onDelete: ActionSpec<TItem>['onAction'];
  onMove: ActionSpec<TItem>['onAction'];
  onAddToWorkspace: ActionSpec<TItem>['onAction'];
  onRemoveFromWorkspace: ActionSpec<TItem>['onAction'];
  onEdit: ActionSpec<TItem>['onAction'];
};

export type BuildHostActionsParams<TItem extends ActionItem> = {
  isKesselEnabled: boolean;
  hasGroupsWrite: boolean;
  hasHostsWrite: boolean;
  callbacks: HostActionCallbacks<TItem>;
  intl?: IntlShape;
};

const formatAction = (
  intl: IntlShape | undefined,
  message: MessageDescriptor,
) => (intl ? intl.formatMessage(message) : String(message.defaultMessage));

const isEmptySelection = <TItem>(items: TItem[]) => items.length === 0;

const firstItem = <TItem>(items: TItem[]) => items[0];

const isKesselBulkDeleteDisabled = <TItem extends ActionItem>(items: TItem[]) =>
  isEmptySelection(items) ||
  items.some((item) => !(item.permissions?.hasDelete ?? false));

export const buildBulkActions = <TItem extends ActionItem>({
  isKesselEnabled,
  hasGroupsWrite,
  hasHostsWrite,
  callbacks,
  intl,
}: BuildHostActionsParams<TItem>): BulkAction<TItem>[] => {
  if (isKesselEnabled) {
    return [
      {
        id: ACTION_IDS.move,
        label: formatAction(intl, sharedMessages.move),
        isPersistent: true,
        variant: 'primary',
        isDisabled: (items) => isKesselBulkMoveSystemsDisabled(true, items),
        tooltip: (items) => {
          if (isEmptySelection(items)) {
            return formatAction(intl, sharedMessages.selectOne);
          }
          if (isKesselBulkMoveSystemsDisabled(true, items)) {
            return formatAction(intl, sharedMessages.workspaceMove);
          }
          return undefined;
        },
        onAction: callbacks.onMove,
      },
      {
        id: ACTION_IDS.delete,
        label: formatAction(intl, sharedMessages.delete),
        isPersistent: true,
        variant: 'secondary',
        ouiaId: 'bulk-delete-button',
        isDisabled: isKesselBulkDeleteDisabled,
        tooltip: (items) => {
          if (isEmptySelection(items)) {
            return formatAction(intl, sharedMessages.selectOne);
          }
          if (isKesselBulkDeleteDisabled(items)) {
            return formatAction(intl, sharedMessages.hostsWrite);
          }
          return undefined;
        },
        onAction: callbacks.onDelete,
      },
    ];
  }

  return [
    {
      id: ACTION_IDS.delete,
      label: formatAction(intl, sharedMessages.delete),
      isPersistent: true,
      variant: 'secondary',
      ouiaId: 'bulk-delete-button',
      isDisabled: (items) => isEmptySelection(items) || !hasHostsWrite,
      tooltip: (items) => {
        if (!hasHostsWrite) {
          return formatAction(intl, sharedMessages.hostsWrite);
        }
        if (isEmptySelection(items)) {
          return formatAction(intl, sharedMessages.selectOne);
        }
        return undefined;
      },
      onAction: callbacks.onDelete,
    },
    {
      id: ACTION_IDS.addToWorkspace,
      label: formatAction(intl, sharedMessages.addToWorkspace),
      isDisabled: (items) =>
        isEmptySelection(items) ||
        !hasGroupsWrite ||
        items.some((item) => hasWorkspace(item)),
      tooltip: (items) => {
        if (!hasGroupsWrite) {
          return formatAction(intl, sharedMessages.workspacesWrite);
        }
        if (isEmptySelection(items)) {
          return formatAction(intl, sharedMessages.selectOne);
        }
        return undefined;
      },
      onAction: callbacks.onAddToWorkspace,
    },
    {
      id: ACTION_IDS.removeFromWorkspace,
      label: formatAction(intl, sharedMessages.removeFromWorkspace),
      isDisabled: (items) =>
        isEmptySelection(items) ||
        !hasGroupsWrite ||
        items.some((item) => !hasWorkspace(item)),
      tooltip: (items) => {
        if (!hasGroupsWrite) {
          return formatAction(intl, sharedMessages.workspaceWrite);
        }
        if (isEmptySelection(items)) {
          return formatAction(intl, sharedMessages.selectOne);
        }
        return undefined;
      },
      onAction: callbacks.onRemoveFromWorkspace,
    },
  ];
};

export const buildRowActions = <TItem extends ActionItem>({
  isKesselEnabled,
  hasGroupsWrite,
  hasHostsWrite,
  callbacks,
  intl,
}: BuildHostActionsParams<TItem>): RowAction<TItem>[] => {
  if (isKesselEnabled) {
    return [
      {
        id: ACTION_IDS.move,
        label: formatAction(intl, sharedMessages.moveSystem),
        isDisabled: (items) => {
          const item = firstItem(items);
          return !item || isKesselMoveSystemRowDisabled(item, true);
        },
        tooltip: (items) => {
          const item = firstItem(items);
          if (!item || !isKesselMoveSystemRowDisabled(item, true)) {
            return undefined;
          }
          return formatAction(intl, sharedMessages.workspaceMove);
        },
        onAction: callbacks.onMove,
      },
      {
        id: ACTION_IDS.edit,
        label: formatAction(intl, sharedMessages.edit),
        isDisabled: (items) =>
          !(firstItem(items)?.permissions?.hasUpdate ?? false),
        tooltip: (items) =>
          firstItem(items)?.permissions?.hasUpdate
            ? undefined
            : formatAction(intl, sharedMessages.hostWrite),
        onAction: callbacks.onEdit,
      },
      { id: ACTION_IDS.deleteSeparator, isSeparator: true },
      {
        id: ACTION_IDS.delete,
        label: formatAction(intl, sharedMessages.delete),
        isDanger: true,
        isDisabled: (items) =>
          !(firstItem(items)?.permissions?.hasDelete ?? false),
        tooltip: (items) =>
          firstItem(items)?.permissions?.hasDelete
            ? undefined
            : formatAction(intl, sharedMessages.hostWrite),
        onAction: callbacks.onDelete,
      },
    ];
  }

  return [
    {
      id: ACTION_IDS.addToWorkspace,
      label: formatAction(intl, sharedMessages.addToWorkspace),
      isDisabled: (items) => {
        const item = firstItem(items);
        return !item || !hasGroupsWrite || hasWorkspace(item);
      },
      tooltip: (items) =>
        hasGroupsWrite
          ? undefined
          : formatAction(intl, sharedMessages.workspacesWrite),
      onAction: callbacks.onAddToWorkspace,
    },
    {
      id: ACTION_IDS.removeFromWorkspace,
      label: formatAction(intl, sharedMessages.removeFromWorkspace),
      isDisabled: (items) => {
        const item = firstItem(items);
        return !item || !hasGroupsWrite || !hasWorkspace(item);
      },
      tooltip: (items) =>
        hasGroupsWrite
          ? undefined
          : formatAction(intl, sharedMessages.workspaceWrite),
      onAction: callbacks.onRemoveFromWorkspace,
    },
    {
      id: ACTION_IDS.edit,
      label: formatAction(intl, sharedMessages.editDisplayName),
      isDisabled: () => !hasHostsWrite,
      tooltip: () =>
        hasHostsWrite
          ? undefined
          : formatAction(intl, sharedMessages.hostWrite),
      onAction: callbacks.onEdit,
    },
    {
      id: ACTION_IDS.delete,
      label: formatAction(intl, sharedMessages.deleteFromInventory),
      isDisabled: () => !hasHostsWrite,
      tooltip: () =>
        hasHostsWrite
          ? undefined
          : formatAction(intl, sharedMessages.hostWrite),
      onAction: callbacks.onDelete,
    },
  ];
};
