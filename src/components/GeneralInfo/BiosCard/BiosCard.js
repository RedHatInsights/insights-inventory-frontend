import React from 'react';
import { defineMessages, useIntl } from 'react-intl';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import LoadingCard, { getDefaultColumnModifier } from '../LoadingCard';
import { biosSelector } from '../selectors';
import DateFormat from '@redhat-cloud-services/frontend-components/DateFormat';
import { extraShape, isDate } from '../../../constants';
import { generalInfoMessages } from '../messages';

const messages = defineMessages({
  title: {
    id: 'inventory.system-details.bios.title',
    defaultMessage: 'BIOS',
  },
  vendor: {
    id: 'inventory.system-details.bios.vendor',
    defaultMessage: 'Vendor',
  },
  version: {
    id: 'inventory.system-details.bios.version',
    defaultMessage: 'Version',
  },
  releaseDate: {
    id: 'inventory.system-details.bios.release-date',
    defaultMessage: 'Release date',
  },
});

const BiosCardCore = ({
  bios,
  detailLoaded = false,
  hasVendor = true,
  hasVersion = true,
  handleClick = () => undefined,
  hasReleaseDate = true,
  extra = [],
}) => {
  const intl = useIntl();
  const items = [
    ...(hasVendor
      ? [{ title: intl.formatMessage(messages.vendor), value: bios.vendor }]
      : []),
    ...(hasVersion
      ? [{ title: intl.formatMessage(messages.version), value: bios.version }]
      : []),
    ...(hasReleaseDate
      ? [
          {
            title: intl.formatMessage(messages.releaseDate),
            value: isDate(bios.releaseDate) ? (
              <DateFormat date={new Date(bios.releaseDate)} type="onlyDate" />
            ) : (
              intl.formatMessage(generalInfoMessages.notAvailable)
            ),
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
      cardId="bios-card"
      isLoading={!detailLoaded}
      columnModifier={getDefaultColumnModifier(items)}
      items={items}
    />
  );
};

BiosCardCore.propTypes = {
  detailLoaded: PropTypes.bool,
  handleClick: PropTypes.func,
  bios: PropTypes.shape({
    vendor: PropTypes.string,
    version: PropTypes.string,
    releaseDate: PropTypes.string,
    csm: PropTypes.arrayOf(PropTypes.string),
  }),
  hasVendor: PropTypes.bool,
  hasVersion: PropTypes.bool,
  hasReleaseDate: PropTypes.bool,
  extra: PropTypes.arrayOf(extraShape),
};

export const BiosCard = connect(
  ({ systemProfileStore: { systemProfile } }) => ({
    detailLoaded: systemProfile && systemProfile.loaded,
    bios: biosSelector(systemProfile),
  }),
)(BiosCardCore);

BiosCard.propTypes = BiosCardCore.propTypes;

export default BiosCard;
