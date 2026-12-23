import React from 'react';
import { defineMessages, useIntl } from 'react-intl';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import LoadingCard, { getDefaultColumnModifier } from '../LoadingCard';
import DateFormat from '@redhat-cloud-services/frontend-components/DateFormat';
import { systemStatus } from '../selectors';
import { generalInfoMessages } from '../messages';

const messages = defineMessages({
  title: {
    id: 'inventory.system-details.system-status.title',
    defaultMessage: 'System status',
  },
  currentState: {
    id: 'inventory.system-details.system-status.current-state',
    defaultMessage: 'Current state',
  },
  registered: {
    id: 'inventory.system-details.system-status.registered',
    defaultMessage: 'Registered',
  },
  lastSeen: {
    id: 'inventory.system-details.system-status.last-seen',
    defaultMessage: 'Last seen',
  },
  lastUpdated: {
    id: 'inventory.system-details.system-status.last-updated',
    defaultMessage: 'Last updated',
  },
});

const SystemStatusCardCore = ({
  detailLoaded = false,
  hasState = true,
  hasRegistered = true,
  hasLastCheckIn = true,
  hasLastUpdated = true,
  entity,
}) => {
  const intl = useIntl();
  const status = systemStatus(entity);
  const items = [
    ...(hasState
      ? [
          {
            title: intl.formatMessage(messages.currentState),
            value: intl.formatMessage(
              status.stale
                ? generalInfoMessages.stale
                : generalInfoMessages.active,
            ),
          },
        ]
      : []),
    ...(hasRegistered
      ? [
          {
            title: intl.formatMessage(messages.registered),
            value: entity && <DateFormat date={entity.created} type="exact" />,
          },
        ]
      : []),
    ...(hasLastCheckIn
      ? [
          {
            title: intl.formatMessage(messages.lastSeen),
            value:
              entity && entity.per_reporter_staleness ? (
                <DateFormat
                  date={
                    Object.values(entity?.per_reporter_staleness)
                      .map((reporter) => reporter.last_check_in)
                      .sort()
                      .reverse()[0]
                  }
                  type="exact"
                />
              ) : (
                intl.formatMessage(generalInfoMessages.notAvailable)
              ),
          },
        ]
      : []),
    ...(hasLastUpdated
      ? [
          {
            title: intl.formatMessage(messages.lastUpdated),
            value:
              entity && entity.updated ? (
                <DateFormat date={entity.updated} type="exact" />
              ) : (
                intl.formatMessage(generalInfoMessages.notAvailable)
              ),
          },
        ]
      : []),
  ];
  return (
    <LoadingCard
      title={intl.formatMessage(messages.title)}
      cardId="system-status-card"
      isLoading={!detailLoaded}
      columnModifier={getDefaultColumnModifier(items)}
      items={items}
    />
  );
};

SystemStatusCardCore.propTypes = {
  detailLoaded: PropTypes.bool,
  entity: PropTypes.shape({
    updated: PropTypes.string,
    created: PropTypes.string,
  }),
  handleClick: PropTypes.func,
  hasState: PropTypes.bool,
  hasLastCheckIn: PropTypes.bool,
  hasRegistered: PropTypes.bool,
};

export const SystemStatusCard = connect(
  ({ systemProfileStore: { systemProfile } }) => ({
    detailLoaded: systemProfile?.loaded,
  }),
)(SystemStatusCardCore);

SystemStatusCard.propTypes = SystemStatusCardCore.propTypes;

export default SystemStatusCard;
