import React, { useState } from 'react';
import { useIntl } from 'react-intl';
import {
  EmptyState,
  EmptyStateBody,
  EmptyStateFooter,
} from '@patternfly/react-core';
import { PlusCircleIcon } from '@patternfly/react-icons';

import AddSystemsToGroupModal from '../InventoryGroups/Modals/AddSystemsToGroupModal';
import PropTypes from 'prop-types';
import { REQUIRED_PERMISSIONS_TO_MODIFY_GROUP } from '../../constants';
import { useConditionalRBAC } from '../../Utilities/hooks/useConditionalRBAC';
import { useWorkspaceDetailEditActionsAccess } from '../../Utilities/hooks/useWorkspaceDetailEditActionsAccess';
import { ActionButton } from '../InventoryTable/ActionWithRBAC';
import { workspaceMessages } from '../InventoryGroups/messages';

const defaultWorkspaceAccess = {
  canEdit: undefined,
  isLoading: false,
  gateActive: false,
};

const NoSystemsEmptyState = ({
  groupId,
  groupName,
  workspaceAccess = defaultWorkspaceAccess,
}) => {
  const intl = useIntl();
  const {
    canEdit: workspaceKesselCanEdit,
    isLoading: workspaceKesselPermissionsLoading,
    gateActive: workspaceKesselGateActive,
  } = workspaceAccess;

  const [isModalOpen, setIsModalOpen] = useState(false);

  const { hasAccess: rbacCanModify } = useConditionalRBAC(
    REQUIRED_PERMISSIONS_TO_MODIFY_GROUP(groupId),
  );

  const {
    isKesselEditGating,
    canModifyWorkspaceForActions,
    noAccessEditTooltip,
    kesselActionOverride,
  } = useWorkspaceDetailEditActionsAccess({
    workspaceKesselGateActive,
    workspaceKesselCanEdit,
    workspaceKesselPermissionsLoading,
    rbacCanModify,
  });

  return (
    <EmptyState
      headingLevel="h4"
      icon={PlusCircleIcon}
      titleText={intl.formatMessage(workspaceMessages.detailNoSystemsTitle)}
      data-ouia-component-id="empty-state"
      data-ouia-component-type="PF6/EmptyState"
      data-ouia-safe={true}
    >
      <AddSystemsToGroupModal
        isModalOpen={isModalOpen}
        setIsModalOpen={setIsModalOpen}
        groupId={groupId}
        groupName={groupName}
      />
      <EmptyStateBody>
        {intl.formatMessage(workspaceMessages.detailNoSystemsBody)}
      </EmptyStateBody>
      <EmptyStateFooter>
        <ActionButton
          requiredPermissions={REQUIRED_PERMISSIONS_TO_MODIFY_GROUP(groupId)}
          noAccessTooltip={noAccessEditTooltip}
          override={kesselActionOverride}
          variant="primary"
          onClick={() => setIsModalOpen(true)}
          ouiaId="add-systems-button"
          isAriaDisabled={
            isKesselEditGating === true ? !canModifyWorkspaceForActions : false
          }
        >
          {intl.formatMessage(workspaceMessages.addSystems)}
        </ActionButton>
      </EmptyStateFooter>
    </EmptyState>
  );
};

NoSystemsEmptyState.propTypes = {
  groupId: PropTypes.string,
  groupName: PropTypes.string,
  workspaceAccess: PropTypes.shape({
    canEdit: PropTypes.bool,
    isLoading: PropTypes.bool,
    gateActive: PropTypes.bool,
  }),
};
export default NoSystemsEmptyState;
