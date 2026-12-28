import { useIntl } from 'react-intl';
import { registrationMessages as messages } from '../../messages';
import { EmptyState, Spinner } from '@patternfly/react-core';

import React from 'react';

const Loading = () => {
  const intl = useIntl();
  return (
    <EmptyState
      headingLevel="h4"
      icon={Spinner}
      titleText={intl.formatMessage(messages.loading)}
    ></EmptyState>
  );
};

export default Loading;
