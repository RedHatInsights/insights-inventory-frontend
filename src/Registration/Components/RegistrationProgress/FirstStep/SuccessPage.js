import { useIntl } from 'react-intl';
import { registrationMessages as messages } from '../../../messages';
import React from 'react';
import {
  Bullseye,
  Button,
  EmptyState,
  EmptyStateBody,
  Spinner,
  EmptyStateActions,
  EmptyStateFooter,
} from '@patternfly/react-core';
import { CheckCircleIcon } from '@patternfly/react-icons';
import PropTypes from 'prop-types';

const SuccessPage = ({
  handleFetchKeys,
  isLoading,
  name,
  onClose,
  setKeyName,
}) => {
  const intl = useIntl();
  const handleOnClose = async () => {
    await handleFetchKeys();
    setKeyName(name);
    onClose();
  };

  const content = isLoading ? (
    <Spinner aria-label={intl.formatMessage(messages.loading)} />
  ) : (
    <EmptyState
      headingLevel="h4"
      icon={CheckCircleIcon}
      titleText={intl.formatMessage(messages.created)}
    >
      <EmptyStateBody>
        {intl.formatMessage(messages.createdBody, {
          name,
          strong: (chunks) => <b>{chunks}</b>,
        })}
      </EmptyStateBody>
      <EmptyStateFooter>
        <EmptyStateActions>
          <Button variant="link" onClick={() => handleOnClose()}>
            {intl.formatMessage(messages.close)}
          </Button>
        </EmptyStateActions>
      </EmptyStateFooter>
    </EmptyState>
  );

  return <Bullseye>{content}</Bullseye>;
};

SuccessPage.propTypes = {
  handleFetchKeys: PropTypes.func.isRequired,
  isLoading: PropTypes.bool.isRequired,
  name: PropTypes.string.isRequired,
  onClose: PropTypes.func.isRequired,
  setKeyName: PropTypes.func,
};

export default SuccessPage;
