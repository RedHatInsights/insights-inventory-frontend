import React from 'react';
import { defineMessages, useIntl } from 'react-intl';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import LoadingCard, { getDefaultColumnModifier } from '../LoadingCard';
import { generalMapper, repositoriesMapper } from '../dataMapper';
import { configurationSelector } from '../selectors';
import { extraShape } from '../../../constants';

const messages = defineMessages({
  title: {
    id: 'inventory.system-details.configuration.title',
    defaultMessage: 'Configuration',
  },
  installedPackages: {
    id: 'inventory.system-details.configuration.installed-packages',
    defaultMessage: 'Installed packages',
  },
  packageCount: {
    id: 'inventory.system-details.configuration.package-count',
    defaultMessage: '{count, plural, one {# package} other {# packages}}',
  },
  packageName: {
    id: 'inventory.system-details.configuration.package-name',
    defaultMessage: 'Package name',
  },
  services: {
    id: 'inventory.system-details.configuration.services',
    defaultMessage: 'Services',
  },
  serviceCount: {
    id: 'inventory.system-details.configuration.service-count',
    defaultMessage: '{count, plural, one {# service} other {# services}}',
  },
  serviceName: {
    id: 'inventory.system-details.configuration.service-name',
    defaultMessage: 'Service name',
  },
  runningProcesses: {
    id: 'inventory.system-details.configuration.running-processes',
    defaultMessage: 'Running processes',
  },
  processCount: {
    id: 'inventory.system-details.configuration.process-count',
    defaultMessage: '{count, plural, one {# process} other {# processes}}',
  },
  processName: {
    id: 'inventory.system-details.configuration.process-name',
    defaultMessage: 'Process name',
  },
  repositories: {
    id: 'inventory.system-details.configuration.repositories',
    defaultMessage: 'Repositories',
  },
  enabledRepositories: {
    id: 'inventory.system-details.configuration.enabled-repositories',
    defaultMessage: '{count} enabled',
  },
  disabledRepositories: {
    id: 'inventory.system-details.configuration.disabled-repositories',
    defaultMessage: '{count} disabled',
  },
});

export function enabledRepos(repositories, intl) {
  if (repositories) {
    return [
      repositories.enabled &&
        repositories.enabled.length > 0 &&
        intl.formatMessage(messages.enabledRepositories, {
          count: repositories.enabled.length,
        }),
      repositories.disabled &&
        repositories.disabled.length > 0 &&
        intl.formatMessage(messages.disabledRepositories, {
          count: repositories.disabled.length,
        }),
    ]
      .filter(Boolean)
      .join(' / ');
  }
}

const ConfigurationCardCore = ({
  detailLoaded = false,
  configuration,
  handleClick = () => undefined,
  hasPackages = true,
  hasServices = true,
  hasProcesses = true,
  hasRepositories = true,
  extra = [],
}) => {
  const intl = useIntl();
  const items = [
    ...(hasPackages
      ? [
          {
            title: intl.formatMessage(messages.installedPackages),
            value: configuration.packages?.length,
            countMessage: messages.packageCount,
            target: 'installed_packages',
            onClick: () => {
              handleClick(
                intl.formatMessage(messages.installedPackages),
                generalMapper(
                  configuration.packages,
                  intl.formatMessage(messages.packageName),
                ),
              );
            },
          },
        ]
      : []),
    ...(hasServices
      ? [
          {
            title: intl.formatMessage(messages.services),
            value: configuration.services?.length,
            countMessage: messages.serviceCount,
            target: 'services',
            onClick: () => {
              handleClick(
                intl.formatMessage(messages.services),
                generalMapper(
                  configuration.services,
                  intl.formatMessage(messages.serviceName),
                ),
              );
            },
          },
        ]
      : []),
    ...(hasProcesses
      ? [
          {
            title: intl.formatMessage(messages.runningProcesses),
            value: configuration.processes?.length,
            countMessage: messages.processCount,
            target: 'running_processes',
            onClick: () => {
              handleClick(
                intl.formatMessage(messages.runningProcesses),
                generalMapper(
                  configuration.processes,
                  intl.formatMessage(messages.processName),
                ),
              );
            },
          },
        ]
      : []),
    ...(hasRepositories
      ? [
          {
            title: intl.formatMessage(messages.repositories),
            value: enabledRepos(configuration.repositories, intl),
            target: 'repositories',
            onClick: () => {
              handleClick(
                intl.formatMessage(messages.repositories),
                repositoriesMapper(configuration.repositories, intl),
                'medium',
              );
            },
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
      cardId="configuration-card"
      columnModifier={getDefaultColumnModifier(items)}
      items={items}
    />
  );
};

ConfigurationCardCore.propTypes = {
  detailLoaded: PropTypes.bool,
  handleClick: PropTypes.func,
  configuration: PropTypes.shape({
    packages: PropTypes.arrayOf(PropTypes.string),
    services: PropTypes.arrayOf(PropTypes.string),
    processes: PropTypes.arrayOf(PropTypes.string),
    repositories: PropTypes.shape({
      enabled: PropTypes.arrayOf(
        PropTypes.shape({
          base_url: PropTypes.string,
          name: PropTypes.string,
          enabled: PropTypes.bool,
          gpgcheck: PropTypes.bool,
        }),
      ),
      disabled: PropTypes.arrayOf(
        PropTypes.shape({
          base_url: PropTypes.string,
          name: PropTypes.string,
          enabled: PropTypes.bool,
          gpgcheck: PropTypes.bool,
        }),
      ),
    }),
  }),
  hasPackages: PropTypes.bool,
  hasServices: PropTypes.bool,
  hasProcesses: PropTypes.bool,
  hasRepositories: PropTypes.bool,
  extra: PropTypes.arrayOf(extraShape),
};

export const ConfigurationCard = connect(
  ({ systemProfileStore: { systemProfile } }) => ({
    detailLoaded: systemProfile && systemProfile.loaded,
    configuration: configurationSelector(systemProfile),
  }),
)(ConfigurationCardCore);

ConfigurationCard.propTypes = ConfigurationCardCore.propTypes;

export default ConfigurationCard;
