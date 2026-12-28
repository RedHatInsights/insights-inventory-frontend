import { FormattedMessage } from 'react-intl';
import { sharedMessages } from '../../../i18n/sharedMessages';
import React, { useCallback } from 'react';
import {
  GENERAL_GROUPS_WRITE_PERMISSION,
  NO_MODIFY_WORKSPACES_TOOLTIP_MESSAGE,
  NO_MODIFY_WORKSPACE_TOOLTIP_MESSAGE,
  NO_MODIFY_HOST_TOOLTIP_MESSAGE,
  NO_MOVE_SYSTEM_KESSEL_TOOLTIP_MESSAGE,
  REQUIRED_PERMISSION_TO_MODIFY_HOST_IN_GROUP,
} from '../../../constants';
import { ActionDropdownItem } from '../../InventoryTable/ActionWithRBAC';
import { isKesselMoveSystemRowDisabled } from '../../InventoryTable/helpers';
import { MoveSystemActionDropdownItem } from '../../InventoryTable/MoveSystemActionDropdownItem';

// Build host row actions (edit, delete). Pure builder, no hook deps.
const buildHostActions = (row, { isKesselEnabled, onEdit, onDelete }) => {
  const groupId = row.groups?.[0]?.id ?? null;

  const baseEditProps = isKesselEnabled
    ? {
        requiredPermissions: [
          REQUIRED_PERMISSION_TO_MODIFY_HOST_IN_GROUP(groupId),
        ],
        noAccessTooltip: NO_MODIFY_HOST_TOOLTIP_MESSAGE,
        override: row.permissions?.hasUpdate ?? false,
      }
    : {
        requiredPermissions: [
          REQUIRED_PERMISSION_TO_MODIFY_HOST_IN_GROUP(groupId),
        ],
        noAccessTooltip: NO_MODIFY_HOST_TOOLTIP_MESSAGE,
      };

  const baseDeleteProps = isKesselEnabled
    ? {
        requiredPermissions: [
          REQUIRED_PERMISSION_TO_MODIFY_HOST_IN_GROUP(row.groups?.[0]?.id),
        ],
        noAccessTooltip: NO_MODIFY_HOST_TOOLTIP_MESSAGE,
        override: row.permissions?.hasDelete ?? false,
      }
    : {
        requiredPermissions: [
          REQUIRED_PERMISSION_TO_MODIFY_HOST_IN_GROUP(groupId),
        ],
        noAccessTooltip: NO_MODIFY_HOST_TOOLTIP_MESSAGE,
      };

  const editAction = {
    title: (
      <ActionDropdownItem
        key={`${row.id}-edit`}
        onClick={onEdit}
        {...baseEditProps}
      >
        {isKesselEnabled ? 'Edit' : 'Edit display name'}
      </ActionDropdownItem>
    ),
  };

  const deleteAction = {
    title: (
      <ActionDropdownItem
        key={`${row.id}-delete`}
        onClick={onDelete}
        {...baseDeleteProps}
      >
        {isKesselEnabled ? 'Delete' : 'Delete from inventory'}
      </ActionDropdownItem>
    ),
    ...(isKesselEnabled && { className: 'pf-v6-u-danger-color-100' }),
  };

  return isKesselEnabled
    ? [
        editAction,
        { isSeparator: true, itemKey: `${row.id}-divider` },
        deleteAction,
      ]
    : [editAction, deleteAction];
};

// Build group/workspace row actions. Pure builder, no hook deps.
const buildGroupActions = (row, { isKesselEnabled, onMove, onRemove }) => {
  const inGroup = row.groups?.[0] && !row.groups[0].ungrouped;
  const isUngrouped = row.groups?.[0]?.ungrouped === true;

  if (isKesselEnabled) {
    return [
      {
        title: (
          <MoveSystemActionDropdownItem
            key={`${row.id}-move-system`}
            onClick={onMove}
            isAriaDisabled={isKesselMoveSystemRowDisabled(row, true)}
            requiredPermissions={[GENERAL_GROUPS_WRITE_PERMISSION]}
            noAccessTooltip={NO_MOVE_SYSTEM_KESSEL_TOOLTIP_MESSAGE}
            override={row.permissions?.hasWorkspaceEdit ?? false}
          />
        ),
      },
    ];
  }

  return [
    {
      title: (
        <ActionDropdownItem
          key={`${row.id}-add-to-group`}
          onClick={onMove}
          requiredPermissions={[GENERAL_GROUPS_WRITE_PERMISSION]}
          noAccessTooltip={NO_MODIFY_WORKSPACES_TOOLTIP_MESSAGE}
          ignoreResourceDefinitions
          isAriaDisabled={inGroup}
        >
          <FormattedMessage {...sharedMessages.addToWorkspace} />
        </ActionDropdownItem>
      ),
    },
    {
      title: (
        <ActionDropdownItem
          key={`${row.id}-remove-from-group`}
          onClick={onRemove}
          requiredPermissions={[GENERAL_GROUPS_WRITE_PERMISSION]}
          noAccessTooltip={NO_MODIFY_WORKSPACE_TOOLTIP_MESSAGE}
          ignoreResourceDefinitions
          isAriaDisabled={isUngrouped}
        >
          <FormattedMessage {...sharedMessages.removeFromWorkspace} />
        </ActionDropdownItem>
      ),
    },
  ];
};

const useTableActions = (
  setCurrentSystem,
  onEditOpen,
  handleModalToggle,
  setRemoveHostsFromGroupModalOpen,
  setAddHostGroupModalOpen,
  isKesselEnabled = false,
) => {
  const tableActionsCallback = useCallback(
    (row) => {
      const groupActions = buildGroupActions(row, {
        isKesselEnabled,
        onMove: () => {
          setCurrentSystem([row]);
          setAddHostGroupModalOpen(true);
        },
        onRemove: () => {
          setCurrentSystem([row]);
          setRemoveHostsFromGroupModalOpen(true);
        },
      });

      const hostActions = buildHostActions(row, {
        isKesselEnabled,
        onEdit: () => {
          setCurrentSystem(row);
          onEditOpen(true);
        },
        onDelete: () => {
          setCurrentSystem(row);
          handleModalToggle(true);
        },
      });

      return [...groupActions, ...hostActions];
    },
    [
      isKesselEnabled,
      setCurrentSystem,
      onEditOpen,
      handleModalToggle,
      setRemoveHostsFromGroupModalOpen,
      setAddHostGroupModalOpen,
    ],
  );

  return tableActionsCallback;
};

export default useTableActions;
