import { useIntl } from 'react-intl';
import { registrationMessages as messages } from '../../messages';
import React from 'react';
import PropTypes from 'prop-types';
import { Icon, Content, ContentVariants } from '@patternfly/react-core';
import * as constants from '../../constants';
import { ExternalLinkAltIcon } from '@patternfly/react-icons';
import RegAssistCodeBlock from '../RegAssistCodeBlock/RegAssistCodeBlock';
import ViewInventoryStep from './ViewInventoryStep';
import { useLightspeedFeatureFlag } from '../../Utilities/Hooks';

const CentosLinuxRegContent = ({ orgId, selectedKey, setStep }) => {
  const intl = useIntl();
  const platformName = useLightspeedFeatureFlag();

  return (
    <Content>
      <Content component={ContentVariants.p}>
        {intl.formatMessage(messages[`centosRegister${platformName}`])}{' '}
        <Content
          component={ContentVariants.a}
          href={constants.convertLinuxToRHEL}
          rel="noopener noreferrer"
          target="_blank"
        >
          {intl.formatMessage(messages[`converting${platformName}`])}
          <Icon className="pf-v6-u-ml-xs">
            <ExternalLinkAltIcon color="var(--pf-t--global--text--color--link--default)" />
          </Icon>
        </Content>
      </Content>
      <Content component="ul" isPlainList>
        <Content component="li">
          <span>{intl.formatMessage(messages.contentRunCommands)}</span>
        </Content>
      </Content>
      <Content component={ContentVariants.ol}>
        <Content component="li">
          {intl.formatMessage(messages.installRemoteHost, {
            link: (chunks) => (
              <Content
                component={ContentVariants.a}
                href={constants.remoteHostConfigLink}
                rel="noopener noreferrer"
                target="_blank"
              >
                {chunks}
                <Icon className="pf-v6-u-ml-xs">
                  <ExternalLinkAltIcon color="var(--pf-t--global--text--color--link--default)" />
                </Icon>
              </Content>
            ),
          })}
          <RegAssistCodeBlock
            code={constants.centosInstallRHC}
            setStep={setStep}
          />
        </Content>
        <Content component="li">
          {intl.formatMessage(messages[`connectTo${platformName}`])}
          <RegAssistCodeBlock
            code={constants.rhcConnect(selectedKey, orgId)}
            setStep={setStep}
          />
        </Content>
        <Content component="li">
          <ViewInventoryStep />
        </Content>
      </Content>
    </Content>
  );
};

CentosLinuxRegContent.propTypes = {
  orgId: PropTypes.string,
  selectedKey: PropTypes.string,
  setStep: PropTypes.func,
};

export default CentosLinuxRegContent;
