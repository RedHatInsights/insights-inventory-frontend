import { useIntl } from 'react-intl';
import { registrationMessages as messages } from '../../messages';
import React, { useEffect } from 'react';
import { Content, Icon, PageSection } from '@patternfly/react-core';
import * as constants from '../../constants';
import {
  PageHeader,
  PageHeaderTitle,
} from '@redhat-cloud-services/frontend-components/PageHeader';
import RegProgessStepper from '../../Components/RegistrationProgress/RegProgressStepper';
import { ExternalLinkAltIcon } from '@patternfly/react-icons';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import { useLightspeedFeatureFlag } from '../../Utilities/Hooks';

const Register = () => {
  const intl = useIntl();
  const chrome = useChrome();
  const platformName = useLightspeedFeatureFlag();

  useEffect(() => {
    chrome?.updateDocumentTitle?.(intl.formatMessage(messages.documentTitle));
  }, [chrome, intl]);

  return (
    <React.Fragment>
      <PageHeader>
        <PageHeaderTitle
          style={{ paddingBottom: '16px' }}
          title={intl.formatMessage(messages.title)}
        />
        <Content>
          <Content component="p">
            {intl.formatMessage(
              messages[`regAssistantDescription${platformName}`],
            )}
          </Content>
          <a
            rel="noopener noreferrer"
            target="_blank"
            href={constants[`usingProxyLink`]}
          >
            {intl.formatMessage(messages[`usingProxy${platformName}`])}
            <Icon className="pf-v6-u-ml-xs">
              <ExternalLinkAltIcon color="var(--pf-t--global--text--color--link--default)" />
            </Icon>
          </a>
          <br />
          <a
            rel="noopener noreferrer"
            target="_blank"
            href={constants.usingSatelliteLink}
          >
            {intl.formatMessage(messages[`usingSatellite${platformName}`])}
            <Icon className="pf-v6-u-ml-xs">
              <ExternalLinkAltIcon color="var(--pf-t--global--text--color--link--default)" />
            </Icon>
          </a>
          <br />
          <a
            rel="noopener noreferrer"
            target="_blank"
            href={constants.dataCollectionLink}
          >
            {intl.formatMessage(messages[`dataCollection${platformName}`])}
            <Icon className="pf-v6-u-ml-xs">
              <ExternalLinkAltIcon color="var(--pf-t--global--text--color--link--default)" />
            </Icon>
          </a>
        </Content>
      </PageHeader>
      <PageSection hasBodyWrapper={false}>
        <RegProgessStepper />
      </PageSection>
    </React.Fragment>
  );
};

export default Register;
