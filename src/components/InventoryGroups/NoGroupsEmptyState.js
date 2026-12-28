import React from 'react';
import { useIntl } from 'react-intl';
import {
  Button,
  EmptyState,
  EmptyStateBody,
  EmptyStateFooter,
} from '@patternfly/react-core';
import { PlusCircleIcon } from '@patternfly/react-icons';
import PropTypes from 'prop-types';

import { useConditionalRBAC } from '../../Utilities/hooks/useConditionalRBAC';
import { GENERAL_GROUPS_WRITE_PERMISSION } from '../../constants';
import NoAccessTooltipWrap from '../NoAccessTooltipWrap';
import { workspaceMessages } from './messages';

const REQUIRED_PERMISSIONS = [GENERAL_GROUPS_WRITE_PERMISSION];

const NoGroupsEmptyState = ({ onCreateGroupClick }) => {
  const intl = useIntl();
  const { hasAccess: canModifyGroups } =
    useConditionalRBAC(REQUIRED_PERMISSIONS);

  return (
    <EmptyState
      headingLevel="h4"
      icon={PlusCircleIcon}
      titleText={intl.formatMessage(workspaceMessages.noWorkspacesHeading)}
      data-ouia-component-id="empty-state"
      data-ouia-component-type="PF6/EmptyState"
      data-ouia-safe={true}
    >
      <EmptyStateBody>
        {intl.formatMessage(workspaceMessages.noWorkspacesBody)}
      </EmptyStateBody>
      <EmptyStateFooter>
        <NoAccessTooltipWrap
          isEnabled={canModifyGroups}
          tooltipContent={intl.formatMessage(workspaceMessages.noAccessTooltip)}
        >
          <Button
            variant="primary"
            onClick={canModifyGroups ? onCreateGroupClick : undefined}
            ouiaId="CreateGroupButton"
            {...(!canModifyGroups ? { isAriaDisabled: true } : {})}
          >
            {intl.formatMessage(workspaceMessages.createButton)}
          </Button>
        </NoAccessTooltipWrap>
      </EmptyStateFooter>
    </EmptyState>
  );
};

NoGroupsEmptyState.propTypes = {
  onCreateGroupClick: PropTypes.func,
};

export default NoGroupsEmptyState;
