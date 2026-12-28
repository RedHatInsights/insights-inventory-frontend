import { useIntl } from 'react-intl';
import { registrationMessages as messages } from '../../messages';
import React from 'react';
import PropTypes from 'prop-types';
import { Icon, Content, ContentVariants } from '@patternfly/react-core';
import { monitoringHostsLink, remoteHostConfigLink } from '../../constants';
import { ExternalLinkAltIcon } from '@patternfly/react-icons';
import * as constants from '../../constants';
import { useLightspeedFeatureFlag } from '../../Utilities/Hooks';

const RegAssistantFooter = ({ operatingSystem }) => {
  const intl = useIntl();
  const platformName = useLightspeedFeatureFlag();
  const platform =
    platformName === 'Lightspeed' ? 'Red Hat Lightspeed' : 'Insights';

  return (
    <Content style={{ marginTop: '24px' }}>
      {operatingSystem.id === constants.rhel9Radio && (
        <Content component={ContentVariants.p}>
          {intl.formatMessage(messages.remoteHostOptions)}{' '}
          <a
            rel="noopener noreferrer"
            target="_blank"
            href={remoteHostConfigLink}
          >
            {intl.formatMessage(messages.remoteHostDocs)}{' '}
            <Icon className="pf-v6-u-ml-xs">
              <ExternalLinkAltIcon color="var(--pf-t--global--text--color--link--default)" />
            </Icon>
          </a>
        </Content>
      )}
      <Content component={ContentVariants.p}>
        {intl.formatMessage(messages[`automateWithSatellite${platformName}`])}{' '}
        <a rel="noopener noreferrer" target="_blank" href={monitoringHostsLink}>
          {intl.formatMessage(messages.monitoringHosts, { platform })}{' '}
          <Icon className="pf-v5-u-ml-xs">
            <ExternalLinkAltIcon color="var(--pf-t--global--text--color--link--default)" />
          </Icon>
        </a>
      </Content>
    </Content>
  );
};

RegAssistantFooter.propTypes = {
  operatingSystem: PropTypes.object,
};

export default RegAssistantFooter;
