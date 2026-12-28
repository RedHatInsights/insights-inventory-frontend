import { useIntl } from 'react-intl';
import { sharedMessages } from '../i18n/sharedMessages';
import React from 'react';
import PropTypes from 'prop-types';
import { UnauthorizedAccess } from '@patternfly/react-component-groups';
import { Tooltip } from '@patternfly/react-core';

const AccessDenied = ({ description, requiredPermission, title, ...props }) => {
  const intl = useIntl();
  return (
    <UnauthorizedAccess
      serviceName="inventory"
      titleText={title}
      {...props}
      className="ins-c-inventory__no--access"
      bodyText={
        <Tooltip content={requiredPermission}>
          {description ?? (
            <div>
              {intl.formatMessage(sharedMessages.inventoryAccessRequired)}
            </div>
          )}
        </Tooltip>
      }
    />
  );
};

AccessDenied.propTypes = {
  description: PropTypes.node,
  requiredPermission: PropTypes.string,
  title: PropTypes.string,
};

AccessDenied.defaultProps = {
  requiredPermission: 'inventory:*:read',
};

export default AccessDenied;
