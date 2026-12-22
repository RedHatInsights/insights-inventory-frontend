import React from 'react';
import { defineMessages } from 'react-intl';
import WorkspaceFilter, {
  WorkspaceNameFilter,
  type WorkspaceFilterValueKey,
} from './components/WorkspaceFilter';
import TagsFilter from './components/TagsFilter';
import { dateRangeFilterSpec } from '../dateRangeFilterSpec';
import OperatingSystemsFilter from './components/OperatingSystemsFilter';
import { useDataViewFiltersContext } from '../../DataViewFiltersContext';
import {
  RELATIVE_DATE_RANGE_OPTIONS,
  SYSTEMS_VIEW_WORKSPACE_FILTER_PARAM,
  SYSTEMS_VIEW_WORKSPACE_NAME_FILTER_PARAM,
  UNGROUPED_HOSTS_LABEL,
} from '../../constants';
import { WORKLOAD_FILTER_OPTIONS } from '../../utils/workloadsFilter';
import { formatOperatingSystemChipLabel } from '../../utils/operatingSystemSelectOptions';
import {
  HostGroupChipNode,
  useWorkspaceDisplayNames,
} from '../../hooks/useWorkspaceDisplayNames';
import { DEBOUNCE_TIMEOUT_MS } from '../../../../constants';
import {
  isToolbarLabel,
  type SingleSelectFilterSpec,
  type CheckboxFilterSpec,
  type CustomFilterSpec,
  type FilterSpec,
  type TextFilterSpec,
} from '../types';

