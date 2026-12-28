import { useIntl } from 'react-intl';
import { stalenessSettingsMessages as messages } from './settingsMessages';
import React from 'react';
import {
  Button,
  EmptyState,
  EmptyStateBody,
  EmptyStateFooter,
} from '@patternfly/react-core';
import { ExternalLinkAltIcon, LockIcon } from '@patternfly/react-icons';

const HostStalenessNoAccess = () => {
  const intl = useIntl();
  return (
    <EmptyState
      headingLevel="h5"
      icon={LockIcon}
      titleText={intl.formatMessage(messages.noAccessTitle)}
    >
      <EmptyStateBody className="pf-v6-u-mb-xl">
        {intl.formatMessage(messages.noAccessBody)}
      </EmptyStateBody>
      <EmptyStateFooter>
        <Button
          variant="link"
          component="a"
          // href= "There is currently no document created for this - UX"
        >
          <p>
            {intl.formatMessage(messages.accessHelp)}{' '}
            <ExternalLinkAltIcon className="pf-v6-u-ml-sm " />
          </p>
        </Button>
      </EmptyStateFooter>
    </EmptyState>
  );
};

export default HostStalenessNoAccess;
