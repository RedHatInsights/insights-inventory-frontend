import React from 'react';
import { defineMessages, useIntl } from 'react-intl';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';

import { Tooltip } from '@patternfly/react-core';

import LoadingCard, { getDefaultColumnModifier } from '../LoadingCard';
import { collectionInformationSelector } from '../selectors';
import DateFormat from '@redhat-cloud-services/frontend-components/DateFormat';
import { extraShape } from '../../../constants';
import { generalInfoMessages } from '../messages';

const messages = defineMessages({
  title: {
    id: 'inventory.system-details.collection.title',
    defaultMessage: 'Collection information',
  },
  rpmVersion: {
    id: 'inventory.system-details.collection.rpm-version',
    defaultMessage: 'RPM version: {version}',
  },
  dynamicUpdateVersion: {
    id: 'inventory.system-details.collection.dynamic-update-version',
    defaultMessage: 'Dynamic update version: {version}',
  },
  client: {
    id: 'inventory.system-details.collection.client',
    defaultMessage: 'Insights client',
  },
  lastCheckIn: {
    id: 'inventory.system-details.collection.last-check-in',
    defaultMessage: 'Last check-in',
  },
  registered: {
    id: 'inventory.system-details.collection.registered',
    defaultMessage: 'Registered',
  },
  insightsId: {
    id: 'inventory.system-details.collection.insights-id',
    defaultMessage: 'Insights id',
  },
  reporter: {
    id: 'inventory.system-details.collection.reporter',
    defaultMessage: 'Reporter',
  },
});

const VersionTooltip = ({ egg, client }) => {
  const intl = useIntl();
  const notAvailable = intl.formatMessage(generalInfoMessages.notAvailable);

  return (
    <Tooltip
      content={
        <React.Fragment>
          <p>
            {intl.formatMessage(messages.rpmVersion, {
              version: client || notAvailable,
            })}
          </p>
          <p>
            {intl.formatMessage(messages.dynamicUpdateVersion, {
              version: egg || notAvailable,
            })}
          </p>
        </React.Fragment>
      }
    >
      <span>{client || egg || notAvailable}</span>
    </Tooltip>
  );
};

VersionTooltip.propTypes = {
  egg: PropTypes.string,
  client: PropTypes.string,
};

const CollectionCard = ({
  detailLoaded = false,
  collectionInformation,
  entity = {},
  handleClick = () => undefined,
  hasClient = true,
  hasLastCheckIn = true,
  hasRegistered = true,
  hasInsightsId = true,
  hasReporter = true,
  extra = [],
}) => {
  const intl = useIntl();
  const items = [
    ...(hasClient
      ? [
          {
            title: intl.formatMessage(messages.client),
            value: (
              <VersionTooltip
                egg={collectionInformation.egg}
                client={collectionInformation.client}
              />
            ),
          },
        ]
      : []),
    ...(hasLastCheckIn
      ? [
          {
            title: intl.formatMessage(messages.lastCheckIn),
            value:
              entity &&
              (DateFormat ? (
                <DateFormat date={entity.updated} type="onlyDate" />
              ) : (
                new Date(entity.updated).toLocaleString()
              )),
          },
        ]
      : []),
    ...(hasRegistered
      ? [
          {
            title: intl.formatMessage(messages.registered),
            value:
              entity &&
              (DateFormat ? (
                <DateFormat date={entity.created} type="onlyDate" />
              ) : (
                new Date(entity.created).toLocaleString()
              )),
          },
        ]
      : []),
    ...(hasInsightsId
      ? [
          {
            title: intl.formatMessage(messages.insightsId),
            value: entity && entity.insights_id,
          },
        ]
      : []),
    ...(hasReporter
      ? [
          {
            title: intl.formatMessage(messages.reporter),
            value: entity && entity.reporter,
          },
        ]
      : []),
    ...extra.map(({ onClick, ...item }) => ({
      ...item,
      ...(onClick && { onClick: (e) => onClick(e, handleClick) }),
    })),
  ];
  return (
    <LoadingCard
      title={intl.formatMessage(messages.title)}
      isLoading={!detailLoaded}
      cardId="collection-card"
      columnModifier={getDefaultColumnModifier(items)}
      items={items}
    />
  );
};

CollectionCard.propTypes = {
  detailLoaded: PropTypes.bool,
  entity: PropTypes.shape({
    updated: PropTypes.string,
    created: PropTypes.string,
    insights_id: PropTypes.string,
    reporter: PropTypes.string,
  }),
  handleClick: PropTypes.func,
  collectionInformation: PropTypes.shape({
    client: PropTypes.string,
    egg: PropTypes.string,
  }),
  hasClient: PropTypes.bool,
  hasLastCheckIn: PropTypes.bool,
  hasRegistered: PropTypes.bool,
  hasInsightsId: PropTypes.bool,
  hasReporter: PropTypes.bool,
  extra: PropTypes.arrayOf(extraShape),
};

export default connect(
  ({ entityDetails: { entity }, systemProfileStore: { systemProfile } }) => ({
    entity,
    detailLoaded: systemProfile && systemProfile.loaded,
    collectionInformation: collectionInformationSelector(systemProfile),
  }),
)(CollectionCard);
