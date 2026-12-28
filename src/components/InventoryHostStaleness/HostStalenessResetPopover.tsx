import { useIntl } from 'react-intl';
import { stalenessSettingsMessages as messages } from './settingsMessages';
import React from 'react';
import { Button, Flex, Popover, Title } from '@patternfly/react-core';
import { OutlinedQuestionCircleIcon } from '@patternfly/react-icons';

export const HostStalenessResetPopover = () => {
  const intl = useIntl();
  return (
    <Popover
      aria-label={intl.formatMessage(messages.resetPopoverLabel)}
      headerContent={
        <Title headingLevel="h4">
          {intl.formatMessage(messages.resetPopoverTitle)}
        </Title>
      }
      hasAutoWidth
      position="left"
      bodyContent={
        <Flex
          direction={{ default: 'column' }}
          spaceItems={{ default: 'spaceItemsNone' }}
        >
          <span className="pf-v6-u-font-size-sm">
            {intl.formatMessage(messages.defaultStale)}
          </span>
          <span className="pf-v6-u-font-size-sm">
            {intl.formatMessage(messages.defaultStaleWarning)}
          </span>
          <span className="pf-v6-u-font-size-sm">
            {intl.formatMessage(messages.defaultDeletion)}
          </span>
        </Flex>
      }
    >
      <Button
        icon={<OutlinedQuestionCircleIcon />}
        className="pf-v6-u-ml-sm"
        variant="plain"
        aria-label={intl.formatMessage(messages.resetPopoverHelp)}
        style={{ padding: 0 }}
      />
    </Popover>
  );
};

export default HostStalenessResetPopover;
