import React from 'react';
import { defineMessages, useIntl } from 'react-intl';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import LoadingCard, { getDefaultColumnModifier } from '../LoadingCard';
import { generalMapper } from '../dataMapper';
import { operatingSystem } from '../selectors';
import DateFormat from '@redhat-cloud-services/frontend-components/DateFormat';
import { extraShape, isDate } from '../../../constants';
import OperatingSystemFormatter from '../../../Utilities/OperatingSystemFormatter';
import { generalInfoMessages } from '../messages';

const messages = defineMessages({
  title: {
    id: 'inventory.system-details.operating-system.title',
    defaultMessage: 'Operating system',
  },
  architecture: {
    id: 'inventory.system-details.operating-system.architecture',
    defaultMessage: 'Architecture',
  },
  release: {
    id: 'inventory.system-details.operating-system.release',
    defaultMessage: 'Release',
  },
  kernelModules: {
    id: 'inventory.system-details.operating-system.kernel-modules',
    defaultMessage: 'Kernel modules',
  },
  kernelModuleCount: {
    id: 'inventory.system-details.operating-system.kernel-module-count',
    defaultMessage: '{count, plural, one {# module} other {# modules}}',
  },
  lastBootTime: {
    id: 'inventory.system-details.operating-system.last-boot-time',
    defaultMessage: 'Last boot time',
  },
  kernelRelease: {
    id: 'inventory.system-details.operating-system.kernel-release',
    defaultMessage: 'Kernel release',
  },
  updateMethod: {
    id: 'inventory.system-details.operating-system.update-method',
    defaultMessage: 'Update method',
  },
  moduleName: {
    id: 'inventory.system-details.operating-system.module-name',
    defaultMessage: 'Module',
  },
});

const OperatingSystemCardCore = ({
  detailLoaded = false,
  handleClick = () => undefined,
  hasRelease = true,
  hasKernelRelease = true,
  hasArchitecture = true,
  hasLastBoot = true,
  hasKernelModules = true,
  entity,
  extra = [],
  systemProfile,
}) => {
  const intl = useIntl();
  const systemInfo = operatingSystem(systemProfile, entity);
  const items = [
    ...(hasArchitecture
      ? [
          {
            title: intl.formatMessage(messages.architecture),
            value: systemInfo.architecture,
          },
        ]
      : []),
    ...(hasRelease
      ? [
          {
            title: intl.formatMessage(messages.release),
            value: (
              <OperatingSystemFormatter operatingSystem={systemInfo.release} />
            ),
          },
        ]
      : []),
    ...(hasKernelModules
      ? [
          {
            title: intl.formatMessage(messages.kernelModules),
            value: systemInfo.kernelModules?.length,
            countMessage: messages.kernelModuleCount,
            target: 'kernel_modules',
            onClick: () => {
              handleClick(
                intl.formatMessage(messages.kernelModules),
                generalMapper(
                  systemInfo.kernelModules,
                  intl.formatMessage(messages.moduleName),
                ),
              );
            },
          },
        ]
      : []),
    ...(hasLastBoot
      ? [
          {
            title: intl.formatMessage(messages.lastBootTime),
            value: isDate(systemInfo.bootTime) ? (
              <DateFormat date={systemInfo.bootTime} type="onlyDate" />
            ) : (
              intl.formatMessage(generalInfoMessages.notAvailable)
            ),
          },
        ]
      : []),
    ...(hasKernelRelease
      ? [
          {
            title: intl.formatMessage(messages.kernelRelease),
            value: systemInfo.kernelRelease,
          },
        ]
      : []),
    ...(systemInfo.systemUpdateMethod
      ? [
          {
            title: intl.formatMessage(messages.updateMethod),
            value: systemInfo.systemUpdateMethod,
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
      cardId="os-card"
      isLoading={!detailLoaded}
      columnModifier={getDefaultColumnModifier(items)}
      items={items}
    />
  );
};

OperatingSystemCardCore.propTypes = {
  detailLoaded: PropTypes.bool,
  handleClick: PropTypes.func,
  hasRelease: PropTypes.bool,
  hasKernelRelease: PropTypes.bool,
  hasArchitecture: PropTypes.bool,
  hasLastBoot: PropTypes.bool,
  hasKernelModules: PropTypes.bool,
  extra: PropTypes.arrayOf(extraShape),
  entity: PropTypes.shape({
    facts: PropTypes.object,
  }),
  systemProfile: PropTypes.shape({
    arch: PropTypes.string,
    operating_system: PropTypes.string,
    os_kernel_version: PropTypes.string,
    last_boot_time: PropTypes.string,
    kernel_modules: PropTypes.arrayOf(PropTypes.string),
    system_update_method: PropTypes.string,
  }),
};

export const OperatingSystemCard = connect(
  ({ systemProfileStore: { systemProfile } }) => ({
    detailLoaded: systemProfile && systemProfile.loaded,
    systemProfile,
  }),
)(OperatingSystemCardCore);

OperatingSystemCard.propTypes = OperatingSystemCardCore.propTypes;

export default OperatingSystemCard;
