import React from 'react';
import { defineMessages, useIntl } from 'react-intl';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import LoadingCard from '../LoadingCard';
import { generalMapper } from '../dataMapper';
import { propertiesSelector, infrastructureSelector } from '../selectors';
import { extraShape } from '../../../constants';

const messages = defineMessages({
  title: {
    id: 'inventory.system-details.hardware.title',
    defaultMessage: 'Hardware properties',
  },
  cpuCount: {
    id: 'inventory.system-details.hardware.cpu-count',
    defaultMessage: 'Number of CPUs',
  },
  ram: {
    id: 'inventory.system-details.hardware.ram',
    defaultMessage: 'RAM',
  },
  sockets: {
    id: 'inventory.system-details.hardware.sockets',
    defaultMessage: 'Sockets',
  },
  type: {
    id: 'inventory.system-details.hardware.type',
    defaultMessage: 'Type',
  },
  virtual: {
    id: 'inventory.system-details.hardware.virtual',
    defaultMessage: 'virtual',
  },
  physical: {
    id: 'inventory.system-details.hardware.physical',
    defaultMessage: 'physical',
  },
  coresPerSocket: {
    id: 'inventory.system-details.hardware.cores-per-socket',
    defaultMessage: 'Cores per socket',
  },
  vendor: {
    id: 'inventory.system-details.hardware.vendor',
    defaultMessage: 'Vendor',
  },
  cpuFlags: {
    id: 'inventory.system-details.hardware.cpu-flags',
    defaultMessage: 'CPU flags',
  },
  cpuFlagCount: {
    id: 'inventory.system-details.hardware.cpu-flag-count',
    defaultMessage: '{count, plural, one {# flag} other {# flags}}',
  },
  cpuFlagName: {
    id: 'inventory.system-details.hardware.cpu-flag-name',
    defaultMessage: 'Flag name',
  },
});

const HardwarePropertiesCardCore = ({
  handleClick = () => undefined,
  detailLoaded = false,
  hasCPUs = true,
  hasSockets = true,
  hasCores = true,
  hasCPUFlags = true,
  hasRAM = true,
  hasType = true,
  hasVendor = true,
  extra = [],
  properties = {},
  infrastructure = {},
  entity,
}) => {
  const intl = useIntl();
  const type =
    infrastructure.infrastructure_type ||
    (entity?.facts?.rhsm?.IS_VIRTUAL !== undefined &&
      intl.formatMessage(
        entity?.facts?.rhsm?.IS_VIRTUAL ? messages.virtual : messages.physical,
      )) ||
    undefined;

  return (
    <LoadingCard
      title={intl.formatMessage(messages.title)}
      isLoading={!detailLoaded}
      cardId="hardware-properties-card"
      items={[
        ...(hasCPUs
          ? [
              {
                title: intl.formatMessage(messages.cpuCount),
                value: properties.cpuNumber,
              },
            ]
          : []),
        ...(hasRAM
          ? [
              {
                title: intl.formatMessage(messages.ram),
                value: properties.ramSize,
              },
            ]
          : []),
        ...(hasSockets
          ? [
              {
                title: intl.formatMessage(messages.sockets),
                value: properties.sockets,
              },
            ]
          : []),
        ...(hasType
          ? [{ title: intl.formatMessage(messages.type), value: type }]
          : []),
        ...(hasCores
          ? [
              {
                title: intl.formatMessage(messages.coresPerSocket),
                value: properties.coresPerSocket,
              },
            ]
          : []),
        ...(hasVendor
          ? [
              {
                title: intl.formatMessage(messages.vendor),
                value: infrastructure.vendor,
              },
            ]
          : []),
        ...(hasCPUFlags
          ? [
              {
                title: intl.formatMessage(messages.cpuFlags),
                value: properties?.cpuFlags?.length,
                countMessage: messages.cpuFlagCount,
                target: 'flag',
                onClick: () =>
                  handleClick(
                    intl.formatMessage(messages.cpuFlags),
                    generalMapper(
                      properties.cpuFlags,
                      intl.formatMessage(messages.cpuFlagName),
                    ),
                  ),
              },
            ]
          : []),
        ...extra.map(({ onClick, ...item }) => ({
          ...item,
          ...(onClick && { onClick: (e) => onClick(e, handleClick) }),
        })),
      ]}
    />
  );
};

HardwarePropertiesCardCore.propTypes = {
  detailLoaded: PropTypes.bool,
  handleClick: PropTypes.func,
  hasCPUs: PropTypes.bool,
  hasSockets: PropTypes.bool,
  hasCores: PropTypes.bool,
  hasCPUFlags: PropTypes.bool,
  hasRAM: PropTypes.bool,
  hasType: PropTypes.bool,
  hasVendor: PropTypes.bool,
  extra: PropTypes.arrayOf(extraShape),
  entity: PropTypes.object,
  properties: PropTypes.shape({
    cpuNumber: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    sockets: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    coresPerSocket: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    cpuFlags: PropTypes.array,
    ramSize: PropTypes.string,
  }),
  infrastructure: PropTypes.shape({
    infrastructure_type: PropTypes.string,
    vendor: PropTypes.string,
  }),
};

const mapStateToProps = (
  { systemProfileStore: { systemProfile } },
  { entity },
) => ({
  detailLoaded: systemProfile && systemProfile.loaded,
  properties: propertiesSelector(systemProfile, entity),
  infrastructure: infrastructureSelector(systemProfile),
});

export const HardwarePropertiesCard = connect(mapStateToProps)(
  HardwarePropertiesCardCore,
);

HardwarePropertiesCard.propTypes = {
  ...HardwarePropertiesCardCore.propTypes,
  entity: PropTypes.object,
};

export default HardwarePropertiesCard;