const inventoryFilterMessages = defineMessages({
  nameTitle: { id: 'inventory.filters.name.title', defaultMessage: 'Name' },
  nameChipTitle: {
    id: 'inventory.filters.name.chip-title',
    defaultMessage: 'Display name',
  },
  namePlaceholder: {
    id: 'inventory.filters.name.placeholder',
    defaultMessage: 'Filter by name',
  },
  statusTitle: {
    id: 'inventory.filters.status.label',
    defaultMessage: 'Status',
  },
  statusPlaceholder: {
    id: 'inventory.filters.status.placeholder',
    defaultMessage: 'Filter by status',
  },
  operatingSystemTitle: {
    id: 'inventory.filters.operating-system.title',
    defaultMessage: 'Operating system',
  },
  operatingSystemPlaceholder: {
    id: 'inventory.filters.operating-system.placeholder',
    defaultMessage: 'Filter by operating system',
  },
  dataCollectorTitle: {
    id: 'inventory.filters.data-collector.title',
    defaultMessage: 'Data collector',
  },
  dataCollectorPlaceholder: {
    id: 'inventory.filters.data-collector.placeholder',
    defaultMessage: 'Filter by data collector',
  },
  systemTypeTitle: {
    id: 'inventory.filters.system-type.title',
    defaultMessage: 'System type',
  },
  systemTypePlaceholder: {
    id: 'inventory.filters.system-type.placeholder',
    defaultMessage: 'Filter by system type',
  },
  workspaceTitle: {
    id: 'inventory.filters.workspace.title',
    defaultMessage: 'Workspace',
  },
  workspacePlaceholder: {
    id: 'inventory.filters.workspace.placeholder',
    defaultMessage: 'Filter by workspace',
  },
  tagsTitle: { id: 'inventory.filters.tags.title', defaultMessage: 'Tags' },
  tagsPlaceholder: {
    id: 'inventory.filters.tags.placeholder',
    defaultMessage: 'Filter by tags',
  },
  workloadTitle: {
    id: 'inventory.filters.workload.title',
    defaultMessage: 'Workload',
  },
  workloadPlaceholder: {
    id: 'inventory.filters.workload.placeholder',
    defaultMessage: 'Filter by workload',
  },
  lastSeenTitle: {
    id: 'inventory.filters.last-seen.title',
    defaultMessage: 'Last seen',
  },
  lastSeenPlaceholder: {
    id: 'inventory.filters.last-seen.placeholder',
    defaultMessage: 'Filter by last seen',
  },
  statusFresh: {
    id: 'inventory.filters.status.options.fresh',
    defaultMessage: 'Fresh',
  },
  statusStale: {
    id: 'inventory.filters.status.options.stale',
    defaultMessage: 'Stale',
  },
  statusStaleWarning: {
    id: 'inventory.filters.status.options.stale-warning',
    defaultMessage: 'Stale warning',
  },
  dataCollectorInsightsClient: {
    id: 'inventory.filters.data-collector.options.insights-client',
    defaultMessage: 'insights-client',
  },
  dataCollectorSubscriptionManager: {
    id: 'inventory.filters.data-collector.options.subscription-manager',
    defaultMessage: 'subscription-manager',
  },
  dataCollectorSatellite: {
    id: 'inventory.filters.data-collector.options.satellite',
    defaultMessage: 'Satellite',
  },
  dataCollectorDiscovery: {
    id: 'inventory.filters.data-collector.options.discovery',
    defaultMessage: 'Discovery',
  },
  dataCollectorInsightsClientDisconnected: {
    id: 'inventory.filters.data-collector.options.insights-client-not-connected',
    defaultMessage: 'insights-client not connected',
  },
  systemTypePackageBased: {
    id: 'inventory.filters.system-type.options.package-based',
    defaultMessage: 'Package-based system',
  },
  systemTypeImageBased: {
    id: 'inventory.filters.system-type.options.image-based',
    defaultMessage: 'Image-based system',
  },
  workloadAnsible: {
    id: 'inventory.filters.workload.options.ansible-automation-platform',
    defaultMessage: 'Ansible Automation Platform',
  },
  workloadCrowdStrike: {
    id: 'inventory.filters.workload.options.crowdstrike',
    defaultMessage: 'CrowdStrike',
  },
  workloadIbmDb2: {
    id: 'inventory.filters.workload.options.ibm-db2',
    defaultMessage: 'IBM DB2',
  },
  workloadInterSystems: {
    id: 'inventory.filters.workload.options.intersystems',
    defaultMessage: 'InterSystems',
  },
  workloadMicrosoftSql: {
    id: 'inventory.filters.workload.options.microsoft-sql',
    defaultMessage: 'Microsoft SQL',
  },
  workloadOracleDb: {
    id: 'inventory.filters.workload.options.oracle-db',
    defaultMessage: 'Oracle DB',
  },
  workloadRhelAi: {
    id: 'inventory.filters.workload.options.rhel-ai',
    defaultMessage: 'RHEL AI',
  },
  workloadSatellite: {
    id: 'inventory.filters.workload.options.satellite',
    defaultMessage: 'Satellite',
  },
  workloadSap: {
    id: 'inventory.filters.workload.options.sap',
    defaultMessage: 'SAP',
  },
});

const APP_NAME = 'inventory' as const;

const WorkspaceChip = ({ id }: { id: string }) => {
  const { filters } = useDataViewFiltersContext();
  const groupId = filters[SYSTEMS_VIEW_WORKSPACE_FILTER_PARAM];
  const { names, isFetching, ids, pendingLabelFetchIds } =
    useWorkspaceDisplayNames(
      Array.isArray(groupId) ? (groupId as string[]) : undefined,
    );

  return (
    <HostGroupChipNode
      id={id}
      names={names}
      isFetching={isFetching}
      ids={ids}
      pendingLabelFetchIds={pendingLabelFetchIds}
    />
  );
};

export const hostnameSpec: TextFilterSpec = {
  type: 'text',
  appName: APP_NAME,
  filterId: 'hostname_or_id',
  messages: {
    title: inventoryFilterMessages.nameTitle,
    chipTitle: inventoryFilterMessages.nameChipTitle,
    placeholder: inventoryFilterMessages.namePlaceholder,
  },
  defaultValue: '',
  debounceMs: DEBOUNCE_TIMEOUT_MS,
};

export const statusSpec: CheckboxFilterSpec = {
  type: 'checkbox',
  appName: APP_NAME,
  filterId: 'status',
  messages: {
    title: inventoryFilterMessages.statusTitle,
    placeholder: inventoryFilterMessages.statusPlaceholder,
  },
  defaultValue: [],
  options: [
    {
      label: 'Fresh',
      value: 'fresh',
      message: inventoryFilterMessages.statusFresh,
    },
    {
      label: 'Stale',
      value: 'stale',
      message: inventoryFilterMessages.statusStale,
    },
    {
      label: 'Stale warning',
      value: 'stale_warning',
      message: inventoryFilterMessages.statusStaleWarning,
    },
  ],
};

