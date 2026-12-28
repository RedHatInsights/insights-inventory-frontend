import { useIntl } from 'react-intl';
import { sharedMessages } from '../../../i18n/sharedMessages';
import { Label, Popover, Content } from '@patternfly/react-core';
import React from 'react';

const ConversionPopover = () => {
  const intl = useIntl();
  return (
    <Popover
      hasAutoWidth
      aria-label={intl.formatMessage(sharedMessages.centosPopover)}
      headerContent={intl.formatMessage(sharedMessages.centosTitle)}
      bodyContent={
        <Content>
          <Content
            component="p"
            style={{ maxWidth: '380px', fontSize: '14px' }}
          >
            {intl.formatMessage(sharedMessages.centosEol)}
          </Content>
          <Content
            component="p"
            style={{ maxWidth: '380px', fontSize: '14px' }}
          >
            {intl.formatMessage(sharedMessages.centosMigration)}
          </Content>
          <Content component="p" style={{ fontSize: '14px' }}>
            <a
              href="https://www.redhat.com/en/technologies/linux-platforms/enterprise-linux/centos-migration"
              target="_blank"
              rel="noreferrer"
            >
              {intl.formatMessage(sharedMessages.centosLearnMore)}
            </a>
          </Content>
        </Content>
      }
    >
      <Label
        isCompact
        color="teal"
        style={{ cursor: 'pointer', marginLeft: '8px' }}
      >
        {intl.formatMessage(sharedMessages.centosConvert)}
      </Label>
    </Popover>
  );
};

export { ConversionPopover };
