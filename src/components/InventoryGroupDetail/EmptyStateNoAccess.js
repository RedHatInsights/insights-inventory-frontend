import React from 'react';
import PropTypes from 'prop-types';
import { useIntl } from 'react-intl';
import AccessDenied from '../../Utilities/AccessDenied';
import { workspaceMessages } from '../InventoryGroups/messages';

export const EmptyStateNoAccessToSystems = () => {
  const intl = useIntl();

  return (
    <AccessDenied
      title={intl.formatMessage(workspaceMessages.detailSystemsAccessTitle)}
      showReturnButton={false}
      description={
        <div>
          {intl.formatMessage(workspaceMessages.detailSystemsAccessDescription)}
        </div>
      }
      variant="large" // overrides the default "full" value
      requiredPermission="inventory:hosts:read"
    />
  );
};

export const EmptyStateNoAccessToGroups = ({ isSingle }) => {
  const intl = useIntl();

  return (
    <AccessDenied
      title={intl.formatMessage(workspaceMessages.detailWorkspaceAccessTitle)}
      showReturnButton={false}
      description={
        <div>
          {intl.formatMessage(
            isSingle
              ? workspaceMessages.detailWorkspaceAccessSingle
              : workspaceMessages.detailWorkspaceAccessMultiple,
          )}
        </div>
      }
      variant="large" // overrides the default "full" value
      requiredPermission="inventory:groups:read"
    />
  );
};

EmptyStateNoAccessToGroups.propTypes = {
  isSingle: PropTypes.bool,
};
