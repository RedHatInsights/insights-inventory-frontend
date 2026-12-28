import { defineMessages } from 'react-intl';

export const sharedMessages = defineMessages({
  advisorRecommendations: {
    id: 'inventory.shared.advisor-recommendations',
    defaultMessage: 'Recommendations',
  },
  incidents: { id: 'inventory.shared.incidents', defaultMessage: 'Incidents' },
  incidentsHelp: {
    id: 'inventory.shared.incidents-help',
    defaultMessage:
      'Indicates configurations that are currently affecting your system.',
  },
  lastComplianceScan: {
    id: 'inventory.shared.last-compliance-scan',
    defaultMessage: 'Last compliance scan',
  },
  policies: { id: 'inventory.shared.policies', defaultMessage: 'Policies' },
  installableAdvisories: {
    id: 'inventory.shared.installable-advisories',
    defaultMessage: 'Installable advisories',
  },
  installedPackages: {
    id: 'inventory.shared.installed-packages',
    defaultMessage: 'Installed packages',
  },
  template: { id: 'inventory.shared.template', defaultMessage: 'Template' },
  lastMalwareStatus: {
    id: 'inventory.shared.last-malware-status',
    defaultMessage: 'Last malware status',
  },
  totalMalwareMatches: {
    id: 'inventory.shared.total-malware-matches',
    defaultMessage: 'Total malware matches',
  },
  lastMalwareScan: {
    id: 'inventory.shared.last-malware-scan',
    defaultMessage: 'Last malware scan',
  },
  remediationPlans: {
    id: 'inventory.shared.remediation-plans',
    defaultMessage: 'Remediation plans',
  },
  vulnerabilities: {
    id: 'inventory.shared.vulnerabilities',
    defaultMessage: 'Vulnerabilities',
  },
  criticalCves: {
    id: 'inventory.shared.critical-cves',
    defaultMessage: 'Critical CVEs',
  },
  importantCves: {
    id: 'inventory.shared.important-cves',
    defaultMessage: 'Important CVEs',
  },
  securityRulesCves: {
    id: 'inventory.shared.security-rules-cves',
    defaultMessage: 'CVEs with security rules',
  },
  knownExploitCves: {
    id: 'inventory.shared.known-exploit-cves',
    defaultMessage: 'CVEs with known exploits',
  },
  save: { id: 'inventory.shared.save', defaultMessage: 'Save' },
  cancel: { id: 'inventory.shared.cancel', defaultMessage: 'Cancel' },
  remove: { id: 'inventory.shared.remove', defaultMessage: 'Remove' },
  reset: { id: 'inventory.shared.reset', defaultMessage: 'Reset to default' },
  manageColumns: {
    id: 'inventory.shared.manage-columns',
    defaultMessage: 'Manage columns',
  },
  manageColumnsDescription: {
    id: 'inventory.shared.manage-columns-description',
    defaultMessage: 'Selected categories will be displayed in the table.',
  },
  columnSelection: {
    id: 'inventory.shared.column-selection',
    defaultMessage: 'Column selection list',
  },
  selectedColumns: {
    id: 'inventory.shared.selected-columns',
    defaultMessage: 'Selected columns',
  },
  removeColumn: {
    id: 'inventory.shared.remove-column',
    defaultMessage: 'Remove {column}',
  },
  service: { id: 'inventory.shared.service', defaultMessage: 'service' },
  missingServicePermission: {
    id: 'inventory.shared.missing-service-permission',
    defaultMessage:
      'To view this data, contact your Organization Administrator to request {service} read access.',
  },
  bulkToggle: {
    id: 'inventory.shared.bulk-toggle',
    defaultMessage: 'Bulk select toggle',
  },
  bulkSelectPage: {
    id: 'inventory.shared.bulk-select-page',
    defaultMessage: 'Select page',
  },
  bulkSelectAll: {
    id: 'inventory.shared.bulk-select-all',
    defaultMessage: 'Select all',
  },
  bulkSelectPageCount: {
    id: 'inventory.shared.bulk-select-page-count',
    defaultMessage: 'Select page ({count, number})',
  },
  bulkSelectAllCount: {
    id: 'inventory.shared.bulk-select-all-count',
    defaultMessage: 'Select all ({count, number})',
  },
  bulkSelectNone: {
    id: 'inventory.shared.bulk-select-none',
    defaultMessage: 'Select none (0)',
  },
  bulkSelected: {
    id: 'inventory.shared.bulk-selected',
    defaultMessage: '{count, number} selected',
  },
  inventoryAccessRequired: {
    id: 'inventory.shared.inventory-access-required',
    defaultMessage:
      'To view your systems, you must be granted inventory access from your Organization Administrator.',
  },
  osVersion: {
    id: 'inventory.shared.os-version',
    defaultMessage: 'Formatted OS version',
  },
  notAvailable: {
    id: 'inventory.shared.not-available',
    defaultMessage: 'Not available',
  },
  centosPopover: {
    id: 'inventory.shared.centos-popover',
    defaultMessage: 'CentOS conversion alert popover',
  },
  centosTitle: {
    id: 'inventory.shared.centos-title',
    defaultMessage: 'Convert this system to RHEL',
  },
  centosEol: {
    id: 'inventory.shared.centos-eol',
    defaultMessage:
      'As of June 30, 2024, CentOS Linux 7 has reached end of life (EOL).',
  },
  centosMigration: {
    id: 'inventory.shared.centos-migration',
    defaultMessage:
      'Red Hat can help migrate CentOS Linux 7 users to maintain continuity in their environment after the EOL date, whether they’re on premise or in the cloud.',
  },
  centosLearnMore: {
    id: 'inventory.shared.centos-learn-more',
    defaultMessage: 'Learn more about CentOS Migration',
  },
  centosConvert: {
    id: 'inventory.shared.centos-convert',
    defaultMessage: 'Convert system to RHEL',
  },
  imageModeSystem: {
    id: 'inventory.shared.image-mode-system',
    defaultMessage: 'Image-based system',
  },
  packageModeSystem: {
    id: 'inventory.shared.package-mode-system',
    defaultMessage: 'Package-based system',
  },
  cellExplanation: {
    id: 'inventory.shared.cell-explanation',
    defaultMessage: '{label}. {reason}',
  },
  notApplicable: {
    id: 'inventory.shared.not-applicable',
    defaultMessage: 'Not applicable',
  },
  notApplicableAbbreviation: {
    id: 'inventory.shared.not-applicable-abbreviation',
    defaultMessage: 'N/A',
  },
  imageModeIcon: {
    id: 'inventory.shared.image-mode-icon',
    defaultMessage: 'Image mode icon',
  },
  packageModeIcon: {
    id: 'inventory.shared.package-mode-icon',
    defaultMessage: 'Package mode icon',
  },
  startDate: {
    id: 'inventory.shared.start-date',
    defaultMessage: 'Start date',
  },
  endDate: { id: 'inventory.shared.end-date', defaultMessage: 'End date' },
  start: { id: 'inventory.shared.start', defaultMessage: 'Start' },
  end: { id: 'inventory.shared.end', defaultMessage: 'End' },
  dateRangeTo: { id: 'inventory.shared.date-range-to', defaultMessage: 'to' },
  invalidIsoDate: {
    id: 'inventory.shared.invalid-iso-date',
    defaultMessage: 'Invalid date YYYY-MM-DD',
  },
  group: {
    id: 'inventory.filters.workspace.title',
    defaultMessage: 'Workspace',
  },
  workspacePlaceholder: {
    id: 'inventory.filters.workspace.placeholder',
    defaultMessage: 'Filter by workspace',
  },
  lastSeen: {
    id: 'inventory.filters.last-seen.title',
    defaultMessage: 'Last seen',
  },
  operatingSystem: {
    id: 'inventory.filters.operating-system.title',
    defaultMessage: 'Operating system',
  },
  dataCollector: {
    id: 'inventory.filters.data-collector.title',
    defaultMessage: 'Data collector',
  },
  systemType: {
    id: 'inventory.filters.system-type.title',
    defaultMessage: 'System type',
  },
  tags: { id: 'inventory.filters.tags.title', defaultMessage: 'Tags' },
  tagFilterPlaceholder: {
    id: 'inventory.shared.tag-filter-placeholder',
    defaultMessage: 'Filter system by tag',
  },
  name: { id: 'inventory.filters.name.title', defaultMessage: 'Name' },
  nameFilterPlaceholder: {
    id: 'inventory.filters.name.placeholder',
    defaultMessage: 'Filter by name',
  },
  displayName: {
    id: 'inventory.filters.name.chip-title',
    defaultMessage: 'Display name',
  },
  workload: {
    id: 'inventory.filters.workload.title',
    defaultMessage: 'Workload',
  },
  workloadPlaceholder: {
    id: 'inventory.filters.workload.placeholder',
    defaultMessage: 'Filter by workload',
  },
  lastSeenOption1: {
    id: 'inventory.filters.last-seen.options.within-last-24-hours',
    defaultMessage: 'Within the last 24 hours',
  },
  lastSeenOption2: {
    id: 'inventory.filters.last-seen.options.more-than-1-day-ago',
    defaultMessage: 'More than 1 day ago',
  },
  lastSeenOption3: {
    id: 'inventory.filters.last-seen.options.more-than-7-days-ago',
    defaultMessage: 'More than 7 days ago',
  },
  lastSeenOption4: {
    id: 'inventory.filters.last-seen.options.more-than-15-days-ago',
    defaultMessage: 'More than 15 days ago',
  },
  lastSeenOption5: {
    id: 'inventory.filters.last-seen.options.more-than-30-days-ago',
    defaultMessage: 'More than 30 days ago',
  },
  lastSeenOption6: {
    id: 'inventory.filters.last-seen.options.custom',
    defaultMessage: 'Custom',
  },
  dataCollectorOption1: {
    id: 'inventory.filters.data-collector.options.insights-client',
    defaultMessage: 'insights-client',
  },
  dataCollectorOption2: {
    id: 'inventory.filters.data-collector.options.subscription-manager',
    defaultMessage: 'subscription-manager',
  },
  dataCollectorOption3: {
    id: 'inventory.filters.data-collector.options.satellite',
    defaultMessage: 'Satellite',
  },
  dataCollectorOption4: {
    id: 'inventory.filters.data-collector.options.discovery',
    defaultMessage: 'Discovery',
  },
  dataCollectorOption5: {
    id: 'inventory.filters.data-collector.options.insights-client-not-connected',
    defaultMessage: 'insights-client not connected',
  },
  systemTypeOption1: {
    id: 'inventory.filters.system-type.options.package-based',
    defaultMessage: 'Package-based system',
  },
  systemTypeOption2: {
    id: 'inventory.filters.system-type.options.image-based',
    defaultMessage: 'Image-based system',
  },
  workloadOption1: {
    id: 'inventory.filters.workload.options.ansible-automation-platform',
    defaultMessage: 'Ansible Automation Platform',
  },
  workloadOption2: {
    id: 'inventory.filters.workload.options.crowdstrike',
    defaultMessage: 'CrowdStrike',
  },
  workloadOption3: {
    id: 'inventory.filters.workload.options.ibm-db2',
    defaultMessage: 'IBM DB2',
  },
  workloadOption4: {
    id: 'inventory.filters.workload.options.intersystems',
    defaultMessage: 'InterSystems',
  },
  workloadOption5: {
    id: 'inventory.filters.workload.options.microsoft-sql',
    defaultMessage: 'Microsoft SQL',
  },
  workloadOption6: {
    id: 'inventory.filters.workload.options.oracle-db',
    defaultMessage: 'Oracle DB',
  },
  workloadOption7: {
    id: 'inventory.filters.workload.options.rhel-ai',
    defaultMessage: 'RHEL AI',
  },
  workloadOption8: {
    id: 'inventory.filters.workload.options.sap',
    defaultMessage: 'SAP',
  },
  workloadOption9: {
    id: 'inventory.filters.workload.options.satellite',
    defaultMessage: 'Satellite',
  },
  move: { id: 'inventory.shared.host-actions.move', defaultMessage: 'Move' },
  moveSystem: {
    id: 'inventory.shared.host-actions.move-system',
    defaultMessage: 'Move system',
  },
  delete: {
    id: 'inventory.shared.host-actions.delete',
    defaultMessage: 'Delete',
  },
  addToWorkspace: {
    id: 'inventory.shared.host-actions.add-to-workspace',
    defaultMessage: 'Add to workspace',
  },
  removeFromWorkspace: {
    id: 'inventory.shared.host-actions.remove-from-workspace',
    defaultMessage: 'Remove from workspace',
  },
  edit: { id: 'inventory.shared.host-actions.edit', defaultMessage: 'Edit' },
  editDisplayName: {
    id: 'inventory.shared.host-actions.edit-display-name',
    defaultMessage: 'Edit display name',
  },
  deleteFromInventory: {
    id: 'inventory.shared.host-actions.delete-from-inventory',
    defaultMessage: 'Delete from inventory',
  },
  hostsWrite: {
    id: 'inventory.shared.host-actions.hosts-write',
    defaultMessage:
      'You do not have the necessary permissions to modify hosts. Contact your organization administrator.',
  },
  hostWrite: {
    id: 'inventory.shared.host-actions.host-write',
    defaultMessage:
      'You do not have the necessary permissions to modify this host. Contact your organization administrator.',
  },
  selectOne: {
    id: 'inventory.shared.host-actions.select-one',
    defaultMessage: 'Select at least one system.',
  },
  workspaceWrite: {
    id: 'inventory.shared.host-actions.workspace-write',
    defaultMessage:
      'You do not have the necessary permissions to modify this workspace. Contact your organization administrator.',
  },
  workspacesWrite: {
    id: 'inventory.shared.host-actions.workspaces-write',
    defaultMessage:
      'You do not have the necessary permissions to modify workspaces. Contact your organization administrator.',
  },
  workspaceMove: {
    id: 'inventory.shared.host-actions.workspace-move',
    defaultMessage:
      'You do not have permission to move systems from this workspace. Contact your organization administrator.',
  },
  tagsSearchLabel: {
    id: 'inventory.shared.tags-search-label',
    defaultMessage: 'Tags filter',
  },
  tagsSearchPlaceholder: {
    id: 'inventory.shared.tags-search-placeholder',
    defaultMessage: 'Filter tags',
  },
  columnValue: { id: 'inventory.shared.column-value', defaultMessage: 'Value' },
  columnTagSource: {
    id: 'inventory.shared.column-tag-source',
    defaultMessage: 'Tag source',
  },
  tagsAllTitle: {
    id: 'inventory.shared.tags-all-title',
    defaultMessage: 'All tags in inventory ({count, number})',
  },
  tagsSystemTitle: {
    id: 'inventory.shared.tags-system-title',
    defaultMessage: '{name} ({count, number})',
  },
  lastSeenPrefix: {
    id: 'inventory.shared.last-seen-prefix',
    defaultMessage: 'Last seen:',
  },
  osShort: { id: 'inventory.shared.os-short', defaultMessage: 'OS' },
  bootcImageName: {
    id: 'inventory.shared.bootc-image-name',
    defaultMessage: 'Image name',
  },
  hashCommits: {
    id: 'inventory.shared.hash-commits',
    defaultMessage: 'Hash commits',
  },
  hashCommit: {
    id: 'inventory.shared.hash-commit',
    defaultMessage: 'Hash commit',
  },
  systems: { id: 'inventory.shared.systems', defaultMessage: 'Systems' },
  bootcTable: {
    id: 'inventory.shared.bootc-table',
    defaultMessage: 'Bootc image table',
  },
  hashTable: {
    id: 'inventory.shared.hash-table',
    defaultMessage: 'Hash commit table',
  },
  expandedColumn: {
    id: 'inventory.shared.expanded-column',
    defaultMessage: '{name} expanded',
  },
  hostInventory: {
    id: 'inventory.shared.host-inventory',
    defaultMessage: 'Host inventory',
  },
  inventoryPermissionTitle: {
    id: 'inventory.shared.inventory-permission-title',
    defaultMessage: 'This application requires Inventory permissions',
  },
  inventoryPermissionBody: {
    id: 'inventory.shared.inventory-permission-body',
    defaultMessage:
      'To view the content of this page, you must be granted a minimum of inventory permissions from your Organization Administrator.',
  },
  legacyExportCsv: {
    id: 'inventory.shared.legacy-export-csv',
    defaultMessage: 'Export all systems to CSV',
  },
  legacyExportJson: {
    id: 'inventory.shared.legacy-export-json',
    defaultMessage: 'Export all systems to JSON',
  },
  legacyExportError: {
    id: 'inventory.shared.legacy-export-error',
    defaultMessage:
      'The requested export could not be created. Please try again.',
  },
  legacyExportDownloading: {
    id: 'inventory.shared.legacy-export-downloading',
    defaultMessage: 'The requested export is being downloaded.',
  },
  legacyExportPreparing: {
    id: 'inventory.shared.legacy-export-preparing',
    defaultMessage:
      'The requested export is being prepared. When ready, the download will start automatically.',
  },
  legacySelectNone: {
    id: 'inventory.shared.legacy-select-none',
    defaultMessage: 'Select none (0 items)',
  },
  legacySelectPage: {
    id: 'inventory.shared.legacy-select-page',
    defaultMessage:
      'Select page ({count, plural, one {# item} other {# items}})',
  },
  legacyDeselectPage: {
    id: 'inventory.shared.legacy-deselect-page',
    defaultMessage:
      'Deselect page ({count, plural, one {# item} other {# items}})',
  },
  legacySelectAll: {
    id: 'inventory.shared.legacy-select-all',
    defaultMessage:
      'Select all ({count, plural, one {# item} other {# items}})',
  },
  deleteInitiated: {
    id: 'inventory.shared.delete-initiated',
    defaultMessage: 'Delete operation initiated',
  },
  displayNameUpdated: {
    id: 'inventory.shared.display-name-updated',
    defaultMessage: 'Display name has been changed to {name}',
  },
  displayNameFailed: {
    id: 'inventory.shared.display-name-failed',
    defaultMessage: 'Display name failed to be changed',
  },
  requestFailed: {
    id: 'inventory.shared.request-failed',
    defaultMessage:
      'There was an error processing the request. Please try again.',
  },
  loadingWorkspace: {
    id: 'inventory.shared.loading-workspace',
    defaultMessage: 'Loading workspace name',
  },
  clearInput: {
    id: 'inventory.shared.clear-input',
    defaultMessage: 'Clear input value',
  },
  workspaceNoMatches: {
    id: 'inventory.shared.workspace-no-matches',
    defaultMessage: 'No workspaces found',
  },
  workspacesUnavailable: {
    id: 'inventory.shared.workspaces-unavailable',
    defaultMessage: 'No workspaces available',
  },
  viewMore: { id: 'inventory.shared.view-more', defaultMessage: 'View more' },
  editHostKessel: {
    id: 'inventory.shared.edit-host-kessel',
    defaultMessage:
      'You do not have permission to edit this host. Contact your organization administrator.',
  },
  noVersions: {
    id: 'inventory.filters.operating-systems.empty',
    defaultMessage: 'No versions available',
  },
  ungrouped: {
    id: 'inventory.shared.ungrouped',
    defaultMessage: 'Ungrouped Hosts',
  },
  imageModeLabel: {
    id: 'inventory.shared.image-mode-label',
    defaultMessage: 'Image-based',
  },
  packageModeLabel: {
    id: 'inventory.shared.package-mode-label',
    defaultMessage: 'Package-based',
  },
  imageModeExplanation: {
    id: 'inventory.shared.image-mode-explanation',
    defaultMessage:
      'Image mode for Red Hat Enterprise Linux and Immutable (OSTree) are version-controlled deployment models that support atomic updates and rollbacks.',
  },
  imageModeDetails: {
    id: 'inventory.shared.image-mode-details',
    defaultMessage:
      'Image mode delivers the OS as a container image, while Immutable (OSTree) manages it as a versioned file system tree – both providing consistency and reliability similar to containerized applications.',
  },
  packageModeExplanation: {
    id: 'inventory.shared.package-mode-explanation',
    defaultMessage:
      'Package-based deployment is a familiar Red Hat Enterprise Linux (RHEL) experience across any footprint where the OS is assembled and updated from rpm packages. This is traditionally how RHEL is deployed and will remain the preferred method for many.',
  },
  hostDeleted: {
    id: 'inventory.shared.host-deleted',
    defaultMessage: 'Delete operation finished',
  },
  hostDeletedDescription: {
    id: 'inventory.shared.host-deleted-description',
    defaultMessage: '{name} has been successfully removed.',
  },
  hostDeleteFailed: {
    id: 'inventory.shared.host-delete-failed',
    defaultMessage: 'System failed to be removed from Inventory',
  },
  ansibleHostChanged: {
    id: 'inventory.shared.ansible-host-changed',
    defaultMessage: 'Ansible hostname has been changed to {hostname}',
  },
  ansibleHostFailed: {
    id: 'inventory.shared.ansible-host-failed',
    defaultMessage: 'Ansible hostname failed to be changed',
  },
  movedHostConfirm: {
    id: 'inventory.shared.moved-host-confirm',
    defaultMessage:
      '{count, number} of the systems you selected already belong to a workspace. Moving them to a different workspace will impact their configuration.',
  },
  acknowledgeMove: {
    id: 'inventory.shared.acknowledge-move',
    defaultMessage: 'I acknowledge that this action cannot be undone.',
  },
  fresh: {
    id: 'inventory.filters.status.options.fresh',
    defaultMessage: 'Fresh',
  },
  stale: {
    id: 'inventory.filters.status.options.stale',
    defaultMessage: 'Stale',
  },
  staleWarning: {
    id: 'inventory.filters.status.options.stale-warning',
    defaultMessage: 'Stale warning',
  },
  dateTooEarly: {
    id: 'inventory.shared.date-too-early',
    defaultMessage: 'Date cannot be earlier than 1970.',
  },
  dateInFuture: {
    id: 'inventory.shared.date-in-future',
    defaultMessage: 'Date cannot be later than today.',
  },
  endBeforeStart: {
    id: 'inventory.shared.end-before-start',
    defaultMessage: 'End date cannot be earlier than Start date.',
  },
  startAfterEnd: {
    id: 'inventory.shared.start-after-end',
    defaultMessage: 'Start date cannot be later than End date.',
  },
  endMustFollowStart: {
    id: 'inventory.shared.end-must-follow-start',
    defaultMessage: 'End date must be later than Start date.',
  },
  startMustPrecedeEnd: {
    id: 'inventory.shared.start-must-precede-end',
    defaultMessage: 'Start date must be earlier than End date.',
  },
});
