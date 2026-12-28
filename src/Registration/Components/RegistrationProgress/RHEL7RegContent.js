import { useIntl } from 'react-intl';
import { registrationMessages as messages } from '../../messages';
import React from 'react';
import PropTypes from 'prop-types';
import { Icon, Content, ContentVariants } from '@patternfly/react-core';
import { ExternalLinkAltIcon } from '@patternfly/react-icons';
import RegAssistCodeBlock from '../RegAssistCodeBlock/RegAssistCodeBlock';
import * as constants from '../../constants';
import ViewInventoryStep from './ViewInventoryStep';
import { useLightspeedFeatureFlag } from '../../Utilities/Hooks';

const RHEL7RegContent = ({ orgId, selectedKey, setStep }) => {
  const intl = useIntl();
  const platformName = useLightspeedFeatureFlag();
  const platform =
    platformName === 'Lightspeed' ? 'Red Hat Lightspeed' : 'Insights';

  return (
    <Content>
      <Content component={ContentVariants.p}>
        {intl.formatMessage(messages.rhel7SupportEnded)}{' '}
        <Content
          component={ContentVariants.a}
          href={constants.rhel7LifecycleSupport}
          rel="noopener noreferrer"
          target="_blank"
        >
          {intl.formatMessage(messages.rhel7SupportLink)}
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
          <span>{intl.formatMessage(messages.subscriptionManager)}</span>
          <br />
          <span>{intl.formatMessage(messages.connectivity, { platform })}</span>
          <RegAssistCodeBlock
            code={constants.subManagerRegister(selectedKey, orgId)}
            setStep={setStep}
          />
        </Content>
        <Content component="li">
          {intl.formatMessage(messages.installInsightsClient)}
          <RegAssistCodeBlock
            code={constants.yumInstallInsightsClient}
            setStep={setStep}
          />
        </Content>
        <Content component="li">
          <span>
            {intl.formatMessage(messages[`connectTo${platformName}`])}
          </span>
          <br />
          <span>
            {intl.formatMessage(messages.recommendations, { platform })}
          </span>
          <RegAssistCodeBlock
            code={constants.insightsClientRegister}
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

RHEL7RegContent.propTypes = {
  orgId: PropTypes.string,
  selectedKey: PropTypes.string,
  setStep: PropTypes.func,
};

export default RHEL7RegContent;