export const operatingSystemSpec: CustomFilterSpec<string[]> = {
  type: 'custom',
  appName: APP_NAME,
  filterId: 'operating_system',
  messages: {
    title: inventoryFilterMessages.operatingSystemTitle,
    placeholder: inventoryFilterMessages.operatingSystemPlaceholder,
  },
  defaultValue: [],
  ouiaId: 'SystemsViewOperatingSystemsFilter',
  filterComponent: OperatingSystemsFilter,
  createLabel: (value, title) =>
    value?.map((item) => ({
      key: title,
      node: formatOperatingSystemChipLabel(item),
    })) ?? [],
  deleteLabel: (_category, label, value, onChange) => {
    const chipText = isToolbarLabel(label) ? String(label.node) : String(label);
    onChange?.(
      undefined,
      value?.filter(
        (item) => formatOperatingSystemChipLabel(item) !== chipText,
      ),
    );
  },
};

export const sourceSpec: CheckboxFilterSpec = {
  type: 'checkbox',
  appName: APP_NAME,
  filterId: 'source',
  messages: {
    title: inventoryFilterMessages.dataCollectorTitle,
    placeholder: inventoryFilterMessages.dataCollectorPlaceholder,
  },
  defaultValue: [],
  options: [
    {
      label: 'insights-client',
      value: 'puptoo',
      message: inventoryFilterMessages.dataCollectorInsightsClient,
    },
    {
      label: 'subscription-manager',
      value: 'rhsm-conduit',
      message: inventoryFilterMessages.dataCollectorSubscriptionManager,
    },
    {
      label: 'Satellite',
      value: 'satellite',
      message: inventoryFilterMessages.dataCollectorSatellite,
    },
    {
      label: 'Discovery',
      value: 'discovery',
      message: inventoryFilterMessages.dataCollectorDiscovery,
    },
    {
      label: 'insights-client not connected',
      value: '!puptoo',
      message: inventoryFilterMessages.dataCollectorInsightsClientDisconnected,
    },
  ],
};

export const systemTypeSpec: SingleSelectFilterSpec = {
  type: 'single-select',
  appName: APP_NAME,
  filterId: 'system_type',
  messages: {
    title: inventoryFilterMessages.systemTypeTitle,
    placeholder: inventoryFilterMessages.systemTypePlaceholder,
  },
  defaultValue: [],
  options: [
    {
      label: 'Package-based system',
      value: 'conventional',
      message: inventoryFilterMessages.systemTypePackageBased,
    },
    {
      label: 'Image-based system',
      value: 'image',
      message: inventoryFilterMessages.systemTypeImageBased,
    },
  ],
};

const deleteWorkspaceLabel: CustomFilterSpec<string[]>['deleteLabel'] = (
  _category,
  label,
  value,
  onChange,
) =>
  onChange?.(
    undefined,
    value?.filter((item) => {
      if (isToolbarLabel(label)) {
        return item !== label.key;
      }
      return item !== label;
    }),
  );

export const workspaceSpec: CustomFilterSpec<string[]> = {
  type: 'custom',
  appName: APP_NAME,
  filterId: SYSTEMS_VIEW_WORKSPACE_FILTER_PARAM,
  messages: {
    title: inventoryFilterMessages.workspaceTitle,
    placeholder: inventoryFilterMessages.workspacePlaceholder,
  },
  defaultValue: [],
  ouiaId: 'SystemsViewWorkspaceFilter',
  filterComponent: WorkspaceFilter,
  createLabel: (value) =>
    value?.map((item) => ({
      key: item,
      node: <WorkspaceChip id={item} />,
    })) ?? [],
  deleteLabel: deleteWorkspaceLabel,
};

