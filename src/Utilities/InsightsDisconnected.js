import React from 'react';
import { defineMessages, useIntl } from 'react-intl';

import { Grid, GridItem, Icon, Tooltip } from '@patternfly/react-core';
import { DisconnectedIcon } from '@patternfly/react-icons';

import './InsightsDisconnected.scss';
import { useLightspeedFeatureFlag } from './hooks/useLightspeedFeatureFlag';

const messages = defineMessages({
  disconnected: {
    id: 'inventory.system-details.disconnected.aria-label',
    defaultMessage: 'Disconnected indicator',
  },
  notReporting: {
    id: 'inventory.system-details.disconnected.not-reporting',
    defaultMessage: 'Insights client not reporting',
  },
  setup: {
    id: 'inventory.system-details.disconnected.setup',
    defaultMessage:
      'From the main navigation, open "Registration Assistant" to learn how to set up {platformName}.',
  },
});

const InsightsDisconnected = () => {
  const intl = useIntl();
  const platformName = useLightspeedFeatureFlag();
  return (
    <Tooltip
      maxWidth="14rem"
      content={
        <Grid hasGutter>
          <GridItem>{intl.formatMessage(messages.notReporting)}</GridItem>
          <GridItem>
            {intl.formatMessage(messages.setup, {
              platformName:
                platformName === 'Lightspeed'
                  ? 'Red Hat Lightspeed'
                  : 'Insights',
            })}
          </GridItem>
        </Grid>
      }
    >
      <Icon
        className="pf-v6-u-ml-sm"
        status={'warning'}
        aria-label={intl.formatMessage(messages.disconnected)}
      >
        <DisconnectedIcon />
      </Icon>
    </Tooltip>
  );
};

export default InsightsDisconnected;
