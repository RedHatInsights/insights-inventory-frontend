import React from 'react';
import { defineMessages, useIntl } from 'react-intl';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import LoadingCard from '../LoadingCard';
import { generalMapper, interfaceMapper } from '../dataMapper';
import { infrastructureSelector } from '../selectors';
import { extraShape } from '../../../constants';
import { generalInfoMessages } from '../messages';

const messages = defineMessages({
  title: {
    id: 'inventory.system-details.network.title',
    defaultMessage: 'Network interfaces',
  },
  ipv4Addresses: {
    id: 'inventory.system-details.network.ipv4-addresses',
    defaultMessage: 'IPv4 addresses',
  },
  ipv6Addresses: {
    id: 'inventory.system-details.network.ipv6-addresses',
    defaultMessage: 'IPv6 addresses',
  },
  addressCount: {
    id: 'inventory.system-details.network.address-count',
    defaultMessage: '{count, plural, one {# address} other {# addresses}}',
  },
  interfaces: {
    id: 'inventory.system-details.network.interfaces',
    defaultMessage: 'Interfaces/NICs',
  },
  nicCount: {
    id: 'inventory.system-details.network.nic-count',
    defaultMessage: '{count, plural, one {# NIC} other {# NICs}}',
  },
  fqdn: {
    id: 'inventory.system-details.network.fqdn',
    defaultMessage: 'FQDN',
  },
  ipv4: {
    id: 'inventory.system-details.network.ipv4',
    defaultMessage: 'IPv4',
  },
  ipv6: {
    id: 'inventory.system-details.network.ipv6',
    defaultMessage: 'IPv6',
  },
  ipAddress: {
    id: 'inventory.system-details.network.ip-address',
    defaultMessage: 'IP address',
  },
});

const NetworkInterfacesCardCore = ({
  infrastructure,
  handleClick = () => undefined,
  detailLoaded = false,
  hasIPv4 = true,
  hasIPv6 = true,
  hasFqdn = true,
  hasInterfaces = true,
  extra = [],
}) => {
  const intl = useIntl();

  return (
    <LoadingCard
      title={intl.formatMessage(messages.title)}
      isLoading={!detailLoaded}
      cardId="network-interfaces-card"
      items={[
        ...(hasIPv4
          ? [
              {
                title: intl.formatMessage(messages.ipv4Addresses),
                value: infrastructure.ipv4?.length,
                countMessage: messages.addressCount,
                target: 'ipv4',
                onClick: () => {
                  handleClick(
                    intl.formatMessage(messages.ipv4),
                    generalMapper(
                      infrastructure.ipv4,
                      intl.formatMessage(messages.ipAddress),
                    ),
                  );
                },
              },
            ]
          : []),
        ...(hasInterfaces
          ? [
              {
                title: intl.formatMessage(messages.interfaces),
                value: infrastructure.nics?.length,
                countMessage: messages.nicCount,
                target: 'interfaces',
                onClick: () => {
                  handleClick(
                    intl.formatMessage(messages.interfaces),
                    interfaceMapper(infrastructure.nics, intl),
                    'medium',
                  );
                },
              },
            ]
          : []),
        ...(hasIPv6
          ? [
              {
                title: intl.formatMessage(messages.ipv6Addresses),
                value: infrastructure.ipv6?.length,
                countMessage: messages.addressCount,
                target: 'ipv6',
                onClick: () => {
                  handleClick(
                    intl.formatMessage(messages.ipv6),
                    generalMapper(
                      infrastructure.ipv6,
                      intl.formatMessage(messages.ipAddress),
                    ),
                  );
                },
              },
            ]
          : []),
        ...(hasFqdn
          ? [
              {
                title: intl.formatMessage(messages.fqdn),
                value:
                  Array.isArray(infrastructure.fqdn) &&
                  infrastructure.fqdn.length > 0
                    ? infrastructure.fqdn[0]
                    : intl.formatMessage(generalInfoMessages.notAvailable),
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

NetworkInterfacesCardCore.propTypes = {
  detailLoaded: PropTypes.bool,
  handleClick: PropTypes.func,
  infrastructure: PropTypes.shape({
    ipv4: PropTypes.array,
    ipv6: PropTypes.array,
    fqdn: PropTypes.arrayOf(PropTypes.string),
    nics: PropTypes.array,
  }),
  hasIPv4: PropTypes.bool,
  hasIPv6: PropTypes.bool,
  hasFqdn: PropTypes.bool,
  hasInterfaces: PropTypes.bool,
  extra: PropTypes.arrayOf(extraShape),
};

const mapStateToProps = ({ systemProfileStore: { systemProfile } }) => ({
  detailLoaded: systemProfile && systemProfile.loaded,
  infrastructure: infrastructureSelector(systemProfile),
});

export const NetworkInterfacesCard = connect(mapStateToProps)(
  NetworkInterfacesCardCore,
);

NetworkInterfacesCard.propTypes = NetworkInterfacesCardCore.propTypes;

export default NetworkInterfacesCard;