const workspaceNameSpec: CustomFilterSpec<string[]> = {
  type: 'custom',
  appName: APP_NAME,
  filterId: SYSTEMS_VIEW_WORKSPACE_NAME_FILTER_PARAM,
  messages: {
    title: inventoryFilterMessages.workspaceTitle,
    placeholder: inventoryFilterMessages.workspacePlaceholder,
  },
  defaultValue: [],
  ouiaId: 'SystemsViewWorkspaceNameFilter',
  filterComponent: WorkspaceNameFilter,
  createLabel: (value) =>
    value?.map((item) => ({
      key: item,
      node: item === '' ? UNGROUPED_HOSTS_LABEL : item,
    })) ?? [],
  deleteLabel: deleteWorkspaceLabel,
};

/** `catalog.workspace` spec. `name` stores group names; the default stores workspace ids. */
export const workspaceSpecFor = (
  valueKey?: WorkspaceFilterValueKey,
): CustomFilterSpec<string[]> =>
  valueKey === 'name' ? workspaceNameSpec : workspaceSpec;

export const lastSeenSpec = dateRangeFilterSpec({
  appName: APP_NAME,
  filterId: 'last_seen',
  title: 'Last seen',
  placeholder: 'Filter by last seen',
  messages: {
    title: inventoryFilterMessages.lastSeenTitle,
    placeholder: inventoryFilterMessages.lastSeenPlaceholder,
  },
  ouiaId: 'SystemsViewLastSeenFilter',
  options: RELATIVE_DATE_RANGE_OPTIONS,
});

export const tagsSpec: CustomFilterSpec<string[]> = {
  type: 'custom',
  appName: APP_NAME,
  filterId: 'tags',
  messages: {
    title: inventoryFilterMessages.tagsTitle,
    placeholder: inventoryFilterMessages.tagsPlaceholder,
  },
  defaultValue: [],
  ouiaId: 'SystemsViewTagsFilter',
  isMultiGroup: true,
  filterComponent: TagsFilter,
  createLabel: (tags) => {
    if (tags === undefined) return [];
    const categoryMap: Record<string, string[]> = {};

    for (const tag of tags) {
      const [category, label] = tag.split('/');
      if (category) {
        if (categoryMap[category]) {
          categoryMap[category].push(label);
        } else {
          categoryMap[category] = [label];
        }
      }
    }

    return Object.entries(categoryMap).map(([category, labels]) => ({
      category,
      labels,
    }));
  },
  deleteLabel: (category, label, value, onChange) => {
    onChange?.(
      undefined,
      value?.filter((item) => item !== `${category}/${label}`),
    );
  },
};

const workloadOptionMessages = {
  ansible: inventoryFilterMessages.workloadAnsible,
  crowdstrike: inventoryFilterMessages.workloadCrowdStrike,
  ibm_db2: inventoryFilterMessages.workloadIbmDb2,
  intersystems: inventoryFilterMessages.workloadInterSystems,
  mssql: inventoryFilterMessages.workloadMicrosoftSql,
  oracle_db: inventoryFilterMessages.workloadOracleDb,
  rhel_ai: inventoryFilterMessages.workloadRhelAi,
  satellite: inventoryFilterMessages.workloadSatellite,
  sap: inventoryFilterMessages.workloadSap,
} satisfies Record<
  (typeof WORKLOAD_FILTER_OPTIONS)[number]['value'],
  { id: string; defaultMessage: string }
>;

export const workloadsSpec: CheckboxFilterSpec = {
  type: 'checkbox',
  appName: APP_NAME,
  filterId: 'workloads',
  messages: {
    title: inventoryFilterMessages.workloadTitle,
    placeholder: inventoryFilterMessages.workloadPlaceholder,
  },
  defaultValue: [],
  options: WORKLOAD_FILTER_OPTIONS.map((option) => ({
    ...option,
    message: workloadOptionMessages[option.value],
  })),
};

/** Current inventory toolbar, in display order. */
export const inventoryFilterSpecs: readonly FilterSpec[] = [
  hostnameSpec,
  sourceSpec,
  lastSeenSpec,
  operatingSystemSpec,
  statusSpec,
  systemTypeSpec,
  tagsSpec,
  workloadsSpec,
  workspaceSpec,
];
