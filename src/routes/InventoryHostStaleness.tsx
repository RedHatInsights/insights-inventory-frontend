import { useIntl } from 'react-intl';
import { stalenessSettingsMessages as messages } from '../components/InventoryHostStaleness/settingsMessages';
import React, { useEffect } from 'react';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import {
  PageHeader,
  PageHeaderTitle,
} from '@redhat-cloud-services/frontend-components/PageHeader';
import InventoryHostStaleness from '../components/InventoryHostStaleness';
import { useConditionalRBAC } from '../Utilities/hooks/useConditionalRBAC';
import { GENERAL_HOST_STALENESS_READ_PERMISSION } from '../components/InventoryHostStaleness/constants';
import { asPermissionList, GENERAL_HOSTS_READ_PERMISSIONS } from '../constants';
import { Bullseye, PageSection, Spinner } from '@patternfly/react-core';
import HostStalenessNoAccess from '../components/InventoryHostStaleness/HostStalenessNoAccess';
import { OutageAlert } from '../components/OutageAlert';
import { useHostStalenessKesselAccess } from '../Utilities/hooks/useHostStalenessKesselAccess';

const REQUIRED_READ_PERMISSIONS = [
  GENERAL_HOST_STALENESS_READ_PERMISSION,
  ...asPermissionList(GENERAL_HOSTS_READ_PERMISSIONS),
];

const HostStaleness = () => {
  const intl = useIntl();
  const chrome = useChrome();
  const { hasAccess: hasStalenessAndHostsReadRbac } = useConditionalRBAC(
    REQUIRED_READ_PERMISSIONS,
    true,
  );
  const kesselAccess = useHostStalenessKesselAccess();

  useEffect(() => {
    chrome?.updateDocumentTitle?.(intl.formatMessage(messages.documentTitle));
    chrome.hideGlobalFilter(true);
  }, [chrome, intl]);

  const canViewStalenessPage =
    kesselAccess.mode === 'kessel'
      ? kesselAccess.canViewPage
      : hasStalenessAndHostsReadRbac;

  const kesselEditOverride =
    kesselAccess.mode === 'kessel' ? kesselAccess.canEditStaleness : undefined;

  const editDisabledTooltip =
    kesselAccess.mode === 'kessel' && kesselAccess.editDisabledTooltip
      ? intl.formatMessage(kesselAccess.editDisabledTooltip)
      : undefined;

  return (
    <PageSection>
      <PageHeader>
        <PageHeaderTitle title={intl.formatMessage(messages.pageTitle)} />
        <OutageAlert />
      </PageHeader>
      <PageSection hasBodyWrapper={false} variant="default">
        {kesselAccess.mode === 'kessel' && kesselAccess.isLoading ? (
          <Bullseye>
            <Spinner
              aria-label={intl.formatMessage(messages.loadingPermissions)}
            />
          </Bullseye>
        ) : canViewStalenessPage ? (
          <InventoryHostStaleness
            kesselCanModifyHostStaleness={kesselEditOverride}
            editDisabledTooltip={editDisabledTooltip}
          />
        ) : (
          <HostStalenessNoAccess />
        )}
      </PageSection>
    </PageSection>
  );
};

export default HostStaleness;
