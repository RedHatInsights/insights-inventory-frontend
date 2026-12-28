import React from 'react';
import { defineMessages, useIntl } from 'react-intl';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import LoadingCard from '../LoadingCard';
import DateFormat from '@redhat-cloud-services/frontend-components/DateFormat';
import {
  Content,
  ContentVariants,
  Icon,
  ClipboardCopy,
} from '@patternfly/react-core';
import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
} from '@patternfly/react-icons';
import { getDefaultCollectors } from '../selectors/selectors';
import { generalInfoMessages } from '../messages';
import { commonMessages } from '../../../i18n/commonMessages';

const messages = defineMessages({
  title: {
    id: 'inventory.system-details.data-collectors.title',
    defaultMessage: 'Data collectors',
  },
  status: {
    id: 'inventory.system-details.data-collectors.status',
    defaultMessage: 'Status:',
  },
  lastUpload: {
    id: 'inventory.system-details.data-collectors.last-upload',
    defaultMessage: 'Last upload:',
  },
  insightsClient: {
    id: 'inventory.system-details.data-collectors.reporter.insights-client',
    defaultMessage: 'insights-client',
  },
  subscriptionManager: {
    id: 'inventory.system-details.data-collectors.reporter.subscription-manager',
    defaultMessage: 'subscription-manager',
  },
  satellite: {
    id: 'inventory.system-details.data-collectors.reporter.satellite',
    defaultMessage: 'Satellite',
  },
  discovery: {
    id: 'inventory.system-details.data-collectors.reporter.discovery',
    defaultMessage: 'Discovery',
  },
  insightsClientId: {
    id: 'inventory.system-details.data-collectors.id.insights-client',
    defaultMessage: 'Insights Client ID',
  },
  subscriptionManagerId: {
    id: 'inventory.system-details.data-collectors.id.subscription-manager',
    defaultMessage: 'Subscription Manager ID',
  },
  satelliteId: {
    id: 'inventory.system-details.data-collectors.id.satellite',
    defaultMessage: 'Satellite ID',
  },
  discoveryId: {
    id: 'inventory.system-details.data-collectors.id.discovery',
    defaultMessage: 'Discovery ID',
  },
});

const collectorNameMessages = new Map([
  ['insights-client', messages.insightsClient],
  ['subscription-manager', messages.subscriptionManager],
  ['Satellite', messages.satellite],
  ['Discovery', messages.discovery],
]);

const collectorIdNameMessages = new Map([
  ['Insights Client ID', messages.insightsClientId],
  ['Subscription Manager ID', messages.subscriptionManagerId],
  ['Satellite ID', messages.satelliteId],
  ['Discovery ID', messages.discoveryId],
]);

const StatusIcon = ({ status }) => {
  const iconStyle = { marginLeft: 4, marginRight: 4 };
  if (status === 'Active') {
    return (
      <Icon status="success" style={iconStyle}>
        <CheckCircleIcon />
      </Icon>
    );
  }
  if (status === 'Stale') {
    return (
      <Icon status="warning" style={iconStyle}>
        <ExclamationTriangleIcon />
      </Icon>
    );
  }
  return null;
};

StatusIcon.propTypes = {
  status: PropTypes.string,
};

const DataCollectorsCardCore = ({
  detailLoaded = false,
  collectors,
  entity,
}) => {
  const intl = useIntl();
  const data = collectors ?? getDefaultCollectors(entity);

  return (
    <LoadingCard
      cardId="dataCollector-card"
      title={intl.formatMessage(messages.title)}
      isLoading={!detailLoaded}
      columnModifier="1Col"
      items={data.map((collector) => {
        const collectorNameMessage = collectorNameMessages.get(collector.name);
        const detailsNameMessage = collectorIdNameMessages.get(
          collector.details?.name,
        );

        return {
          title: collectorNameMessage
            ? intl.formatMessage(collectorNameMessage)
            : collector.name,
          value: (
            <Content component={ContentVariants.ul} isPlainList>
              <Content component={ContentVariants.li}>
                {collector.status === 'N/A' ? (
                  <>
                    {intl.formatMessage(messages.status)}{' '}
                    {intl.formatMessage(generalInfoMessages.notApplicable)}
                  </>
                ) : (
                  <>
                    {intl.formatMessage(messages.status)}
                    <StatusIcon status={collector.status} />
                    {collector.status === 'Active'
                      ? intl.formatMessage(generalInfoMessages.active)
                      : collector.status === 'Stale'
                        ? intl.formatMessage(generalInfoMessages.stale)
                        : collector.status}
                  </>
                )}
              </Content>
              {collector.details?.name != null &&
                collector.details?.id != null &&
                collector.details?.id !== '' && (
                  <Content component={ContentVariants.li}>
                    {detailsNameMessage
                      ? intl.formatMessage(detailsNameMessage)
                      : collector.details.name}
                    :{' '}
                    <ClipboardCopy
                      isReadOnly
                      variant="inline-compact"
                      copyAriaLabel={intl.formatMessage(
                        commonMessages.copyToClipboard,
                      )}
                      hoverTip={intl.formatMessage(
                        commonMessages.copyToClipboard,
                      )}
                      clickTip={intl.formatMessage(
                        commonMessages.copiedToClipboard,
                      )}
                    >
                      {collector.details.id}
                    </ClipboardCopy>
                  </Content>
                )}
              <Content component={ContentVariants.li}>
                {intl.formatMessage(messages.lastUpload)}{' '}
                {collector.updated ? (
                  <DateFormat date={collector.updated} type="exact" />
                ) : (
                  intl.formatMessage(generalInfoMessages.notApplicable)
                )}
              </Content>
            </Content>
          ),
        };
      })}
    />
  );
};

DataCollectorsCardCore.propTypes = {
  detailLoaded: PropTypes.bool,
  collectors: PropTypes.array,
  dataMapper: PropTypes.func,
  entity: PropTypes.shape({
    per_reporter_staleness: PropTypes.object,
  }),
};

export const DataCollectorsCard = connect(
  ({ systemProfileStore: { systemProfile } }) => ({
    systemProfile,
    detailLoaded: systemProfile?.loaded,
  }),
)(DataCollectorsCardCore);

DataCollectorsCard.propTypes = DataCollectorsCardCore.propTypes;

export default DataCollectorsCard;
