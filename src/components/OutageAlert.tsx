import React from 'react';

import { Alert } from '@patternfly/react-core';
import { useFeatureVariant } from '../Utilities/useFeatureFlag';
import { useIntl } from 'react-intl';

export const OutageAlert = () => {
  const intl = useIntl();
  const {
    isEnabled,
    body: body = '',
    variant: variant = 'danger',
    title: title = intl.formatMessage({
      id: 'inventory.outage.title',
      defaultMessage:
        'The Inventory service is currently unavailable. Please check back later.',
    }),
  } = useFeatureVariant('hbi.outage-banner');

  if (!isEnabled) {
    return null;
  }

  return (
    <Alert title={title} variant={variant}>
      {body}
    </Alert>
  );
};
