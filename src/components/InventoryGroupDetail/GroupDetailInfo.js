import { Card, CardBody, CardHeader, CardTitle } from '@patternfly/react-core';
import React from 'react';
import PropTypes from 'prop-types';
import { useIntl } from 'react-intl';
import ChromeLoader from '../../Utilities/ChromeLoader';
import { USER_ACCESS_ADMIN_PERMISSIONS } from '../../constants';
import { ActionButton } from '../InventoryTable/ActionWithRBAC';
import { usePermissions } from '@redhat-cloud-services/frontend-components-utilities/RBACHook';
import { workspaceMessages } from '../InventoryGroups/messages';

const GroupDetailInfo = () => {
  const intl = useIntl();
  const path = '/iam/user-access';
  const { hasAccess: isUserAccessAdministrator, isLoading } = usePermissions(
    'rbac',
    USER_ACCESS_ADMIN_PERMISSIONS,
  );

  return (
    <Card>
      <CardHeader
        actions={{
          actions: (
            <>
              <ActionButton
                component="a"
                href={path}
                variant="secondary"
                override={isUserAccessAdministrator}
                noAccessTooltip={intl.formatMessage(
                  workspaceMessages.detailManageAccessTooltip,
                )}
                ouiaId="manage-access-button"
                isLoading={isLoading}
              >
                {intl.formatMessage(workspaceMessages.detailManageAccess)}
              </ActionButton>
            </>
          ),
          hasNoOffset: false,
          className: undefined,
        }}
      >
        <CardTitle className="pf-v6-c-title pf-m-lg card-title">
          {intl.formatMessage(workspaceMessages.detailUserAccessTitle)}
        </CardTitle>
      </CardHeader>
      <CardBody>
        <span>
          {intl.formatMessage(workspaceMessages.detailUserAccessBody, {
            link: isUserAccessAdministrator ? (
              <a href={path}>
                {intl.formatMessage(workspaceMessages.detailUserAccessLink)}
              </a>
            ) : (
              intl.formatMessage(workspaceMessages.detailUserAccessLink)
            ),
          })}
        </span>
      </CardBody>
    </Card>
  );
};

GroupDetailInfo.propTypes = {
  chrome: PropTypes.object,
};

const GroupDetailInfoWithChrome = () => (
  <ChromeLoader>
    <GroupDetailInfo />
  </ChromeLoader>
);

export { GroupDetailInfo };
export default GroupDetailInfoWithChrome;
