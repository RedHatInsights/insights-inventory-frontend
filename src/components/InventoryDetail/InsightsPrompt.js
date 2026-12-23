import React from 'react';
import { defineMessages, useIntl } from 'react-intl';
import {
  Alert,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardTitle,
  ClipboardCopy,
  Grid,
  GridItem,
  Content,
  ContentVariants,
} from '@patternfly/react-core';
import InsightsLink from '@redhat-cloud-services/frontend-components/InsightsLink';
import { useLightspeedFeatureFlag } from '../../Utilities/hooks/useLightspeedFeatureFlag';
import { commonMessages } from '../../i18n/commonMessages';

const messages = defineMessages({
  title: {
    id: 'inventory.system-details.insights-prompt.title',
    defaultMessage: 'Your insights-client is not reporting',
  },
  introduction: {
    id: 'inventory.system-details.insights-prompt.introduction',
    defaultMessage: 'With {platformName} you can easily:',
  },
  optimize: {
    id: 'inventory.system-details.insights-prompt.optimize',
    defaultMessage: 'Optimize your IT Operations',
  },
  security: {
    id: 'inventory.system-details.insights-prompt.security',
    defaultMessage: 'Manage your security and compliance',
  },
  resolve: {
    id: 'inventory.system-details.insights-prompt.resolve',
    defaultMessage: 'Resolve operational issues quickly',
  },
  clientSetup: {
    id: 'inventory.system-details.insights-prompt.client-setup',
    defaultMessage: 'Client setup',
  },
  clientSetupDescription: {
    id: 'inventory.system-details.insights-prompt.client-setup-description',
    defaultMessage: 'Make sure the client is properly installed and registered',
  },
  troubleshooting: {
    id: 'inventory.system-details.insights-prompt.troubleshooting',
    defaultMessage: 'Configure troubleshooting',
  },
  troubleshootingDescription: {
    id: 'inventory.system-details.insights-prompt.troubleshooting-description',
    defaultMessage:
      'Proceed with verification on the client to ensure insights-client is properly running and collecting data',
  },
  notReporting: {
    id: 'inventory.system-details.insights-prompt.not-reporting',
    defaultMessage: 'Host not reporting data to Red Hat {platformName}',
  },
  howToRegister: {
    id: 'inventory.system-details.insights-prompt.how-to-register',
    defaultMessage: 'How to register with insights-client?',
  },
  dataSecurity: {
    id: 'inventory.system-details.insights-prompt.data-security',
    defaultMessage: 'How does Red Hat keep data secure?',
  },
});

const InsightsPrompt = () => {
  const intl = useIntl();
  const platformName = useLightspeedFeatureFlag();
  const platformDisplayName =
    platformName === 'Lightspeed' ? 'Red Hat Lightspeed' : 'Insights';

  return (
    <Alert
      className="pf-v6-u-mb-md"
      variant="info"
      isInline
      title={intl.formatMessage(messages.title)}
    >
      <Grid>
        <GridItem>
          <Grid hasGutter>
            <GridItem span={4}>
              <Content
                style={{
                  '--pf-v6-c-content--LineHeight': '1',
                  '--pf-v6-c-content--FontSize': '0.9rem',
                }}
              >
                <Content component={ContentVariants.p}>
                  {intl.formatMessage(messages.introduction, {
                    platformName: platformDisplayName,
                  })}
                </Content>
                <Content
                  component="ul"
                  style={{
                    '--pf-t-c-content--ul--PaddingLeft': '0',
                    '--pf-t-c-content--ul--MarginLeft': '1rem',
                  }}
                >
                  <Content component="li">
                    {intl.formatMessage(messages.optimize)}
                  </Content>
                  <Content component="li">
                    {intl.formatMessage(messages.security)}
                  </Content>
                  <Content component="li">
                    {intl.formatMessage(messages.resolve)}
                  </Content>
                </Content>
              </Content>
            </GridItem>
            <GridItem span={4}>
              <Card isCompact>
                <CardTitle>
                  {intl.formatMessage(messages.clientSetup)}
                </CardTitle>
                <CardBody>
                  {intl.formatMessage(messages.clientSetupDescription)}
                </CardBody>
                <CardFooter>
                  <ClipboardCopy
                    isCode
                    isReadOnly
                    variant="expansion"
                    copyAriaLabel={intl.formatMessage(
                      commonMessages.copyToClipboard,
                    )}
                    hoverTip={intl.formatMessage(
                      commonMessages.copyToClipboard,
                    )}
                    clickTip={intl.formatMessage(
                      commonMessages.copiedToClipboard,
                    )}
                  >
                    {
                      'dnf install -y insights-client \ninsights-client --register'
                    }
                  </ClipboardCopy>
                </CardFooter>
              </Card>
            </GridItem>
            <GridItem span={4}>
              <Card isCompact style={{ height: '100%' }}>
                <CardTitle>
                  {intl.formatMessage(messages.troubleshooting)}
                </CardTitle>
                <CardBody>
                  {intl.formatMessage(messages.troubleshootingDescription)}
                </CardBody>
                <CardFooter>
                  <Button
                    component="a"
                    target="_blank"
                    variant="link"
                    href="https://access.redhat.com/solutions/6758841"
                    isInline
                  >
                    {intl.formatMessage(messages.notReporting, {
                      platformName,
                    })}
                  </Button>
                </CardFooter>
              </Card>
            </GridItem>
          </Grid>
        </GridItem>
        <GridItem style={{ paddingBottom: '8px' }}>
          <InsightsLink to={'/'} app="registration">
            {intl.formatMessage(messages.howToRegister)}
          </InsightsLink>
        </GridItem>
        <GridItem>
          <Button
            component="a"
            target="_blank"
            variant="link"
            href="https://console.redhat.com/security/insights"
            isInline
          >
            {intl.formatMessage(messages.dataSecurity)}
          </Button>
        </GridItem>
      </Grid>
    </Alert>
  );
};

export default InsightsPrompt;
