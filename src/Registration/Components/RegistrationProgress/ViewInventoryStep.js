import { useIntl } from 'react-intl';
import { registrationMessages as messages } from '../../messages';
import React from 'react';
import { Content } from '@patternfly/react-core';
import InsightsLink from '@redhat-cloud-services/frontend-components/InsightsLink';

const ViewInventoryStep = () => {
  const intl = useIntl();
  return (
    <React.Fragment>
      <Content>
        <Content component="ul" isPlainList>
          <Content component="li">
            <span>
              {intl.formatMessage(messages.inventoryLink, {
                link: (chunks) => (
                  <InsightsLink to="/" app="inventory">
                    {chunks}
                  </InsightsLink>
                ),
              })}
            </span>
            <br />
            <span>{intl.formatMessage(messages.inventoryWait)}</span>
          </Content>
        </Content>
      </Content>
    </React.Fragment>
  );
};

export default ViewInventoryStep;
