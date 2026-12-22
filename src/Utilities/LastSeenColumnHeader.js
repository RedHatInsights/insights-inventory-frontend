import React from 'react';
import { FormattedMessage } from 'react-intl';
import { Icon, Tooltip } from '@patternfly/react-core';
import { OutlinedQuestionCircleIcon } from '@patternfly/react-icons';

export const LastSeenColumnHeader = () => {
  return (
    <span>
      <FormattedMessage
        id="inventory.systems.columns.last-seen"
        defaultMessage="Last seen"
      />
      <Tooltip
        content={
          <FormattedMessage
            id="inventory.systems.columns.last-seen.tooltip"
            defaultMessage="Last seen represents the most recent time a system checked in and uploaded sufficient data for Red Hat Lightspeed analysis. The timestamps may vary between applications as they rely on different data collectors."
          />
        }
      >
        <Icon
          status="custom"
          className="pf-v6-u-ml-xs"
          data-testid="last-seen-tooltip-trigger"
        >
          <OutlinedQuestionCircleIcon color="var(--pf-t--global--icon--color--subtle)" />
        </Icon>
      </Tooltip>
    </span>
  );
};
