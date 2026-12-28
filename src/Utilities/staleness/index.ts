import { defineMessages } from 'react-intl';

/**
 * Staleness filter values - single source of truth.
 *
 * Lifecycle: Fresh (≤1 day) → Stale (1-7 days) → Stale Warning (7-30 days) → Deleted (>30 days)
 * Customer-configurable from 10min to 2 years.
 */

/** Base staleness values (for API params, default filters) */
export const STALENESS_VALUES = ['fresh', 'stale', 'stale_warning'] as const;

/** Staleness value type */
export type StalenessValue = (typeof STALENESS_VALUES)[number];

/** Catalog descriptors shared by status filters, table cells, and help copy. */
const stalenessMessages = defineMessages({
  freshStatus: {
    id: 'inventory.staleness.status.fresh',
    defaultMessage: 'Fresh',
  },
  freshDescription: {
    id: 'inventory.staleness.description.fresh',
    defaultMessage:
      'The system is active and regularly reported to the inventory application. Most systems are in this state during typical operations.',
  },
  staleStatus: {
    id: 'inventory.staleness.status.stale',
    defaultMessage: 'Stale',
  },
  staleDescription: {
    id: 'inventory.staleness.description.stale',
    defaultMessage:
      'The system has not been reported to the inventory application for some time. This can occur due to inactivity, lack of updates, disconnection, or decommissioning without proper retirement.',
  },
  staleWarningStatus: {
    id: 'inventory.staleness.status.stale-warning',
    defaultMessage: 'Stale warning',
  },
  staleWarningDescription: {
    id: 'inventory.staleness.description.stale-warning',
    defaultMessage:
      'The system has not been reported to the inventory application and is flagged for automatic deletion. Once deleted, the system will no longer appear in inventory and analysis results will no longer be available.',
  },
  deletionDescription: {
    id: 'inventory.staleness.description.deletion',
    defaultMessage:
      'This is the time at which your system will be deleted from your inventory. Once your system is deleted, it will have to be re-registered to be added back to your inventory.',
  },
});

export const STALENESS_MESSAGES = {
  fresh: {
    status: stalenessMessages.freshStatus,
    description: stalenessMessages.freshDescription,
  },
  stale: {
    status: stalenessMessages.staleStatus,
    description: stalenessMessages.staleDescription,
  },
  staleWarning: {
    status: stalenessMessages.staleWarningStatus,
    description: stalenessMessages.staleWarningDescription,
  },
  deletion: {
    description: stalenessMessages.deletionDescription,
  },
} as const;

/** Staleness options with catalog-backed labels for filter dropdowns. */
export const STALENESS_OPTIONS = [
  { label: STALENESS_MESSAGES.fresh.status, value: 'fresh' as StalenessValue },
  { label: STALENESS_MESSAGES.stale.status, value: 'stale' as StalenessValue },
  {
    label: STALENESS_MESSAGES.staleWarning.status,
    value: 'stale_warning' as StalenessValue,
  },
] as const;
