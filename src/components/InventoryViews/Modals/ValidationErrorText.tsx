import React from 'react';
import {
  FormHelperText,
  HelperText,
  HelperTextItem,
} from '@patternfly/react-core';
import { useIntl } from 'react-intl';
import { MAX_VIEW_NAME_LENGTH } from '../constants';
import { viewNameValidationMessages } from '../messages';
import type { ViewNameValidationError } from '../hooks/useViewNameValidation';

interface ValidationErrorTextProps {
  error: ViewNameValidationError | null;
}

export const ValidationErrorText = ({ error }: ValidationErrorTextProps) => {
  const intl = useIntl();

  if (!error) {
    return null;
  }

  return (
    <FormHelperText>
      <HelperText>
        <HelperTextItem variant="error">
          {intl.formatMessage(viewNameValidationMessages[error], {
            maxLength: MAX_VIEW_NAME_LENGTH,
          })}
        </HelperTextItem>
      </HelperText>
    </FormHelperText>
  );
};
