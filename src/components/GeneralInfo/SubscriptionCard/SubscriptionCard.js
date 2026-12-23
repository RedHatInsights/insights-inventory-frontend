import React from 'react';
import { defineMessages, useIntl } from 'react-intl';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import LoadingCard, { getDefaultColumnModifier } from '../LoadingCard';
import { subscriptionsSelector } from '../selectors';

const messages = defineMessages({
  title: {
    id: 'inventory.system-details.subscriptions.title',
    defaultMessage: 'Subscriptions',
  },
  usage: {
    id: 'inventory.system-details.subscriptions.usage',
    defaultMessage: 'Usage',
  },
  sla: {
    id: 'inventory.system-details.subscriptions.sla',
    defaultMessage: 'SLA',
  },
  role: {
    id: 'inventory.system-details.subscriptions.role',
    defaultMessage: 'Role',
  },
});

const SubscriptionCardCore = ({
  detailLoaded = false,
  entity,
  hasUsage = true,
  hasSLA = true,
  hasRole = true,
  systemProfile,
}) => {
  const intl = useIntl();
  const subscriptionFacts = subscriptionsSelector(entity, systemProfile);
  const items = [
    ...(hasUsage
      ? [
          {
            title: intl.formatMessage(messages.usage),
            value: subscriptionFacts.usage,
          },
        ]
      : []),
    ...(hasSLA
      ? [
          {
            title: intl.formatMessage(messages.sla),
            value: subscriptionFacts.sla,
          },
        ]
      : []),
    ...(hasRole
      ? [
          {
            title: intl.formatMessage(messages.role),
            value: subscriptionFacts.role,
          },
        ]
      : []),
  ];
  return (
    <LoadingCard
      title={intl.formatMessage(messages.title)}
      cardId="subscriptions-card"
      isLoading={!detailLoaded}
      columnModifier={getDefaultColumnModifier(items)}
      items={items}
    />
  );
};

SubscriptionCardCore.propTypes = {
  detailLoaded: PropTypes.bool,
  entity: PropTypes.object,
  hasUsage: PropTypes.bool,
  hasSLA: PropTypes.bool,
  hasRole: PropTypes.bool,
  systemProfile: PropTypes.shape({
    system_purpose: PropTypes.object,
  }),
};

export const SubscriptionCard = connect(
  ({ systemProfileStore: { systemProfile } }) => ({
    detailLoaded: systemProfile && systemProfile.loaded,
    systemProfile,
  }),
)(SubscriptionCardCore);

SubscriptionCard.propTypes = SubscriptionCardCore.propTypes;

export default SubscriptionCard;
