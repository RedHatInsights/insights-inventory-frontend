import { useIntl } from 'react-intl';
import { registrationMessages as messages } from '../../../messages';
import React from 'react';
import PropTypes from 'prop-types';
import {
  ExpandableSection,
  Content,
  ContentVariants,
} from '@patternfly/react-core';

export const ShowSelectedActivationKey = ({ selectedKey }) => {
  const intl = useIntl();
  const [isExpanded, setIsExpanded] = React.useState(false);

  const onToggle = (_event, isExpanded) => {
    setIsExpanded(isExpanded);
  };

  return (
    <ExpandableSection
      toggleText={intl.formatMessage(messages.showSelectedKey)}
      onToggle={onToggle}
      isExpanded={isExpanded}
    >
      <Content className="pf-v6-u-ml-lg">
        <Content component={ContentVariants.dl}>
          <Content component={ContentVariants.dt}>
            {intl.formatMessage(messages.name)}
          </Content>
          <Content component={ContentVariants.dd}>
            {selectedKey.name || intl.formatMessage(messages.notDefined)}
          </Content>
          <Content component={ContentVariants.dt}>
            {intl.formatMessage(messages.description)}
          </Content>
          <Content component={ContentVariants.dd}>
            {selectedKey.description || intl.formatMessage(messages.notDefined)}
          </Content>
          <Content component={ContentVariants.dt}>
            {intl.formatMessage(messages.workload)}
          </Content>
          <Content component={ContentVariants.dd}>
            {selectedKey.releaseVersion ||
              intl.formatMessage(messages.notDefined)}
          </Content>
          <Content component={ContentVariants.dt}>
            {intl.formatMessage(messages.role)}
          </Content>
          <Content component={ContentVariants.dd}>
            {selectedKey.role || intl.formatMessage(messages.notDefined)}
          </Content>
          <Content component={ContentVariants.dt}>
            {intl.formatMessage(messages.sla)}
          </Content>
          <Content component={ContentVariants.dd}>
            {selectedKey.serviceLevel ||
              intl.formatMessage(messages.notDefined)}
          </Content>
          <Content component={ContentVariants.dt}>
            {intl.formatMessage(messages.usage)}
          </Content>
          <Content component={ContentVariants.dd}>
            {selectedKey.usage || intl.formatMessage(messages.notDefined)}
          </Content>
        </Content>
      </Content>
    </ExpandableSection>
  );
};

ShowSelectedActivationKey.propTypes = {
  selectedKey: PropTypes.object,
};
