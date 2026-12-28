import './GetHelpExpandable.scss';

import {
  Button,
  ExpandableSection,
  List,
  ListItem,
} from '@patternfly/react-core';
import { ArrowRightIcon } from '@patternfly/react-icons';
import React from 'react';
import { useIntl } from 'react-intl';
import PropTypes from 'prop-types';
import { USER_ACCESS_ADMIN_PERMISSIONS } from '../../constants';
import { usePermissionsWithContext } from '@redhat-cloud-services/frontend-components-utilities/RBACHook';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import { workspaceMessages } from './messages';

const QuickstartButton = ({ quickStartId, children }) => {
  const { quickStarts } = useChrome();

  return (
    <Button
      icon={<ArrowRightIcon />}
      variant="link"
      className="ins-c-groups-help-expandable__link"
      size="lg"
      iconPosition="end"
      onClick={() => quickStarts.activateQuickstart(quickStartId)}
    >
      {children}
    </Button>
  );
};

QuickstartButton.propTypes = {
  quickStartId: PropTypes.string,
  children: PropTypes.node,
};

const GetHelpExpandable = () => {
  const intl = useIntl();
  const { hasAccess: isUserAccessAdministrator, isOrgAdmin } =
    usePermissionsWithContext(USER_ACCESS_ADMIN_PERMISSIONS);

  return (
    <ExpandableSection
      toggleText={intl.formatMessage(workspaceMessages.getStarted)}
      displaySize="lg"
      className="ins-c-groups-help-expandable"
    >
      <List isPlain>
        <ListItem>
          <QuickstartButton quickStartId="insights-inventory-workspace">
            <span style={{ fontWeight: 'bold' }}>
              {intl.formatMessage(workspaceMessages.createQuickstart)}
            </span>
          </QuickstartButton>
        </ListItem>
        {isUserAccessAdministrator || isOrgAdmin ? (
          <ListItem>
            <QuickstartButton quickStartId="insights-inventory-workspace-rbac">
              <span style={{ fontWeight: 'bold' }}>
                {intl.formatMessage(workspaceMessages.accessQuickstart)}
              </span>
            </QuickstartButton>
          </ListItem>
        ) : (
          <></>
        )}
      </List>
    </ExpandableSection>
  );
};

export default GetHelpExpandable;
