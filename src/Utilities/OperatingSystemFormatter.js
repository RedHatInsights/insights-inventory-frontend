import { useIntl } from 'react-intl';
import { sharedMessages } from '../i18n/sharedMessages';
import React from 'react';
import PropTypes from 'prop-types';

const OperatingSystemFormatter = ({ operatingSystem }) => {
  const intl = useIntl();
  if (
    operatingSystem?.name === 'RHEL' ||
    operatingSystem?.name === 'CentOS Linux' ||
    operatingSystem?.name === 'CentOS'
  ) {
    const version =
      (operatingSystem.major &&
        operatingSystem.minor !== null &&
        `${operatingSystem.major}.${operatingSystem?.minor}`) ||
      null;

    return (
      <span aria-label={intl.formatMessage(sharedMessages.osVersion)}>
        {operatingSystem.name} {version}
      </span>
    );
  }

  return (
    <span aria-label={intl.formatMessage(sharedMessages.osVersion)}>
      {operatingSystem?.name || intl.formatMessage(sharedMessages.notAvailable)}
    </span>
  );
};

OperatingSystemFormatter.propTypes = {
  operatingSystem: PropTypes.shape({
    name: PropTypes.string,
    major: PropTypes.number,
    minor: PropTypes.number,
  }),
};

export default OperatingSystemFormatter;
