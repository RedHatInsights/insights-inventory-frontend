import { defineMessages } from 'react-intl';

export const systemMutationMessages = defineMessages({
  genericSystem: {
    id: 'inventory.systems.actions.generic-system',
    defaultMessage: 'system',
  },
  noSystemsSelectedTitle: {
    id: 'inventory.systems.actions.no-systems-selected.title',
    defaultMessage: 'No systems selected',
  },
  requestFailedDescription: {
    id: 'inventory.systems.actions.request-failed.description',
    defaultMessage:
      'There was an error processing the request. Please try again.',
  },
});
