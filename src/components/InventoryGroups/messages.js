import { defineMessages } from 'react-intl';

export const workspaceMessages = defineMessages({
  aboutAriaLabel: {
    id: 'inventory.workspaces.popover.aria-label',
    defaultMessage: 'Workspaces information popover',
  },
  aboutBodyAccess: {
    id: 'inventory.workspaces.popover.body-access',
    defaultMessage:
      'You can also manage user access to specific workspaces to enhance security within your organization.',
  },
  aboutBodyIntro: {
    id: 'inventory.workspaces.popover.body-intro',
    defaultMessage:
      'Workspaces allow you to select specific systems and group them together to better organize your inventory.',
  },
  aboutHeading: {
    id: 'inventory.workspaces.popover.heading',
    defaultMessage: 'About workspaces',
  },
  aboutLink: {
    id: 'inventory.workspaces.popover.learn-more',
    defaultMessage: 'Learn more about managing workspaces and user access',
  },
  aboutOpenAriaLabel: {
    id: 'inventory.workspaces.popover.open-aria-label',
    defaultMessage: 'Open workspaces information',
  },
  bulkSelectAll: {
    id: 'inventory.workspaces.selection.select-all',
    defaultMessage:
      'Select all ({count, plural, one {# item} other {# items}})',
  },
  bulkSelectNone: {
    id: 'inventory.workspaces.selection.select-none',
    defaultMessage: 'Select none',
  },
  bulkSelectPage: {
    id: 'inventory.workspaces.selection.select-page',
    defaultMessage:
      'Select page ({count, plural, one {# item} other {# items}})',
  },
  bulkDeselectAll: {
    id: 'inventory.workspaces.selection.deselect-all',
    defaultMessage:
      'Deselect all ({count, plural, one {# item} other {# items}})',
  },
  bulkDeselectPage: {
    id: 'inventory.workspaces.selection.deselect-page',
    defaultMessage:
      'Deselect page ({count, plural, one {# item} other {# items}})',
  },
  cancel: {
    id: 'inventory.workspaces.modal.cancel',
    defaultMessage: 'Cancel',
  },
  createButton: {
    id: 'inventory.workspaces.action.create',
    defaultMessage: 'Create workspace',
  },
  createOr: {
    id: 'inventory.workspaces.create.or',
    defaultMessage: 'Or',
  },
  createDescription: {
    id: 'inventory.workspaces.create.success-description',
    defaultMessage: '{name} has been created successfully',
  },
  createErrorDescription: {
    id: 'inventory.workspaces.create.error-description',
    defaultMessage: 'Failed to create workspace',
  },
  createHeading: {
    id: 'inventory.workspaces.create.heading',
    defaultMessage: 'Create workspace',
  },
  createSubmit: {
    id: 'inventory.workspaces.create.submit',
    defaultMessage: 'Create',
  },
  deleteAction: {
    id: 'inventory.workspaces.action.delete',
    defaultMessage: 'Delete workspace',
  },
  deleteActions: {
    id: 'inventory.workspaces.action.delete-plural',
    defaultMessage: 'Delete workspaces',
  },
  deleteClose: {
    id: 'inventory.workspaces.delete.close',
    defaultMessage: 'Close',
  },
  deleteConfirmMany: {
    id: 'inventory.workspaces.delete.confirm-many',
    defaultMessage: 'Delete workspaces?',
  },
  deleteConfirmOne: {
    id: 'inventory.workspaces.delete.confirm-one',
    defaultMessage: 'Delete workspace?',
  },
  deleteErrorMany: {
    id: 'inventory.workspaces.delete.error-many',
    defaultMessage: 'Failed to delete {count} workspaces',
  },
  deleteErrorOne: {
    id: 'inventory.workspaces.delete.error-one',
    defaultMessage: 'Failed to delete workspace {name}',
  },
  deleteManyDescription: {
    id: 'inventory.workspaces.delete.description-many',
    defaultMessage: '{count} workspaces will be deleted.',
  },
  deleteManySuccess: {
    id: 'inventory.workspaces.delete.success-many',
    defaultMessage: '{count} workspaces deleted',
  },
  deleteOneDescription: {
    id: 'inventory.workspaces.delete.description-one',
    defaultMessage: '{name} will be deleted.',
  },
  deleteOneSuccess: {
    id: 'inventory.workspaces.delete.success-one',
    defaultMessage: '{name} has been removed successfully',
  },
  deleteSubmit: {
    id: 'inventory.workspaces.delete.submit',
    defaultMessage: 'Delete',
  },
  deleteBlockedMany: {
    id: 'inventory.workspaces.delete.blocked-many',
    defaultMessage:
      'Workspaces containing systems cannot be deleted. To delete workspaces, first remove all of the systems from them.',
  },
  deleteBlockedOne: {
    id: 'inventory.workspaces.delete.blocked-one',
    defaultMessage:
      'Workspaces containing systems cannot be deleted. To delete {name}, first remove all of the systems from it.',
  },
  deleteBlockedHeadingMany: {
    id: 'inventory.workspaces.delete.blocked-heading-many',
    defaultMessage: 'Cannot delete workspaces',
  },
  deleteBlockedHeadingOne: {
    id: 'inventory.workspaces.delete.blocked-heading-one',
    defaultMessage: 'Cannot delete workspace',
  },
  deleteSpinnerAriaLabel: {
    id: 'inventory.workspaces.delete.spinner-aria-label',
    defaultMessage: 'Loading the delete workspace dialog',
  },
  deleteSpinnerValueText: {
    id: 'inventory.workspaces.delete.spinner-value-text',
    defaultMessage: 'Loading...',
  },
  documentTitle: {
    id: 'inventory.workspaces.document-title',
    defaultMessage: 'Workspaces - Inventory',
  },
  error: {
    id: 'inventory.workspaces.toast.error',
    defaultMessage: 'Error',
  },
  genericErrorDescription: {
    id: 'inventory.workspaces.toast.generic-error-description',
    defaultMessage: 'An error occurred making the request',
  },
  genericSuccessDescription: {
    id: 'inventory.workspaces.toast.generic-success-description',
    defaultMessage: 'The request has been made successfully',
  },
  filterByName: {
    id: 'inventory.workspaces.filter.name.placeholder',
    defaultMessage: 'Filter by name',
  },
  getStarted: {
    id: 'inventory.workspaces.get-started.heading',
    defaultMessage: 'Help get started with new features',
  },
  invalidName: {
    id: 'inventory.workspaces.name.invalid',
    defaultMessage:
      'Valid characters include letters, numbers, spaces, hyphens ( - ), and underscores ( _ ).',
  },
  lastModified: {
    id: 'inventory.workspaces.table.last-modified',
    defaultMessage: 'Last modified',
  },
  name: {
    id: 'inventory.workspaces.name.label',
    defaultMessage: 'Name',
  },
  pageTitle: {
    id: 'inventory.workspaces.page-title',
    defaultMessage: 'Workspaces',
  },
  paginationAriaLabel: {
    id: 'inventory.workspaces.pagination.aria-label',
    defaultMessage: 'Pagination',
  },
  paginationCurrentPageAriaLabel: {
    id: 'inventory.workspaces.pagination.current-page-aria-label',
    defaultMessage: 'Current page',
  },
  paginationFirstPageAriaLabel: {
    id: 'inventory.workspaces.pagination.first-page-aria-label',
    defaultMessage: 'Go to first page',
  },
  paginationItemsPerPage: {
    id: 'inventory.table.pagination.items-per-page',
    defaultMessage: 'Items per page',
  },
  paginationNextPageAriaLabel: {
    id: 'inventory.workspaces.pagination.next-page-aria-label',
    defaultMessage: 'Go to next page',
  },
  paginationOf: {
    id: 'inventory.table.pagination.of',
    defaultMessage: 'of',
  },
  paginationPerPageSuffix: {
    id: 'inventory.table.pagination.per-page-suffix',
    defaultMessage: 'per page',
  },
  paginationPreviousPageAriaLabel: {
    id: 'inventory.workspaces.pagination.previous-page-aria-label',
    defaultMessage: 'Go to previous page',
  },
  paginationLastPageAriaLabel: {
    id: 'inventory.workspaces.pagination.last-page-aria-label',
    defaultMessage: 'Go to last page',
  },
  nameFieldLabel: {
    id: 'inventory.workspaces.name.field-label',
    defaultMessage: 'Workspace name',
  },
  nameAlreadyExists: {
    id: 'inventory.workspaces.name.already-exists',
    defaultMessage: 'Workspace name already exists',
  },
  nameHelper: {
    id: 'inventory.workspaces.name.helper-text',
    defaultMessage:
      'Can only contain letters, numbers, spaces, hyphens ( - ), and underscores ( _ ).',
  },
  noAccessTooltip: {
    id: 'inventory.workspaces.empty.no-access-tooltip',
    defaultMessage:
      'You do not have the necessary permissions to modify workspaces. Contact your organization administrator.',
  },
  noWorkspacesBody: {
    id: 'inventory.workspaces.empty.body',
    defaultMessage:
      'Manage device operations efficiently by creating workspaces',
  },
  noWorkspacesHeading: {
    id: 'inventory.workspaces.empty.heading',
    defaultMessage: 'No workspaces',
  },
  notAvailable: {
    id: 'inventory.workspaces.table.not-available',
    defaultMessage: 'N/A',
  },
  renameAction: {
    id: 'inventory.workspaces.action.rename',
    defaultMessage: 'Rename workspace',
  },
  renameErrorDescription: {
    id: 'inventory.workspaces.rename.error-description',
    defaultMessage: 'Failed to rename workspace',
  },
  renameHeading: {
    id: 'inventory.workspaces.rename.heading',
    defaultMessage: 'Rename workspace',
  },
  renameSubmit: {
    id: 'inventory.workspaces.rename.submit',
    defaultMessage: 'Save',
  },
  renameSuccessDescription: {
    id: 'inventory.workspaces.rename.success-description',
    defaultMessage: '{name} has been renamed to {newName} successfully',
  },
  resetFilters: {
    id: 'inventory.workspaces.filter.reset',
    defaultMessage: 'Reset filters',
  },
  success: {
    id: 'inventory.workspaces.toast.success',
    defaultMessage: 'Success',
  },
  tableAriaLabel: {
    id: 'inventory.workspaces.table.aria-label',
    defaultMessage: 'Workspaces table',
  },
  totalSystems: {
    id: 'inventory.workspaces.table.total-systems',
    defaultMessage: 'Total systems',
  },
  detailDocumentTitle: {
    id: 'inventory.workspaces.detail.document-title',
    defaultMessage: '{workspaceName} - Workspaces',
  },
  detailAccessDeniedTitle: {
    id: 'inventory.workspaces.detail.access-denied.title',
    defaultMessage: 'You do not have access to this workspace',
  },
  detailAccessDeniedDescription: {
    id: 'inventory.workspaces.detail.access-denied.description',
    defaultMessage:
      'You do not have permission to view this workspace in inventory.',
  },
  detailLoadingPermissions: {
    id: 'inventory.workspaces.detail.loading-permissions',
    defaultMessage: 'Loading workspace permissions',
  },
  detailTabsAriaLabel: {
    id: 'inventory.workspaces.detail.tabs.aria-label',
    defaultMessage: 'Group tabs',
  },
  detailSystemsTab: {
    id: 'inventory.workspaces.detail.tabs.systems',
    defaultMessage: 'Systems',
  },
  detailSystemsTabAriaLabel: {
    id: 'inventory.workspaces.detail.tabs.systems.aria-label',
    defaultMessage: 'Group systems tab',
  },
  detailInfoTab: {
    id: 'inventory.workspaces.detail.tabs.info',
    defaultMessage: 'Workspace info',
  },
  detailInfoTabAriaLabel: {
    id: 'inventory.workspaces.detail.tabs.info.aria-label',
    defaultMessage: 'Workspace info tab',
  },
  detailLoading: {
    id: 'inventory.workspaces.detail.loading',
    defaultMessage: 'Loading workspace details',
  },
  detailActions: {
    id: 'inventory.workspaces.detail.actions',
    defaultMessage: 'Actions',
  },
  detailNoSystemsTitle: {
    id: 'inventory.workspaces.detail.empty.no-systems.title',
    defaultMessage: 'No systems added',
  },
  detailNoSystemsBody: {
    id: 'inventory.workspaces.detail.empty.no-systems.body',
    defaultMessage:
      'To manage systems more effectively, add systems to the workspace.',
  },
  detailSystemsAccessTitle: {
    id: 'inventory.workspaces.detail.empty.systems-access.title',
    defaultMessage: 'Access needed for systems in this workspace',
  },
  detailSystemsAccessDescription: {
    id: 'inventory.workspaces.detail.empty.systems-access.description',
    defaultMessage:
      'You do not have the necessary inventory host permissions to see the systems in this workspace. Contact your organization administrator for access.',
  },
  detailWorkspaceAccessTitle: {
    id: 'inventory.workspaces.detail.empty.workspace-access.title',
    defaultMessage: 'Workspace access permissions needed',
  },
  detailWorkspaceAccessSingle: {
    id: 'inventory.workspaces.detail.empty.workspace-access.single',
    defaultMessage:
      'You do not have the necessary workspace permissions to see this workspace. Contact your organization administrator for access.',
  },
  detailWorkspaceAccessMultiple: {
    id: 'inventory.workspaces.detail.empty.workspace-access.multiple',
    defaultMessage:
      'You do not have the necessary workspace permissions to see workspaces. Contact your organization administrator for access.',
  },
  detailUserAccessTitle: {
    id: 'inventory.workspaces.detail.user-access.title',
    defaultMessage: 'User access configuration',
  },
  detailManageAccess: {
    id: 'inventory.workspaces.detail.user-access.manage',
    defaultMessage: 'Manage access',
  },
  detailManageAccessTooltip: {
    id: 'inventory.workspaces.detail.user-access.manage-tooltip',
    defaultMessage:
      'You must be an organization administrator to modify User Access configuration.',
  },
  detailUserAccessBody: {
    id: 'inventory.workspaces.detail.user-access.body',
    defaultMessage:
      'Manage your workspace user access configuration under {link}.',
  },
  detailUserAccessLink: {
    id: 'inventory.workspaces.detail.user-access.link',
    defaultMessage: 'Identity & Access Management > User Access',
  },
  detailModifyTooltip: {
    id: 'inventory.workspaces.detail.permissions.modify-tooltip',
    defaultMessage:
      'You do not have the necessary permissions to modify this workspace. Contact your organization administrator.',
  },
  detailPermissionsLoadingTooltip: {
    id: 'inventory.workspaces.detail.permissions.loading-tooltip',
    defaultMessage:
      'Checking your workspace permissions. Try again in a moment.',
  },
  detailKesselEditTooltip: {
    id: 'inventory.workspaces.detail.permissions.kessel-edit-tooltip',
    defaultMessage:
      'You do not have permission to edit this workspace. Contact your organization administrator.',
  },
  addToWorkspaceHeading: {
    id: 'inventory.workspaces.add-selected.heading',
    defaultMessage: 'Add to workspace',
  },
  addToWorkspaceSubmit: {
    id: 'inventory.workspaces.add-selected.submit',
    defaultMessage: 'Add',
  },
  addDescriptionOne: {
    id: 'inventory.workspaces.add-selected.description.one',
    defaultMessage:
      'Select a workspace to add {systemName} to, or create a new one.',
  },
  addDescriptionMany: {
    id: 'inventory.workspaces.add-selected.description.many',
    defaultMessage:
      'Select a workspace to add {count} systems to, or create a new one.',
  },
  selectWorkspace: {
    id: 'inventory.workspaces.add-selected.select-label',
    defaultMessage: 'Select workspace',
  },
  workspaceSelectorPlaceholder: {
    id: 'inventory.workspaces.add-selected.select-placeholder',
    defaultMessage: 'Type or click to select a workspace',
  },
  workspaceSelectorLoading: {
    id: 'inventory.workspaces.add-selected.select-loading',
    defaultMessage: 'Loading workspaces...',
  },
  addHostsSuccess: {
    id: 'inventory.workspaces.add-selected.success',
    defaultMessage:
      '{count, plural, one {System has} other {Systems have}} been added to {workspaceName} successfully',
  },
  addHostErrorOne: {
    id: 'inventory.workspaces.add-selected.error.one',
    defaultMessage: 'Failed to add {systemName} to {workspaceName}',
  },
  addHostErrorMany: {
    id: 'inventory.workspaces.add-selected.error.many',
    defaultMessage: 'Failed to add {count} systems to {workspaceName}',
  },
  addSystems: {
    id: 'inventory.workspaces.add-systems.action',
    defaultMessage: 'Add systems',
  },
  addSystemsSuccess: {
    id: 'inventory.workspaces.add-systems.success',
    defaultMessage:
      '{count, plural, one {System} other {Systems}} added to {workspaceName}',
  },
  addSystemsError: {
    id: 'inventory.workspaces.add-systems.error',
    defaultMessage:
      'Failed to add {count, plural, one {system} other {systems}} to {workspaceName}',
  },
  refresh: {
    id: 'inventory.workspaces.action.refresh',
    defaultMessage: 'Refresh',
  },
  removeFromWorkspace: {
    id: 'inventory.workspaces.remove.title',
    defaultMessage: 'Remove from workspace',
  },
  removeSubmit: {
    id: 'inventory.workspaces.remove.submit',
    defaultMessage: 'Remove',
  },
  removeDescriptionOne: {
    id: 'inventory.workspaces.remove.description.one',
    defaultMessage:
      '{systemName} will no longer be part of {workspaceName} and its configuration will be impacted.',
  },
  removeDescriptionMany: {
    id: 'inventory.workspaces.remove.description.many',
    defaultMessage:
      '{count} systems will no longer be part of {workspaceName} and their configuration will be impacted.',
  },
  removeSuccessOne: {
    id: 'inventory.workspaces.remove.success.one',
    defaultMessage: '1 system removed from {workspaceName}',
  },
  removeSuccessMany: {
    id: 'inventory.workspaces.remove.success.many',
    defaultMessage: '{count} systems removed from {workspaceName}',
  },
  removeErrorOne: {
    id: 'inventory.workspaces.remove.error.one',
    defaultMessage: 'Failed to remove 1 system from {workspaceName}',
  },
  removeErrorMany: {
    id: 'inventory.workspaces.remove.error.many',
    defaultMessage: 'Failed to remove {count} systems from {workspaceName}',
  },
  moveTitleOne: {
    id: 'inventory.workspaces.move.title.one',
    defaultMessage: 'Move system',
  },
  moveTitleMany: {
    id: 'inventory.workspaces.move.title.many',
    defaultMessage: 'Move systems',
  },
  moveWarning: {
    id: 'inventory.workspaces.move.warning',
    defaultMessage:
      'Moving a system to a different workspace may change who is able to access it and their permissions. Make sure you review the differences between each workspace’s user groups and roles before you click Move.',
  },
  moveSystemName: {
    id: 'inventory.workspaces.move.system-name',
    defaultMessage: 'System name',
  },
  moveCurrentWorkspace: {
    id: 'inventory.workspaces.move.current-workspace',
    defaultMessage: 'Current workspace',
  },
  moveDestinationWorkspace: {
    id: 'inventory.workspaces.move.destination-workspace',
    defaultMessage: 'Destination workspace',
  },
  moveSelectorInfo: {
    id: 'inventory.workspaces.move.selector-info',
    defaultMessage:
      'Moving systems will update their permissions to match access controls of the destination workspace you select here.',
  },
  moveSelectorInfoAriaLabel: {
    id: 'inventory.workspaces.move.selector-info-aria-label',
    defaultMessage: 'More info for workspace selector',
  },
  moveNoWorkspacePrompt: {
    id: 'inventory.workspaces.move.no-workspace-prompt',
    defaultMessage: 'Don’t see your workspace? {createLink}',
  },
  moveCreateLink: {
    id: 'inventory.workspaces.move.create-link',
    defaultMessage: 'Create one here',
  },
  moveAlertSingleWithWorkspace: {
    id: 'inventory.workspaces.move.alert.single-with-workspace',
    defaultMessage:
      'This action will move {systemName} from {currentWorkspace} to {destinationWorkspace}.',
  },
  moveAlertSingleWithoutWorkspace: {
    id: 'inventory.workspaces.move.alert.single-without-workspace',
    defaultMessage:
      'This action will move {systemName} to {destinationWorkspace}.',
  },
  moveAlertMany: {
    id: 'inventory.workspaces.move.alert.many',
    defaultMessage:
      'This action will move the listed systems from {currentWorkspace} to {destinationWorkspace}.',
  },
  moveMultipleWorkspaces: {
    id: 'inventory.workspaces.move.multiple-workspaces',
    defaultMessage: 'multiple workspaces',
  },
  moveSuccessOne: {
    id: 'inventory.workspaces.move.success.one',
    defaultMessage: '{systemName} has been moved successfully.',
  },
  moveSuccessMany: {
    id: 'inventory.workspaces.move.success.many',
    defaultMessage: 'Multiple systems have been moved successfully.',
  },
  moveViewWorkspace: {
    id: 'inventory.workspaces.move.view-workspace',
    defaultMessage: 'View workspace',
  },
  moveErrorOne: {
    id: 'inventory.workspaces.move.error.one',
    defaultMessage: 'Failed to move {systemName} to {workspaceName}',
  },
  moveErrorMany: {
    id: 'inventory.workspaces.move.error.many',
    defaultMessage: 'Failed to move systems to {workspaceName}',
  },
  moveAction: {
    id: 'inventory.workspaces.move.action',
    defaultMessage: 'Move',
  },
  createQuickstart: {
    id: 'inventory.workspaces.get-started.create',
    defaultMessage: 'Create a workspace',
  },
  accessQuickstart: {
    id: 'inventory.workspaces.get-started.access',
    defaultMessage: 'Configure User Access for your workspaces',
  },
});
