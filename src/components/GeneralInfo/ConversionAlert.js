import { Alert, Content, ContentVariants } from '@patternfly/react-core';
import { defineMessages, useIntl } from 'react-intl';
import React from 'react';

const messages = defineMessages({
  title: {
    id: 'inventory.system-details.conversion-alert.title',
    defaultMessage: 'Convert this CentOS system to RHEL',
  },
  firstParagraph: {
    id: 'inventory.system-details.conversion-alert.first-paragraph',
    defaultMessage:
      'As of June 30, 2024, CentOS Linux 7 has reached end of life (EOL). Convert your system to RHEL using the Convert2RHEL tool to migrate your system to a fully supported production-grade operating system while maintaining existing OS customizations, configurations, and preferences.',
  },
  secondParagraph: {
    id: 'inventory.system-details.conversion-alert.second-paragraph',
    defaultMessage:
      'Red Hat can help migrate CentOS Linux 7 users to maintain continuity in their environment after the EOL date, whether they are on premise or in the cloud.',
  },
  learnMore: {
    id: 'inventory.system-details.conversion-alert.learn-more',
    defaultMessage: 'Learn more about CentOS Migration here.',
  },
});

const ConversionAlert = (props) => {
  const intl = useIntl();

  return (
    <Alert
      variant="custom"
      isInline
      title={intl.formatMessage(messages.title)}
      {...props}
    >
      <Content>
        <Content component={ContentVariants.p}>
          {intl.formatMessage(messages.firstParagraph)}
        </Content>
        <Content component={ContentVariants.p}>
          {intl.formatMessage(messages.secondParagraph)}{' '}
          <a
            href="https://www.redhat.com/en/technologies/linux-platforms/enterprise-linux/centos-migration"
            target="_blank"
            rel="noreferrer"
          >
            {intl.formatMessage(messages.learnMore)}
          </a>
        </Content>
      </Content>
    </Alert>
  );
};

export { ConversionAlert };
