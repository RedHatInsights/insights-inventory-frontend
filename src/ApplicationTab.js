import { useConditionalRBAC } from './Utilities/hooks/useConditionalRBAC';
import { defineMessages, useIntl } from 'react-intl';
import PropTypes from 'prop-types';
import React from 'react';
import AccessDenied from './Utilities/AccessDenied';
import { NotConnected } from '@redhat-cloud-services/frontend-components/NotConnected';
import {
  AdvisorTab,
  ComplianceTab,
  PatchTab,
  VulnerabilityTab,
} from './components/SystemDetails';
import { TAB_REQUIRED_PERMISSIONS } from './constants';

const messages = defineMessages({
  accessDeniedTitle: {
    id: 'inventory.system-details.tab-access-denied.title',
    defaultMessage: 'You do not have access to {tabTitle}',
  },
  accessDeniedDescription: {
    id: 'inventory.system-details.tab-access-denied.description',
    defaultMessage:
      'Contact your organization administrator(s) for more information.',
  },
});

const ApplicationTab = ({
  appName,
  title,
  insightsDisconnected = false,
  ...props
}) => {
  const intl = useIntl();
  const { hasAccess, isOrgAdmin } = useConditionalRBAC(
    TAB_REQUIRED_PERMISSIONS[appName],
    true, // all must be fulfilled
    false,
  );

  const tabs = {
    advisor: AdvisorTab,
    vulnerability: VulnerabilityTab,
    compliance: ComplianceTab,
    patch: PatchTab,
  };

  const Tab = tabs[appName];

  if (!hasAccess && !isOrgAdmin) {
    return (
      <AccessDenied
        requiredPermission={TAB_REQUIRED_PERMISSIONS[appName].join(', ')}
        description={
          <div>{intl.formatMessage(messages.accessDeniedDescription)}</div>
        }
        title={intl.formatMessage(messages.accessDeniedTitle, {
          tabTitle: title,
        })}
      />
    );
  }

  if (insightsDisconnected) {
    return <NotConnected />;
  }

  return <Tab {...props} />;
};

ApplicationTab.propTypes = {
  title: PropTypes.string.isRequired,
  appName: PropTypes.string.isRequired,
  insightsDisconnected: PropTypes.bool,
};

export default ApplicationTab;
