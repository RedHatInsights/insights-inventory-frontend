import { defineMessages } from 'react-intl';

export const savedViewMessages = defineMessages({
  view: {
    id: 'inventory.saved-views.toolbar.view',
    defaultMessage: 'View',
  },
  selectHint: {
    id: 'inventory.saved-views.toolbar.select-hint',
    defaultMessage: 'Select a Systems View',
  },
  manageActions: {
    id: 'inventory.saved-views.toolbar.manage-actions',
    defaultMessage: 'Manage view actions',
  },
  manage: {
    id: 'inventory.saved-views.toolbar.manage',
    defaultMessage: 'Manage view',
  },
  saveAs: {
    id: 'inventory.saved-views.action.save-as',
    defaultMessage: 'Save as',
  },
  save: {
    id: 'inventory.saved-views.action.save',
    defaultMessage: 'Save',
  },
  setDefault: {
    id: 'inventory.saved-views.action.set-default',
    defaultMessage: 'Set as default',
  },
  alreadyDefault: {
    id: 'inventory.saved-views.toolbar.already-default',
    defaultMessage: 'This is already your default view.',
  },
  rename: {
    id: 'inventory.saved-views.action.rename',
    defaultMessage: 'Rename',
  },
  delete: {
    id: 'inventory.saved-views.action.delete',
    defaultMessage: 'Delete',
  },
  cancel: {
    id: 'inventory.saved-views.action.cancel',
    defaultMessage: 'Cancel',
  },
  defaultBadge: {
    id: 'inventory.saved-views.selector.default-badge',
    defaultMessage: 'Default',
  },
  systemBadge: {
    id: 'inventory.saved-views.selector.system-badge',
    defaultMessage: 'System',
  },
  allSystems: {
    id: 'inventory.saved-views.selector.all-systems',
    defaultMessage: 'All systems',
  },
  search: {
    id: 'inventory.saved-views.selector.search',
    defaultMessage: 'Search views...',
  },
  noMatches: {
    id: 'inventory.saved-views.selector.no-matches',
    defaultMessage: 'No matching views',
  },
  showMore: {
    id: 'inventory.saved-views.selector.show-more',
    defaultMessage: 'Show more',
  },
  loadingMore: {
    id: 'inventory.saved-views.selector.loading-more',
    defaultMessage: 'Loading more views',
  },
  viewName: {
    id: 'inventory.saved-views.dialog.view-name',
    defaultMessage: 'View name',
  },
  deleteTitle: {
    id: 'inventory.saved-views.delete.title',
    defaultMessage: 'Delete view',
  },
  deleteBody: {
    id: 'inventory.saved-views.delete.body',
    defaultMessage: '“{viewName}” will be permanently deleted.',
  },
  renameTitle: {
    id: 'inventory.saved-views.rename.title',
    defaultMessage: 'Rename view',
  },
  renameBody: {
    id: 'inventory.saved-views.rename.body',
    defaultMessage: 'Enter a new name for this view.',
  },
  saveAsBody: {
    id: 'inventory.saved-views.save-as.body',
    defaultMessage:
      'Create a new saved view with your current table configuration.',
  },
  createSuccess: {
    id: 'inventory.saved-views.notification.create-success',
    defaultMessage: 'View "{viewName}" created successfully',
  },
  createError: {
    id: 'inventory.saved-views.notification.create-error',
    defaultMessage: 'Failed to create view',
  },
  deleteSuccess: {
    id: 'inventory.saved-views.notification.delete-success',
    defaultMessage: 'View deleted successfully',
  },
  deleteError: {
    id: 'inventory.saved-views.notification.delete-error',
    defaultMessage: 'Failed to delete view',
  },
  setDefaultSuccess: {
    id: 'inventory.saved-views.notification.default-success',
    defaultMessage: '"{viewName}" is now your default view',
  },
  setDefaultError: {
    id: 'inventory.saved-views.notification.default-error',
    defaultMessage: 'Failed to set default view',
  },
  updateSuccess: {
    id: 'inventory.saved-views.notification.update-success',
    defaultMessage: 'View "{viewName}" updated successfully',
  },
  updateError: {
    id: 'inventory.saved-views.notification.update-error',
    defaultMessage: 'Failed to update view',
  },
  unexpectedError: {
    id: 'inventory.saved-views.notification.unexpected-error',
    defaultMessage: 'An unexpected error occurred.',
  },
});

export const viewNameValidationMessages = defineMessages({
  INVALID_CHARACTERS: {
    id: 'inventory.saved-views.validation.invalid-characters',
    defaultMessage:
      'View name must contain only letters, numbers, spaces, hyphens, underscores, periods, and apostrophes.',
  },
  NO_ALPHANUMERIC: {
    id: 'inventory.saved-views.validation.no-alphanumeric',
    defaultMessage: 'View name must contain at least one letter or number.',
  },
  TOO_LONG: {
    id: 'inventory.saved-views.validation.too-long',
    defaultMessage: 'View name must be {maxLength, number} characters or less.',
  },
  DUPLICATE: {
    id: 'inventory.saved-views.validation.duplicate',
    defaultMessage: 'A view with this name already exists.',
  },
});
