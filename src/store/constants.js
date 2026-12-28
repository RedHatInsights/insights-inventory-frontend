import { FormattedMessage } from 'react-intl';
import { sharedMessages } from '../i18n/sharedMessages';
import React from 'react';
import { DateFormat } from '@redhat-cloud-services/frontend-components/DateFormat';
import { CullingInformation } from '@redhat-cloud-services/frontend-components/CullingInfo';
import { TagWithDialog } from '../Utilities/index';
import { REPORTER_PUPTOO } from '../Utilities/constants';
import TitleColumn from '../components/InventoryTable/TitleColumn';
import InsightsDisconnected from '../Utilities/InsightsDisconnected';
import OperatingSystemFormatter from '../Utilities/OperatingSystemFormatter';
import { Tooltip } from '@patternfly/react-core';
import { verifyCulledReporter } from '../Utilities/sharedFunctions';
import { fitContent } from '@patternfly/react-table';
import { LastSeenColumnHeader } from '../Utilities/LastSeenColumnHeader';

export const INVENTORY_COLUMNS = [
  {
    key: 'display_name',
    sortKey: 'display_name',
    title: <FormattedMessage {...sharedMessages.name} />,
    renderFunc: (display_name, id, item, props) => (
      <TitleColumn {...{ ...props, id, item }}>{display_name}</TitleColumn>
    ),
  },
  {
    key: 'groups',
    sortKey: 'group_name',
    title: <FormattedMessage {...sharedMessages.group} />,
    props: { width: 10 },

    renderFunc: (groups) => groups?.[0]?.name,
    transforms: [fitContent],
  },
  {
    key: 'tags',
    title: <FormattedMessage {...sharedMessages.tags} />,
    props: { width: 10, isStatic: true },

    renderFunc: (value, systemId) => (
      <TagWithDialog count={value.length} systemId={systemId} />
    ),
  },
  {
    key: 'system_profile',
    sortKey: 'operating_system',
    dataLabel: 'OS',
    title: (
      <Tooltip
        content={
          <span>
            <FormattedMessage {...sharedMessages.operatingSystem} />
          </span>
        }
      >
        <span>
          <FormattedMessage {...sharedMessages.osShort} />
        </span>
      </Tooltip>
    ),

    renderFunc: (systemProfile) => (
      <OperatingSystemFormatter
        operatingSystem={systemProfile?.operating_system}
      />
    ),
    props: { width: 10 },
  },
  {
    key: 'last_check_in',
    sortKey: 'last_check_in',
    dataLabel: 'Last seen',
    title: <LastSeenColumnHeader />,

    renderFunc: (
      value,
      _id,
      {
        culled_timestamp: culled,
        stale_warning_timestamp: staleWarn,
        stale_timestamp: stale,
        per_reporter_staleness: perReporterStaleness,
      },
    ) => {
      return CullingInformation ? (
        <CullingInformation
          culled={culled}
          staleWarning={staleWarn}
          stale={stale}
          render={({ msg }) => (
            <React.Fragment>
              <DateFormat
                date={value}
                extraTitle={
                  <React.Fragment>
                    <div>{msg}</div>
                    <FormattedMessage {...sharedMessages.lastSeenPrefix} />{' '}
                  </React.Fragment>
                }
              />
              {verifyCulledReporter(perReporterStaleness, REPORTER_PUPTOO) && (
                <InsightsDisconnected />
              )}
            </React.Fragment>
          )}
        >
          {' '}
          <DateFormat date={value} />{' '}
        </CullingInformation>
      ) : (
        new Date(value).toLocaleString()
      );
    },
    props: { width: 10 },
    transforms: [fitContent],
  },
];
