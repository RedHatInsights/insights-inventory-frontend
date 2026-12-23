import { defineMessages } from 'react-intl';

export const generalInfoMessages = defineMessages({
  none: {
    id: 'inventory.system-details.value.none',
    defaultMessage: 'None',
  },
  notAvailable: {
    id: 'inventory.system-details.value.not-available',
    defaultMessage: 'Not available',
  },
  notApplicable: {
    id: 'inventory.system-details.value.not-applicable',
    defaultMessage: 'N/A',
  },
  active: {
    id: 'inventory.system-details.status.active',
    defaultMessage: 'Active',
  },
  stale: {
    id: 'inventory.system-details.status.stale',
    defaultMessage: 'Stale',
  },
  itemsPerPage: {
    id: 'inventory.system-details.table.items-per-page',
    defaultMessage: 'Items per page',
  },
  resetFilters: {
    id: 'inventory.system-details.table.reset-filters',
    defaultMessage: 'Reset filters',
  },
  tableAriaLabel: {
    id: 'inventory.system-details.table.aria-label',
    defaultMessage: 'General information dialog table',
  },
});
