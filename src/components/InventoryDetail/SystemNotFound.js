import React from 'react';
import { defineMessages, useIntl } from 'react-intl';
import PropTypes from 'prop-types';
import {
  Button,
  EmptyState,
  EmptyStateBody,
  EmptyStateVariant,
  EmptyStateFooter,
} from '@patternfly/react-core';
import { CubesIcon } from '@patternfly/react-icons';
import { redirectToInventoryList } from './helpers';
import useInsightsNavigate from '@redhat-cloud-services/frontend-components-utilities/useInsightsNavigate/useInsightsNavigate';

const messages = defineMessages({
  title: {
    id: 'inventory.system-details.not-found.title',
    defaultMessage: 'System not found',
  },
  description: {
    id: 'inventory.system-details.not-found.description',
    defaultMessage: 'System with ID {inventoryId} does not exist',
  },
  back: {
    id: 'inventory.system-details.not-found.back',
    defaultMessage: 'Back to previous page',
  },
});

/**
 * Empty state when system was not found in inventory.
 *  @param   {object}          props                   - inventoryId and onBackToListClick.
 *  @param   {string}          props.inventoryId       inventory id
 *  @param   {Function}        props.onBackToListClick on back to list click function
 *  @returns {React.ReactNode}                         the system not found component
 */
const SystemNotFound = ({ inventoryId, onBackToListClick }) => {
  const intl = useIntl();
  const navigate = useInsightsNavigate();
  return (
    <EmptyState
      headingLevel="h5"
      icon={CubesIcon}
      titleText={intl.formatMessage(messages.title)}
      variant={EmptyStateVariant.full}
    >
      <EmptyStateBody>
        {intl.formatMessage(messages.description, { inventoryId })}
      </EmptyStateBody>
      <EmptyStateFooter>
        <Button
          variant="primary"
          onClick={() =>
            redirectToInventoryList(inventoryId, onBackToListClick, navigate)
          }
        >
          {intl.formatMessage(messages.back)}
        </Button>
      </EmptyStateFooter>
    </EmptyState>
  );
};

SystemNotFound.propTypes = {
  inventoryId: PropTypes.string,
  onBackToListClick: PropTypes.func,
};

export default SystemNotFound;
