import { defineMessages } from 'react-intl';

export const stalenessSettingsMessages = defineMessages({
  pageTitle: {
    id: 'inventory.staleness.settings.page-title',
    defaultMessage: 'Staleness and Deletion',
  },
  documentTitle: {
    id: 'inventory.staleness.settings.document-title',
    defaultMessage: 'Staleness and Deletion - System Configuration',
  },
  loadingPermissions: {
    id: 'inventory.staleness.settings.loading-permissions',
    defaultMessage: 'Loading permissions',
  },
  loadingSettings: {
    id: 'inventory.staleness.settings.loading',
    defaultMessage: 'Loading staleness and deletion settings',
  },
  cardTitle: {
    id: 'inventory.staleness.settings.card-title',
    defaultMessage: 'Organization level system staleness and deletion',
  },
  cardHelp: {
    id: 'inventory.staleness.settings.card-help',
    defaultMessage:
      "Keep or customize your organization's default settings using the options below.",
  },
  systemConfiguration: {
    id: 'inventory.staleness.settings.system-configuration',
    defaultMessage: 'System configuration',
  },
  edit: {
    id: 'inventory.staleness.settings.action.edit',
    defaultMessage: 'Edit',
  },
  save: {
    id: 'inventory.staleness.settings.action.save',
    defaultMessage: 'Save',
  },
  cancel: {
    id: 'inventory.staleness.settings.action.cancel',
    defaultMessage: 'Cancel',
  },
  update: {
    id: 'inventory.staleness.settings.action.update',
    defaultMessage: 'Update',
  },
  reset: {
    id: 'inventory.staleness.settings.action.reset',
    defaultMessage: 'Reset to default setting',
  },
  confirmTitle: {
    id: 'inventory.staleness.settings.confirm.title',
    defaultMessage: 'Update organization level setting',
  },
  confirmBody: {
    id: 'inventory.staleness.settings.confirm.body',
    defaultMessage:
      'Changing the organization level setting for system staleness and deletion may impact your systems. Some systems may be deleted as a result.',
  },
  saved: {
    id: 'inventory.staleness.settings.notification.saved',
    defaultMessage: 'Organization level settings saved',
  },
  saveError: {
    id: 'inventory.staleness.settings.notification.error',
    defaultMessage: 'Error saving organization level settings',
  },
  rbacEditDisabled: {
    id: 'inventory.staleness.settings.permissions.rbac-edit-disabled',
    defaultMessage:
      'You do not have the Staleness and deletion admin role and/or Inventory Hosts Administrator role required to perform this action. Contact your org admin for access.',
  },
  kesselEditDisabled: {
    id: 'inventory.staleness.settings.permissions.kessel-edit-disabled',
    defaultMessage:
      'You can view these settings, but editing requires staleness update and inventory host update permissions on the Root workspace.',
  },
  noAccessTitle: {
    id: 'inventory.staleness.settings.permissions.no-access-title',
    defaultMessage: 'Access permissions needed',
  },
  noAccessBody: {
    id: 'inventory.staleness.settings.permissions.no-access-body',
    defaultMessage:
      'You do not have the necessary Staleness and Deletion viewer role required to view this page.',
  },
  accessHelp: {
    id: 'inventory.staleness.settings.permissions.learn-more',
    defaultMessage: 'Learn more about managing user access',
  },
  resetPopoverLabel: {
    id: 'inventory.staleness.settings.reset-popover.aria-label',
    defaultMessage: 'Organization level popover',
  },
  resetPopoverTitle: {
    id: 'inventory.staleness.settings.reset-popover.title',
    defaultMessage: 'Default settings',
  },
  resetPopoverHelp: {
    id: 'inventory.staleness.settings.reset-popover.help',
    defaultMessage: 'Reset to system default',
  },
  defaultStale: {
    id: 'inventory.staleness.popover.default-stale',
    defaultMessage:
      '- Systems are marked as stale after 1 day since last check-in.',
  },
  defaultStaleWarning: {
    id: 'inventory.staleness.popover.default-stale-warning',
    defaultMessage:
      '- Systems are marked as stale warning after 7 days since last check-in.',
  },
  defaultDeletion: {
    id: 'inventory.staleness.popover.default-deletion',
    defaultMessage: '- Systems are deleted after 30 days since last check-in.',
  },
  staleTitle: {
    id: 'inventory.staleness.settings.fields.stale',
    defaultMessage: 'System staleness',
  },
  warningTitle: {
    id: 'inventory.staleness.settings.fields.stale-warning',
    defaultMessage: 'System stale warning',
  },
  deletionTitle: {
    id: 'inventory.staleness.settings.fields.deletion',
    defaultMessage: 'System deletion',
  },
  fieldHelp: {
    id: 'inventory.staleness.settings.fields.help',
    defaultMessage: '{title} help',
  },
  fieldPopover: {
    id: 'inventory.staleness.settings.fields.popover',
    defaultMessage: '{title} popover',
  },
  days: {
    id: 'inventory.staleness.settings.duration.days',
    defaultMessage: '{count, plural, one {# day} other {# days}}',
  },
  years: {
    id: 'inventory.staleness.settings.duration.years',
    defaultMessage: '{count, plural, one {# year} other {# years}}',
  },
  maxDays: {
    id: 'inventory.staleness.settings.duration.max-days',
    defaultMessage: 'Maximum: {count, plural, one {# day} other {# days}}',
  },
  maxYears: {
    id: 'inventory.staleness.settings.duration.max-years',
    defaultMessage: 'Maximum: {count, plural, one {# year} other {# years}}',
  },
  staleBeforeWarning: {
    id: 'inventory.staleness.settings.validation.stale-before-warning',
    defaultMessage: 'Error: Staleness must be before stale warning',
  },
  staleBeforeDeletion: {
    id: 'inventory.staleness.settings.validation.stale-before-deletion',
    defaultMessage: 'Error: Staleness must be before deletion',
  },
  warningBeforeDeletion: {
    id: 'inventory.staleness.settings.validation.warning-before-deletion',
    defaultMessage: 'Error: Stale warning must be before deletion',
  },
  warningAfterStale: {
    id: 'inventory.staleness.settings.validation.warning-after-stale',
    defaultMessage: 'Error: Stale warning must be after staleness',
  },
  deletionAfterStale: {
    id: 'inventory.staleness.settings.validation.deletion-after-stale',
    defaultMessage: 'Error: Deletion must be after staleness',
  },
  deletionAfterWarning: {
    id: 'inventory.staleness.settings.validation.deletion-after-warning',
    defaultMessage: 'Error: Deletion must be after stale warning',
  },
});
