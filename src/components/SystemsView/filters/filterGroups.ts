import { defineMessages } from 'react-intl';
import type { ConsumerAppName } from '../types';

/**
 * Heading shown above each service's filters in the attribute dropdown.
 */
export const APP_GROUP_MESSAGES = defineMessages({
  inventory: {
    id: 'systems.filters.groups.inventory',
    defaultMessage: 'Inventory',
  },
  advisor: {
    id: 'systems.filters.groups.advisor',
    defaultMessage: 'Advisor',
  },
  vulnerability: {
    id: 'systems.filters.groups.vulnerability',
    defaultMessage: 'Vulnerability',
  },
  compliance: {
    id: 'systems.filters.groups.compliance',
    defaultMessage: 'Compliance',
  },
  content: {
    id: 'systems.filters.groups.content',
    defaultMessage: 'Content',
  },
  malware: {
    id: 'systems.filters.groups.malware',
    defaultMessage: 'Malware',
  },
  remediations: {
    id: 'systems.filters.groups.remediations',
    defaultMessage: 'Remediations',
  },
  tag: {
    id: 'systems.filters.groups.tags',
    defaultMessage: 'Tags',
  },
});

export const APP_GROUP_LABEL: Record<ConsumerAppName, string> = {
  inventory: APP_GROUP_MESSAGES.inventory.defaultMessage,
  advisor: APP_GROUP_MESSAGES.advisor.defaultMessage,
  vulnerability: APP_GROUP_MESSAGES.vulnerability.defaultMessage,
  compliance: APP_GROUP_MESSAGES.compliance.defaultMessage,
  content: APP_GROUP_MESSAGES.content.defaultMessage,
  malware: APP_GROUP_MESSAGES.malware.defaultMessage,
  remediations: APP_GROUP_MESSAGES.remediations.defaultMessage,
  tag: APP_GROUP_MESSAGES.tag.defaultMessage,
};

/**
 * Order the service groups appear in. Inventory leads because it is the
 * table's own data; the app-data services follow. Services missing here fall
 * to the end, so adding one to `ConsumerAppName` cannot drop its filters.
 */
export const APP_GROUP_ORDER: readonly ConsumerAppName[] = [
  'inventory',
  'advisor',
  'compliance',
  'content',
  'malware',
  'vulnerability',
];

/**
 * Splits filters into service groups, in `APP_GROUP_ORDER`, preserving each
 * service's own filter order. Groups with no filters are dropped, so a view
 * that binds only inventory filters shows no headings for anything else.
 *
 *  @param items - Filters to group, each carrying its `appName`
 *  @returns     One entry per non-empty service group
 */
export const groupFiltersByApp = <T extends { appName?: ConsumerAppName }>(
  items: readonly T[],
): { appName: ConsumerAppName; label: string; items: T[] }[] => {
  const byApp = new Map<ConsumerAppName, T[]>();
  for (const item of items) {
    if (!item.appName) continue;
    const group = byApp.get(item.appName);
    if (group) {
      group.push(item);
    } else {
      byApp.set(item.appName, [item]);
    }
  }

  const ordered = [
    ...APP_GROUP_ORDER.filter((app) => byApp.has(app)),
    ...[...byApp.keys()].filter((app) => !APP_GROUP_ORDER.includes(app)),
  ];

  return ordered.map((appName) => ({
    appName,
    label: APP_GROUP_LABEL[appName] ?? appName,
    items: byApp.get(appName) as T[],
  }));
};

/**
 * Converts `groupFiltersByApp` output into the `groups` prop shape that
 * `GroupedDataViewFilters` (and the future upstream `DataViewFilters`) accepts.
 */
export const toDataViewFilterGroups = <
  T extends { appName?: ConsumerAppName; filterId: string },
>(
  items: readonly T[],
  formatGroupLabel: (appName: ConsumerAppName) => string = (appName) =>
    APP_GROUP_LABEL[appName] ?? appName,
): { id: string; label: string; filterIds: string[] }[] =>
  groupFiltersByApp(items).map((g) => ({
    id: g.appName,
    label: formatGroupLabel(g.appName),
    filterIds: g.items.map((i) => i.filterId),
  }));
